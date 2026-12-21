#!/usr/bin/env python3
"""Pre-flight for drelnajar.online.

Checks the invariants this site is not allowed to lose, against a local copy of the
repository (a throwaway static server), and exits non-zero if any of them is broken.

  python3 scripts/preflight.py [--repo DIR] [--quick]

Invariants:
  * the home shell is present in all 20 shell documents
  * the old hero wall (.dre7-cover-wall) is not shipped anywhere
  * journey cards sit at [14,1240] [14,1424] [14,1608] (390x844)
  * the hero title is at [17,429,353,171] (390x844)
  * the key routes load with zero console errors, zero 404/500 and zero horizontal clipping
  * the shell is hidden on every route and visible on the home
"""
import argparse
import re
import functools
import http.server
import os
import socket
import socketserver
import sys
import threading

HOMES = ['', 'en/']
ROUTES = ['face/', 'body/', 'rhino/', 'library/', 'travel/', 'consultation/',
          'decision-room/', 'doctor-says-no/', 'recovery-passport/',
          'card/', 'christmas/', 'links/', 'facelift/', 'second-opinion/',
          'symbols/', 'assessment/']
SHELL_DOCS = 20


def free_port():
    s = socket.socket()
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port


def serve(root, port):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def static_checks(root):
    fails = []
    shell = 0
    wall = []
    for dirpath, _dirs, files in os.walk(root):
        if '/.git' in dirpath or dirpath.endswith('/.git'):
            continue
        for name in files:
            if not name.endswith(('.html', '.js')):
                continue
            path = os.path.join(dirpath, name)
            try:
                text = open(path, encoding='utf-8', errors='ignore').read()
            except OSError:
                continue
            if name.endswith('.html') and 'id="h7-shell"' in text:
                shell += 1
            if re.search(r'class="[^"]*\\bdre7-cover-wall\\b', text):
                wall.append(os.path.relpath(path, root))
    if shell != SHELL_DOCS:
        fails.append(f'shell present in {shell} documents, expected {SHELL_DOCS}')
    if wall:
        fails.append(f'.dre7-cover-wall still shipped in: {", ".join(wall[:4])}')
    return fails


def perf_check(base):
    """Performance gate: the home must stay as fast as the approved build, measured locally."""
    import json
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, here)
    from perfcheck import measure
    budget = json.load(open(os.path.join(here, 'perf-budget.json')))
    try:
        # a single run is noisy on a busy machine: the gate uses the median of three
        runs = [measure(base + f'/?perf={i}') for i in range(3)]
        keys = ('fcp_ms', 'lcp_ms', 'jank_ms', 'jank_n', 'js_kb', 'css_kb', 'req_n', 'transfer_kb')
        m = {k: sorted(r[k] for r in runs)[1] for k in keys if all(k in r for r in runs)}
    except Exception as exc:  # noqa: BLE001
        return [f'perf: could not measure ({str(exc)[:80]})'], None
    over = {k: (m.get(k), v) for k, v in budget.items() if k in m and m[k] > v}
    fails = [f'perf {k}: {got} over budget {lim}' for k, (got, lim) in over.items()]
    return fails, m


def browser_checks(base, quick):
    from playwright.sync_api import sync_playwright
    fails = []
    notes = []
    with sync_playwright() as p:
        br = p.chromium.launch() if os.environ.get('PREFLIGHT_CHROMIUM') else p.webkit.launch()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:80]))
        bad = []
        pg.on('response', lambda r: bad.append((r.status, r.url[-40:])) if r.status >= 400 else None)

        pg.goto(f'{base}/?preflight=1', wait_until='load', timeout=45000)
        pg.wait_for_timeout(2600)
        geo = pg.evaluate("""() => {
            const t = document.querySelector('#h7-shell .dre7-title');
            const r = t ? t.getBoundingClientRect() : null;
            return {
                title: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null,
                cards: [...document.querySelectorAll('.dre-m3-card')].map(c => {
                    const b = c.getBoundingClientRect();
                    return [Math.round(b.x), Math.round(b.y + scrollY), Math.round(b.width), Math.round(b.height)];
                }),
                shell: (document.getElementById('h7-shell') || {}).style ? getComputedStyle(document.getElementById('h7-shell')).display : null,
                wall: document.querySelectorAll('.dre7-cover-wall').length
            };
        }""")
        if geo['title'] != [17, 429, 353, 171]:
            fails.append(f'hero title at {geo["title"]}, expected [17, 429, 353, 171]')
        want = [[14, 1240], [14, 1424], [14, 1608]]
        got = [[c[0], c[1]] for c in geo['cards']]
        if got != want:
            fails.append(f'journey cards at {got}, expected {want}')
        if geo['wall'] != 0:
            fails.append(f'{geo["wall"]} old hero wall elements rendered on the home, expected 0')
        if geo['shell'] != 'block':
            fails.append(f'shell display on the home is {geo["shell"]}, expected block')

        for h in HOMES[1:]:
            pg.goto(f'{base}/{h}?preflight=1', wait_until='load', timeout=45000)
            pg.wait_for_timeout(1200)
            d = pg.evaluate("() => { const S = document.getElementById('h7-shell'); return S ? getComputedStyle(S).display : null; }")
            if d != 'block':
                fails.append(f'/{h}: shell display {d} on a home, expected block')
        routes = ROUTES[:6] if quick else ROUTES
        for r in routes:
            errs.clear()
            bad.clear()
            pg.goto(f'{base}/{r}?preflight=1', wait_until='load', timeout=45000)
            pg.wait_for_timeout(1500)
            st = pg.evaluate("""() => {
                const d = document.documentElement, S = document.getElementById('h7-shell');
                return {clip: d.scrollWidth - d.clientWidth,
                        shell: S ? getComputedStyle(S).display : null};
            }""")
            if errs:
                fails.append(f'/{r}: console errors {errs[:2]}')
            if bad:
                fails.append(f'/{r}: HTTP {bad[:2]}')
            if st['clip'] != 0:
                fails.append(f'/{r}: horizontal clipping {st["clip"]}px')
            if st['shell'] == 'block':
                fails.append(f'/{r}: shell visible on a route')
            notes.append(f'/{r} ok')
        br.close()
    return fails, notes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--quick', action='store_true')
    args = ap.parse_args()
    root = os.path.abspath(args.repo)

    fails = static_checks(root)
    if fails:
        print('PREFLIGHT FAILED')
        for f in fails:
            print('  -', f)
        return 1
    port = free_port()
    httpd = serve(root, port)
    try:
        bfails, notes = browser_checks(f'http://127.0.0.1:{port}', args.quick)
        fails.extend(bfails)
        pfails, pm = perf_check(f'http://127.0.0.1:{port}')
        fails.extend(pfails)
        if pm:
            notes.append('perf ' + ' '.join(f'{k}={pm[k]}' for k in ('fcp_ms', 'lcp_ms', 'jank_ms', 'js_kb', 'req_n') if k in pm))
    finally:
        httpd.shutdown()

    if fails:
        print('PREFLIGHT FAILED')
        for f in fails:
            print('  -', f)
        return 1
    print(f'PREFLIGHT OK  ({len(notes)} routes, title and cards in place, shell only on the home)')
    print('  ' + notes[-1] if notes and notes[-1].startswith('perf ') else '')
    return 0


if __name__ == '__main__':
    sys.exit(main())
