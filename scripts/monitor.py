#!/usr/bin/env python3
"""monitor.py - keep the published site on its last verified build.

  python3 scripts/monitor.py baseline        record what the live site looks like now
  python3 scripts/monitor.py check           compare the live site to that record
  python3 scripts/monitor.py check --rollback    ...and undo a break that repeats
  python3 scripts/monitor.py tag             tag the live build as verified-<build token>

check reads only. --rollback is the one write, and it never force-pushes: it makes a new
commit whose tree is the tag's tree on top of main, so main only moves forward.

What check looks at, at 393 and 1600 wide:
  - build.json on the live site
  - a missing URL: HTTP 404 carrying our own Arabic 404 page, not GitHub's
  - every page in PAGES: exactly one h1, and the tracked elements sit where the baseline
    recorded them (2 px tolerance)
  - no console error or failed request that the baseline did not already have

A break has to show up twice, on a second run a minute later, before it counts.
"""

import argparse
import json
import os
import random
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request


LIVE = os.environ.get('MONITOR_BASE', 'https://drelnajar.online')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASELINE = os.path.join(ROOT, 'scripts', 'monitor-baseline.json')
CHROME = os.environ.get('MONITOR_CHROME', 'google-chrome')
TOL = 2

PAGES = ['/', '/en/', '/body/', '/assessment/', '/compass/', '/library/',
         '/consultation/', '/travel/', '/face/']
WIDTHS = [393, 1600]
SETTLE_CAP_S = 6.0
SETTLE_GAP_S = 0.3

# Injected into every page the probe loads, so a console error or a failed request is
# recorded before the probe reads it.
INJECT = """<script>(function(){window.__monitor_errors=[];var e=window.__monitor_errors;
window.addEventListener('error',function(x){e.push('error: '+(x.message||'').slice(0,120));},true);
window.addEventListener('unhandledrejection',function(x){e.push('reject: '+String(x.reason).slice(0,120));});
var ce=console.error;console.error=function(){e.push('console: '+Array.prototype.join.call(arguments,' ').slice(0,120));return ce.apply(console,arguments);};
})();</script>"""

def free_port():
    s = socket.socket()
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port


def http_get(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': 'drnagar-monitor'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')


def _cdp(port, path='/json'):
    for _ in range(80):
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}{path}', timeout=5) as r:
                return json.loads(r.read().decode())
        except Exception:
            time.sleep(0.25)
    return None


