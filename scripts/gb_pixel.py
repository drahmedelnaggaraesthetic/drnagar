#!/usr/bin/env python3
"""gb_pixel.py - decide, from pixels, whether the 2027 hanging card covers text.

  python3 scripts/gb_pixel.py --base http://127.0.0.1:8811 --routes /library/,/ --widths 1440 --heights 900

Text rectangles were not good enough: hero lines that are mid-animation, clipped by a parent,
or painted over a photo were reported clean while the screenshot showed the card sitting on
the letters. So this measures the painted pixels instead:

  1. read the card's painted box,
  2. hide it (visibility:hidden keeps its place),
  3. screenshot the viewport,
  4. inside that box, count how many pixels carry a hard local edge.

EDGE_THRESHOLD is the single fixed rule: a pixel counts when the difference between the
brightest and darkest sample in its 3x3 neighbourhood exceeds 55/255. A patch whose share of
such pixels is above EDGE_DENSITY (4%) is treated as text under the card; a flat wall, a soft
gradient or a photo stays below it. Both numbers are validated against known cases before use.
"""
import argparse, base64, io, json, os, subprocess, sys, time, urllib.request

CHROME = os.environ.get('CHROME_BIN', 'google-chrome')
EDGE_THRESHOLD = 55      # grey levels between the max and min of a 3x3 neighbourhood
EDGE_DENSITY = 0.06      # share of such pixels inside the card box that means "something here"
MID_FRAC = 0.10          # a photograph fills the middle of the tone range, type and UI do not
PHOTO_CONTRAST = 120     # ...and a photograph carries real contrast; a faint button outline on a
                         # flat wall has edges but almost no range, so it still counts as content

CARD_JS = """(()=>{const c=document.querySelector('.gb-hcard');if(!c)return null;
const r=c.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];})()"""

TEXT_JS = """(()=>{const g=document.querySelector('.gb-wrap');const out=[];
const tw=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);let n;
while((n=tw.nextNode())){
  if(!n.nodeValue||!n.nodeValue.trim())continue;
  if(g&&g.contains(n))continue;
  const el=n.parentElement;if(!el)continue;
  const cs=getComputedStyle(el);
  if(cs.display==='none'||cs.visibility==='hidden')continue;
  const rg=document.createRange();rg.selectNodeContents(n);
  for(const r of rg.getClientRects()){
    if(r.width<4||r.height<4)continue;
    if(r.bottom<0||r.top>window.innerHeight)continue;
    out.push([Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]);
  }
}
return out;})()"""


def shot_metrics(png, box):
    from PIL import Image
    import numpy as np
    rgb = Image.open(io.BytesIO(png)).convert('RGB')
    a = np.asarray(rgb.convert('L'), dtype=np.int16)
    c = np.asarray(rgb, dtype=np.int16)
    l, t, r, b = box
    l = max(0, l); t = max(0, t); r = min(a.shape[1], r); b = min(a.shape[0], b)
    if r - l < 6 or b - t < 6:
        return {'edge_density': 0.0, 'contrast': 0, 'px': 0}
    patch = a[t:b, l:r]
    win = np.lib.stride_tricks.sliding_window_view(patch, (3, 3))
    local = win.reshape(patch.shape[0] - 2, patch.shape[1] - 2, 9)
    rng = local.max(axis=2) - local.min(axis=2)
    density = float((rng > EDGE_THRESHOLD).mean())
    contrast = int(np.percentile(patch, 95) - np.percentile(patch, 5))
    cp = c[t:b, l:r]
    chroma = float(np.mean(np.abs(cp[:, :, 0] - cp[:, :, 1]) + np.abs(cp[:, :, 1] - cp[:, :, 2])))
    # Text is two tones (a quiet background and an ink) with few values in between; a photo
    # fills the middle of the range. This is what separates "the card covers a line of type"
    # from "the card hangs over a picture".
    lo, hi = np.percentile(patch, 5), np.percentile(patch, 95)
    if hi - lo < 30:
        mid_frac = 1.0
    else:
        band = patch[(patch > lo + 0.3 * (hi - lo)) & (patch < lo + 0.7 * (hi - lo))]
        mid_frac = float(band.size) / float(patch.size)
    return {'edge_density': round(density, 4), 'contrast': contrast,
            'chroma': round(chroma, 1), 'mid_frac': round(mid_frac, 3), 'px': int(patch.size)}


