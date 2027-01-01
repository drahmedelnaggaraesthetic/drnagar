#!/usr/bin/env python3
"""gb_offsets.py - measure, once, how far the 2027 hanging card must drop on each page.

  python3 scripts/gb_offsets.py --base http://127.0.0.1:8811 --widths 1440,393 --out /tmp/gb.json

For every route and width: load the page in a real browser, wait 4s after load, then compare
the card's painted box against every text node on screen (Range rects, so a full-width
paragraph does not read as a collision). The card keeps its edge inset; the answer is how many
pixels it must hang lower, in 20px steps, to clear the text band. 0 = no collision, -1 = no
position clears it. The result is data, not a runtime decision: the page applies it as a fixed
number from assets/giftbox.js.
"""
import argparse, json, os, subprocess, sys, time, urllib.request

CHROME = os.environ.get('CHROME_BIN', 'google-chrome')

JS = r"""(()=>{
 const g=document.querySelector('.gb-wrap'), hc=g&&g.querySelector('.gb-hcard');
 if(!hc) return {err:'no card'};
 const cr=hc.getBoundingClientRect();
 if(cr.width<10) return {err:'card has no box'};
 const rtl=(document.documentElement.getAttribute('dir')||'ltr')==='rtl';
 const W=document.documentElement.clientWidth;
 const edgeL=rtl?6:(W-6-cr.width), edgeR=edgeL+cr.width;
 const rects=[];
 const tw=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
 let n;
 while((n=tw.nextNode())){
   if(!n.nodeValue||!n.nodeValue.trim()) continue;
   if(g.contains(n)) continue;
   const el=n.parentElement; if(!el) continue;
   const cs=getComputedStyle(el);
   if(cs.visibility==='hidden'||cs.display==='none') continue;
   const rg=document.createRange(); rg.selectNodeContents(n);
   const rs=rg.getClientRects();
   for(const r of rs){
     if(r.width<4||r.height<4) continue;
     if(r.bottom<0||r.top>window.innerHeight) continue;
     rects.push([r.left,r.top,r.right,r.bottom]);
   }
 }
 const hit=(dy)=>{ for(const r of rects){ if(r[0]<edgeR&&r[2]>edgeL&&r[1]<cr.bottom+dy&&r[3]>cr.top+dy) return true; } return false; };
 const base=hit(0);
 let drop=0;
 if(base){ drop=-1; for(let d=20; d<=220; d+=20){ if(!hit(d)){ drop=d; break; } } }
 return {collision:base, drop:drop, cardY:Math.round(cr.top), texts:rects.length};
})()"""


def cdp_measure(port):
    import websocket
    for _ in range(80):
        try:
            tabs = json.loads(urllib.request.urlopen(f'http://127.0.0.1:{port}/json', timeout=5).read())
            tabs = [t for t in tabs if t.get('type') == 'page']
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
    return ws, send, ev


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8811')
    ap.add_argument('--widths', default='1440,393')
    ap.add_argument('--routes', default='')
    ap.add_argument('--out', default='/tmp/gb-offsets.json')
    ap.add_argument('--wait', type=float, default=4.0)
    ap.add_argument('--fresh', action='store_true',
                    help='one browser session per page (required for trustworthy numbers)')
    ap.add_argument('--heights', default='900')
    a = ap.parse_args()
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import media_guard
    routes = [r for r in (a.routes.split(',') if a.routes else media_guard.discover_routes('.')) if r]
    out = {}
    heights = [int(h) for h in a.heights.split(',')]
    for w in [int(x) for x in a.widths.split(',')]:
        for h in heights:
            key = str(w) if len(heights) == 1 else f'{w}x{h}'
            port = 9500 + (w % 100)
            if not a.fresh:
                port = 9500 + (w % 100)
            for r in routes:
                if a.fresh:
                    port += 1
                    if port > 9700:
                        port = 9500
                prof = f'/tmp/gb-offsets-{port}'
                subprocess.run(['rm', '-rf', prof])
                proc = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu',
                                         '--hide-scrollbars', f'--remote-debugging-port={port}',
                                         f'--user-data-dir={prof}', 'about:blank'],
                                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                try:
                    ws, send, ev = cdp_measure(port)
                    send('Emulation.setDeviceMetricsOverride',
                         {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': w < 800})
                    send('Page.navigate', {'url': a.base + r})
                    for _ in range(120):
                        if ev('document.readyState') == 'complete':
                            break
                        time.sleep(0.1)
                    time.sleep(a.wait)
                    res = ev(JS) or {}
                    out.setdefault(r, {})[key] = res
                    print(r, key, json.dumps(res, ensure_ascii=False), flush=True)
                    ws.close()
                finally:
                    proc.terminate()
                    try:
                        proc.wait(timeout=10)
                    except Exception:
                        proc.kill()
                    subprocess.run(['rm', '-rf', prof], capture_output=True)
    json.dump(out, open(a.out, 'w'), ensure_ascii=False, indent=1)
    print('written', a.out)


if __name__ == '__main__':
    main()