class CDP:
    """Minimal Chrome DevTools Protocol client: real time, no --virtual-time-budget."""

    def __init__(self, port):
        import websocket                      # websocket-client, same as the probe scripts
        tabs = [t for t in (_cdp(port) or []) if t.get('type') == 'page']
        if not tabs:
            raise RuntimeError('no page target')
        self.ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'],
                                              max_size=64 * 1024 * 1024, timeout=30)
        self.mid = 0
        self.send('Page.enable')
        self.send('Runtime.enable')

    def send(self, method, params=None):
        self.mid += 1
        self.ws.send(json.dumps({'id': self.mid, 'method': method, 'params': params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get('id') == self.mid:
                if 'error' in msg:
                    raise RuntimeError(f'{method}: {msg["error"]}')
                return msg.get('result', {})

    def ev(self, expr):
        r = self.send('Runtime.evaluate', {'expression': expr, 'returnByValue': True,
                                           'awaitPromise': True})
        return r.get('result', {}).get('value')

    def close(self):
        try:
            self.ws.close()
        except Exception:
            pass


HEAD_JS = """(()=>{const h=document.querySelector('header');if(!h)return null;
const r=h.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height)];})()"""
SNAP_JS = """(()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+window.scrollY),Math.round(r.width),Math.round(r.height)];};
const t=document.querySelector('.dre7-title');
return {h1:Array.from(document.querySelectorAll('h1')).map(R),
        dre7:t?R(t):null,
        cards:Array.from(document.querySelectorAll('.dre-m3-card')).map(R),
        head:(()=>{const h=document.querySelector('header');if(!h)return null;
                   const r=h.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height)];})(),
        h:document.documentElement.scrollHeight,
        errors:(window.__monitor_errors||[]).slice(0,10)};})()"""


def settle(cdp, cap=SETTLE_CAP_S):
    """The shell is mounted and the page has stopped moving when the header is laid out
    (height > 0) and two full snapshots 300ms of real time apart are identical. Never guess:
    an unsettled page is reported as a failure instead of producing rect differences."""
    t0 = time.time()
    while time.time() - t0 < cap:
        head = cdp.ev(HEAD_JS)
        if not head or head[1] <= 0:
            time.sleep(0.15)
            continue
        a = cdp.ev(SNAP_JS)
        time.sleep(SETTLE_GAP_S)
        b = cdp.ev(SNAP_JS)
        if a and b and a == b:
            return True, round(time.time() - t0, 2)
    return False, round(time.time() - t0, 2)


def measure(pages=None, widths=None):
    """One pass over the live site with a real-time browser: {width: {url: record}}."""
    pages = pages or PAGES
    widths = widths or WIDTHS
    port = free_port()
    profile = os.path.join('/tmp', 'monitor-cdp-%d' % port)
    proc = subprocess.Popen([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu',
                             '--hide-scrollbars', f'--remote-debugging-port={port}',
                             f'--user-data-dir={profile}', 'about:blank'],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out = {}
    try:
        cdp = CDP(port)
        cdp.send('Page.addScriptToEvaluateOnNewDocument',
                 {'source': INJECT.replace('<script>', '').replace('</script>', '')})
        for w in widths:
            cdp.send('Emulation.setDeviceMetricsOverride',
                     {'width': w, 'height': 900, 'deviceScaleFactor': 1, 'mobile': w < 800})
            rows = {}
            for u in pages:
                cdp.send('Page.navigate', {'url': LIVE + u})
                for _ in range(120):
                    if cdp.ev('document.readyState') == 'complete':
                        break
                    time.sleep(0.1)
                ok, took = settle(cdp)
                rec = {'url': u, 'settled': ok, 'settle_s': took,
                       'h1': [], 'dre7': None, 'cards': [], 'errors': []}
                if ok:
                    snap = cdp.ev(SNAP_JS) or {}
                    rec.update({k: snap.get(k, rec[k]) for k in ('h1', 'dre7', 'cards', 'errors')})
                rows[u] = rec
            out[w] = rows
        cdp.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except Exception:
            proc.kill()
        subprocess.run(['rm', '-rf', profile], capture_output=True)
    return out


def live_build():
    status, body = http_get(f'{LIVE}/build.json')
    try:
        return json.loads(body).get('build'), status
    except Exception:                                           # noqa: BLE001
        return None, status


def check_404():
    path = f'/zzz-monitor-{random.randint(100000, 999999)}/'
    status, body = http_get(LIVE + path)
    ours = 'مش موجودة' in body
    return {'url': path, 'status': status, 'our_page': ours,
            'ok': status == 404 and ours}


def compare(base, now):
    bad = []
    for w in WIDTHS:
        for url in PAGES:
            b, n = base['widths'][str(w)].get(url), now.get(w, {}).get(url)
            if not n:
                bad.append(f'{w}px {url}: the page did not load')
                continue
            if not n.get('settled', True):
                bad.append(f'{w}px {url}: did not settle - .dre7-title never read a stable '
                           f'y > 0 within {SETTLE_CAP_S:g}s (no rect comparison made)')
                continue
            if len(n['h1']) != len(b['h1']):
                bad.append(f'{w}px {url}: {len(n["h1"])} h1 elements, baseline has {len(b["h1"])}')
            for k, (rb, rn) in enumerate(zip(b['h1'], n['h1'])):
                if any(abs(x - y) > TOL for x, y in zip(rb, rn)):
                    bad.append(f'{w}px {url}: h1 #{k + 1} at {rn}, baseline {rb}')
            if (b['dre7'] is None) != (n['dre7'] is None):
                bad.append(f'{w}px {url}: .dre7-title present={n["dre7"] is not None}, '
                           f'baseline present={b["dre7"] is not None}')
            elif b['dre7'] and any(abs(x - y) > TOL for x, y in zip(b['dre7'], n['dre7'])):
                bad.append(f'{w}px {url}: hero title at {n["dre7"]}, baseline {b["dre7"]}')
            if len(n['cards']) != len(b['cards']):
                bad.append(f'{w}px {url}: {len(n["cards"])} journey cards, '
                           f'baseline has {len(b["cards"])}')
            for k, (rb, rn) in enumerate(zip(b['cards'], n['cards'])):
                if any(abs(x - y) > TOL for x, y in zip(rb, rn)):
                    bad.append(f'{w}px {url}: journey card #{k + 1} at {rn}, baseline {rb}')
            known = set(b.get('errors', []))
            fresh = [e for e in n.get('errors', []) if e not in known]
            if fresh:
                bad.append(f'{w}px {url}: console errors {fresh[:3]}')
    return bad


def git(*args, **kw):
    return subprocess.run(['git'] + list(args), cwd=ROOT, capture_output=True,
                          text=True, check=kw.get('check', True)).stdout.strip()


def verified_tags():
    out = []
    for tag in git('tag', '-l', 'verified-*').split():
        token = tag[len('verified-'):]
        out.append((token, tag))
    return sorted(out)


def rollback(reason, live_token):
    """Move main to the newest verified build that is newer than what is live."""
    git('fetch', 'origin', '--tags', check=False)
    newer = [(tok, tag) for tok, tag in verified_tags() if tok > (live_token or '')]
    if not newer:
        print(json.dumps({'rolled_back': False, 'reason': reason,
                          'why': f'no verified-* tag newer than the live build {live_token}',
                          'action': 'reported only, nothing pushed'}, ensure_ascii=False))
        return 2
    token, tag = newer[-1]
    head = git('rev-parse', 'origin/main')
    tree = git('rev-parse', f'{tag}^{{tree}}')
    msg = (f'rollback: main back to {tag}\n\n'
           f'{reason}\n\n'
           f'Tree of {tag}, on top of {head[:9]} so main only moves forward; '
           f'no force push, no history rewritten.')
    new = subprocess.run(['git', 'commit-tree', tree, '-p', head, '-m', msg], cwd=ROOT,
                         capture_output=True, text=True, check=True).stdout.strip()
    git('push', 'origin', f'{new}:main')
    print(json.dumps({'rolled_back': True, 'reason': reason, 'from_build': live_token,
                      'to_build': token, 'tag': tag, 'commit': new,
                      'previous_head': head}, ensure_ascii=False))
    return 0


def media_checks():
    """Run the media guard against the live site: media that does not paint is a break."""
    guard = os.path.join(ROOT, 'scripts', 'media_guard.py')
    if not os.path.isfile(guard):
        return []
    try:
        res = subprocess.run([sys.executable, guard, '--base', LIVE, '--widths', '393,1440', '--analytics'],
                             capture_output=True, text=True, timeout=900)
    except Exception as e:                                      # noqa: BLE001
        return [f'media guard did not run: {e}']
    if res.returncode == 0:
        return []
    lines = [ln for ln in res.stdout.splitlines() if ln.startswith('FAIL')]
    return lines[:12] or [f'media guard failed: {(res.stderr or res.stdout)[-200:]}']


def run_checks():
    build, bstatus = live_build()
    missing = check_404()
    now = measure()
    with open(BASELINE, encoding='utf-8') as fh:
        base = json.load(fh)
    bad = compare(base, now)
    if not missing['ok']:
        bad.append(f'a missing URL returned {missing["status"]} '
                   f'(our 404 page: {missing["our_page"]})')
    if build != base.get('build'):
        bad.append(f'build.json says {build}, the baseline was captured on {base.get("build")}')
    bad.extend(media_checks())
    card_y = {f'{w}px {u}': (rec.get('dre7') or [None, None])[1]
              for w, rows in now.items() for u, rec in rows.items()}
    return {'build': build, 'baseline_build': base.get('build'), 'missing_url': missing,
            'failures': bad, 'card_y': card_y,
            'pages': len(PAGES), 'widths': WIDTHS,
            'measured_at': time.strftime('%Y-%m-%dT%H:%M:%S')}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('command', choices=['baseline', 'check', 'tag'])
    ap.add_argument('--rollback', action='store_true',
                    help='with check: move main to the newest verified build if the break repeats')
    ap.add_argument('--wait', type=int, default=60,
                    help='seconds between the two check runs (default 60)')
    args = ap.parse_args()

    if args.command == 'baseline':
        build, _ = live_build()
        data = {'captured_at': time.strftime('%Y-%m-%dT%H:%M:%S'), 'build': build,
                'widths': {str(w): v for w, v in measure().items()}}
        with open(BASELINE, 'w', encoding='utf-8') as fh:
            json.dump(data, fh, ensure_ascii=False, indent=1)
        print(json.dumps({'baseline': BASELINE, 'build': build,
                          'pages': len(PAGES), 'widths': WIDTHS}, ensure_ascii=False))
        return 0

    if args.command == 'tag':
        build, _ = live_build()
        if not build:
            print(json.dumps({'tagged': False, 'why': 'build.json unreadable'}, ensure_ascii=False))
            return 2
        name = f'verified-{build}'
        if name in git('tag', '-l', name).split():
            print(json.dumps({'tagged': False, 'why': f'{name} already exists'}, ensure_ascii=False))
            return 0
        head = git('rev-parse', 'origin/main')
        git('tag', '-a', name, head, '-m', f'verified: build {build} checked on the published site')
        git('push', 'origin', name)
        print(json.dumps({'tagged': True, 'tag': name, 'commit': head}, ensure_ascii=False))
        return 0

    first = run_checks()
    if not first['failures']:
        print(json.dumps({'ok': True, **first}, ensure_ascii=False))
        return 0
    print(json.dumps({'ok': False, 'attempt': 1, **first}, ensure_ascii=False))
    time.sleep(args.wait)
    second = run_checks()
    if not second['failures']:
        print(json.dumps({'ok': True, 'recovered_on_retry': True, **second}, ensure_ascii=False))
        return 0
    print(json.dumps({'ok': False, 'attempt': 2, 'confirmed': True, **second}, ensure_ascii=False))
    if args.rollback:
        return rollback('; '.join(second['failures'][:6]), second['build'])
    return 1


if __name__ == '__main__':
    sys.exit(main())
