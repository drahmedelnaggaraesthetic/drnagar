#!/usr/bin/env python3
"""nav_guard.py - two checks the single-page media guard could not see.

1. SYNTAX: every inline <script> in every deployed .html must parse. A stray brace in
   the h7-shell-toggle script threw a SyntaxError on 19 pages and killed the whole
   toggle, so #h7-shell never came back on /en/ after a visit to the Arabic home
   (build 20270101h). media_guard passed: it loads each page on its own, in a fresh
   session, where the toggle never has to restore anything.

2. NAVIGATION: home -> other language home -> home -> an inner page -> an inner page in
   the other language, in ONE browser session. On every home the cover title must be
   painted (width > 0) and <html> must carry h7-live.

  python3 scripts/nav_guard.py --root .              # syntax only
  python3 scripts/nav_guard.py --base http://127.0.0.1:8821 --seq /,/en/,/,/consultation/,/en/body/
"""
import argparse, glob, json, os, re, subprocess, sys, tempfile, time, urllib.request

def check_syntax(root):
    bad = []
    for f in sorted(glob.glob(os.path.join(root, '**', '*.html'), recursive=True)):
        s = open(f, encoding='utf-8', errors='replace').read()
        for i, m in enumerate(re.finditer(r'<script([^>]*)>(.*?)</script>', s, re.S)):
            attrs, code = m.group(1), m.group(2)
            if 'src=' in attrs:
                continue
            tm = re.search(r'type\s*=\s*["\']?([^"\' >]+)', attrs)
            if tm and tm.group(1).lower() not in ('text/javascript', 'application/javascript', 'module'):
                continue
            if not code.strip():
                continue
            with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as t:
                t.write(code); p = t.name
            r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
            os.unlink(p)
            if r.returncode != 0:
                err = [l for l in r.stderr.splitlines() if 'Error' in l]
                bad.append({'file': os.path.relpath(f, root), 'script': i,
                            'error': (err[0] if err else r.stderr.strip()[:120])})
    return bad

def check_nav(base, seq, wait):
    import websocket
    port = 9477; prof = '/tmp/nav-guard-profile'
    subprocess.run(['rm', '-rf', prof])
    proc = subprocess.Popen(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu',
                             f'--remote-debugging-port={port}', f'--user-data-dir={prof}', 'about:blank'],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        tabs = None
        for _ in range(80):
            try:
                tabs = [x for x in json.loads(urllib.request.urlopen(f'http://127.0.0.1:{port}/json').read())
                        if x.get('type') == 'page']
                if tabs: break
            except Exception: pass
            time.sleep(0.25)
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], max_size=32 << 20)
        st = {'id': 0}
        def send(m, p=None):
            st['id'] += 1
            ws.send(json.dumps({'id': st['id'], 'method': m, 'params': p or {}}))
            while True:
                msg = json.loads(ws.recv())
                if msg.get('id') == st['id']: return msg.get('result', {})
        def ev(x):
            r = send('Runtime.evaluate', {'expression': x, 'returnByValue': True, 'awaitPromise': True})
            return r.get('result', {}).get('value')
        send('Page.enable'); send('Runtime.enable')
        send('Emulation.setDeviceMetricsOverride', {'width': 393, 'height': 820, 'deviceScaleFactor': 1, 'mobile': True})
        out = []
        for u in seq:
            send('Page.navigate', {'url': base + u}); time.sleep(wait)
            out.append(ev("""(()=>{const h=document.querySelector('.dre7-title');
              const r=h?h.getBoundingClientRect():null;
              return {url:location.pathname, home:document.documentElement.classList.contains('h7-home'),
                      live:document.documentElement.classList.contains('h7-live'),
                      title:r?[Math.round(r.width),Math.round(r.height)]:null};})()"""))
        ws.close()
        return out
    finally:
        proc.terminate()
        try: proc.wait(timeout=10)
        except Exception: proc.kill()
        subprocess.run(['rm', '-rf', prof], capture_output=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='.')
    ap.add_argument('--base')
    ap.add_argument('--seq', default='/ ,/en/,/,/consultation/,/en/body/')
    ap.add_argument('--wait', type=float, default=4.0)
    a = ap.parse_args()
    fails = []
    bad = check_syntax(a.root)
    for b in bad:
        fails.append('SCRIPT_SYNTAX ' + b['file'] + ' #' + str(b['script']) + ' ' + b['error'])
    print(f'syntax: {len(bad)} broken inline script(s)')
    if a.base:
        for st in check_nav(a.base, [x for x in a.seq.replace(' ', '').split(',') if x], a.wait):
            print(json.dumps(st, ensure_ascii=False))
            if st['home'] and (not st['live'] or not st['title'] or st['title'][0] < 20):
                fails.append('HOME_HIDDEN ' + st['url'])
    for f in fails:
        print('FAIL ' + f)
    print(f'nav guard: {len(fails)} failure(s)')
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