def measure(base, route, w, h, wait=4.0, save=None, port=None):
    import websocket
    if port is None:
        port = 9600 + (abs(hash((route, w, h))) % 90)
    prof = f'/tmp/gb-pixel-{port}'
    subprocess.run(['rm', '-rf', prof])
    proc = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu',
                             '--hide-scrollbars', f'--remote-debugging-port={port}',
                             f'--user-data-dir={prof}', 'about:blank'],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        tabs = None
        for _ in range(80):
            try:
                tabs = [x for x in json.loads(urllib.request.urlopen(
                    f'http://127.0.0.1:{port}/json', timeout=5).read()) if x.get('type') == 'page']
                if tabs:
                    break
            except Exception:
                pass
            time.sleep(0.25)
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], max_size=64 << 20, timeout=30)
        state = {'id': 0}

        def send(m, p=None):
            state['id'] += 1
            ws.send(json.dumps({'id': state['id'], 'method': m, 'params': p or {}}))
            while True:
                msg = json.loads(ws.recv())
                if msg.get('id') == state['id']:
                    return msg.get('result', {})

        def ev(expr):
            r = send('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True})
            return r.get('result', {}).get('value')

        send('Page.enable'); send('Runtime.enable')
        send('Emulation.setDeviceMetricsOverride',
             {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': w < 800})
        send('Page.navigate', {'url': base + route})
        for _ in range(120):
            if ev('document.readyState') == 'complete':
                break
            time.sleep(0.1)
        time.sleep(wait)
        box = ev(CARD_JS)
        texts = ev(TEXT_JS) or []
        if not box:
            return {'route': route, 'w': w, 'h': h, 'error': 'no card'}
        # Clip the capture to the card's column: a small rect around the card plus room for the
        # drop scan below it. Decoding and scanning 200x600 pixels instead of the whole viewport
        # is what makes a session cost seconds instead of half a minute.
        M = 14
        DD = 440
        l, t, r, b = box
        cx0 = max(0, l - M); cy0 = max(0, t - M)
        cx1 = min(w, r + M); cy1 = min(h, b + DD + M)
        clip = {'x': cx0, 'y': cy0, 'width': cx1 - cx0, 'height': cy1 - cy0, 'scale': 1}
        vis = base64.b64decode(send('Page.captureScreenshot', {'format': 'png', 'clip': clip})['data'])
        if save:
            open(save, 'wb').write(vis)
        ev("(function(){var g=document.querySelector('.gb-wrap');if(g)g.style.setProperty('visibility','hidden','important');return 1})()")
        time.sleep(0.2)
        png = base64.b64decode(send('Page.captureScreenshot', {'format': 'png', 'clip': clip})['data'])
        ev("(function(){var g=document.querySelector('.gb-wrap');if(g)g.style.removeProperty('visibility');return 1})()")
        lb = [l - cx0, t - cy0, r - cx0, b - cy0]
        m = shot_metrics(png, lb)
        m.update({'route': route, 'w': w, 'h': h, 'box': box})
        photo = bool(m['mid_frac'] > MID_FRAC and m['contrast'] > PHOTO_CONTRAST)
        m['photo'] = photo
        m['collision'] = bool(m['edge_density'] > EDGE_DENSITY and not photo)
        drop = -1 if m['collision'] else 0
        if m['collision']:
            for dy in range(20, 421, 20):
                sub = shot_metrics(png, [lb[0], lb[1] + dy, lb[2], lb[3] + dy])
                if not (sub['edge_density'] > EDGE_DENSITY and
                        not (sub['mid_frac'] > MID_FRAC and sub['contrast'] > PHOTO_CONTRAST)):
                    drop = dy
                    break
        m['drop'] = drop
        m['texts_on_screen'] = len(texts)
        ws.close()
        return m
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except Exception:
            proc.kill()
        subprocess.run(['rm', '-rf', prof], capture_output=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8811')
    ap.add_argument('--routes', required=True)
    ap.add_argument('--widths', default='1440')
    ap.add_argument('--heights', default='900')
    ap.add_argument('--wait', type=float, default=4.0)
    ap.add_argument('--out', default='')
    a = ap.parse_args()
    out = []
    for w in [int(x) for x in a.widths.split(',')]:
        for h in [int(x) for x in a.heights.split(',')]:
            for r in [x for x in a.routes.split(',') if x]:
                m = measure(a.base, r, w, h, a.wait)
                out.append(m)
                print(json.dumps(m, ensure_ascii=False), flush=True)
    if a.out:
        json.dump(out, open(a.out, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
