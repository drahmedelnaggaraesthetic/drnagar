#!/usr/bin/env python3
"""Post-publish watchdog for drelnajar.online.

Checks the live site the way an iPhone sees it, twice before it acts, and rolls main
back to the stable tag only when the same break repeats.

  python3 scripts/watchdog.py                    # check only
  python3 scripts/watchdog.py --rollback         # check, confirm, then roll back on failure
  python3 scripts/watchdog.py --expect-build 20261220k

Geometry is asserted exactly only where it was measured (Arabic home at 390x844).
Other widths and the English home are checked for structure, not pixel equality.
"""
import argparse
import datetime
import json
import os
import subprocess
import sys

LIVE = os.environ.get('WATCHDOG_BASE', 'https://drelnajar.online')

# path, width, height, kind   kind: arhome | enhome | route | desk
PAGES = [
    ('', 390, 844, 'arhome'),
    ('', 393, 852, 'home'),
    ('face/', 390, 844, 'route'),
    ('travel/', 390, 844, 'route'),
    ('consultation/', 393, 852, 'route'),
    ('en/', 390, 844, 'enhome'),
    ('samar-desk/', 390, 844, 'desk'),
]

# The two loads that matter most: the Arabic home at the reviewed width, and one route.
QUICK = [
    ('', 390, 844, 'arhome'),
    ('face/', 390, 844, 'route'),
]

TITLE_390 = [17, 429, 353, 171]
CARDS_390 = [[14, 1240], [14, 1424], [14, 1608]]


def probe(pg, path, w, h):
    errs, bad = [], []
    pg.on('pageerror', lambda e: errs.append(str(e)[:90]))
    pg.on('response', lambda r: bad.append(f'{r.status} {r.url[-40:]}') if r.status >= 400 else None)
    resp = pg.goto(f'{LIVE}/{path}', wait_until='load', timeout=45000)
    pg.wait_for_timeout(2600)
    st = pg.evaluate("""() => {
        const d = document.documentElement;
        const S = document.getElementById('h7-shell');
        const t = document.querySelector('#h7-shell .dre7-title');
        const r = t ? t.getBoundingClientRect() : null;
        return {
          clip: d.scrollWidth - d.clientWidth,
          shell: S ? getComputedStyle(S).display : null,
          build: d.getAttribute('data-build'),
          title: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null,
          cards: [...document.querySelectorAll('.dre-m3-card')].map(c => {
            const b = c.getBoundingClientRect();
            return [Math.round(b.x), Math.round(b.y + scrollY)];
          }),
          wall: document.querySelectorAll('.dre7-cover-wall').length,
        };
    }""")
    return resp, st, errs, bad


def judge(path, w, h, kind, resp, st, errs, bad):
    tag = f'/{path} @{w}x{h}'
    f = []
    if resp is None or resp.status >= 400:
        return [f'{tag}: HTTP {getattr(resp, "status", "no response")}'], None
    if errs:
        f.append(f'{tag}: console errors {errs[:2]}')
    if bad:
        f.append(f'{tag}: HTTP failures {bad[:2]}')
    if st['clip'] > 0:
        f.append(f'{tag}: horizontal clipping {st["clip"]}px')
    if kind in ('arhome', 'enhome', 'home'):
        if st['shell'] != 'block':
            f.append(f'{tag}: home shell missing (display {st["shell"]})')
        if not st['title']:
            f.append(f'{tag}: hero title not rendered')
        if len(st['cards']) != 3:
            f.append(f'{tag}: {len(st["cards"])} journey cards, expected 3')
        if st['wall']:
            f.append(f'{tag}: old hero wall rendered x{st["wall"]}')
        if kind == 'arhome':
            if st['title'] != TITLE_390:
                f.append(f'{tag}: hero title {st["title"]} != {TITLE_390}')
            if st['cards'] != CARDS_390:
                f.append(f'{tag}: journey cards {st["cards"]} != {CARDS_390}')
        elif st['title'] and not (400 < st['title'][1] < 470):
            f.append(f'{tag}: hero title moved to y={st["title"][1]}')
    elif kind == 'route':
        if st['shell'] == 'block':
            f.append(f'{tag}: home shell visible on a route')
    elif kind == 'desk':
        if not st['title'] and st['shell'] != 'block':
            pass  # desk is its own page; structure checked by no-errors/clipping above
    return f, st.get('build')


def sweep(pages=None):
    from playwright.sync_api import sync_playwright
    fails, builds = [], []
    pages = pages or PAGES
    with sync_playwright() as p:
        br = p.webkit.launch()
        for path, w, h, kind in pages:
            ctx = br.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
            pg = ctx.new_page()
            try:
                resp, st, errs, bad = probe(pg, path, w, h)
                f, build = judge(path, w, h, kind, resp, st, errs, bad)
                fails.extend(f)
                if build:
                    builds.append(build)
            except Exception as exc:  # noqa: BLE001
                fails.append(f'/{path} @{w}x{h}: could not load ({str(exc)[:90]})')
            ctx.close()
        br.close()
    return fails, builds


def perf_probe(samples=3):
    """Speed on the live home. Reported, never a reason to roll back on its own.

    One cold sample on this box swings wide (jank 800-4000ms on an unchanged build),
    so take three and judge the median: a real regression moves the median, noise does not.
    The ceilings are untouched; only the measurement changes.
    """
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, here)
    try:
        from perfcheck import measure
        budget = json.load(open(os.path.join(here, 'perf-budget-live.json')))
        runs = [measure(LIVE + '/?wd=1') for _ in range(max(1, samples))]
    except Exception:  # noqa: BLE001
        return [], None
    m = {}
    for k in budget:
        vals = sorted(r[k] for r in runs if isinstance(r.get(k), (int, float)))
        if vals:
            m[k] = vals[len(vals) // 2]
    over = [f'perf {k}: median {m.get(k)} over ceiling {v} '
            f'(samples {" / ".join(str(r.get(k)) for r in runs)})'
            for k, v in budget.items() if k in m and m.get(k, 0) > v]
    line = (f'{datetime.datetime.now():%Y-%m-%d %H:%M} '
            + ' '.join(f'{k}={m[k]}' for k in ('fcp_ms', 'lcp_ms', 'jank_ms', 'jank_n', 'js_kb', 'req_n') if k in m)
            + ' | samples ' + ' ; '.join(
                f'fcp {r.get("fcp_ms")} lcp {r.get("lcp_ms")} jank {r.get("jank_ms")}' for r in runs))
    try:
        with open(os.path.join(here, 'watchdog-perf.log'), 'a') as fh:
            fh.write(line + '\n')
    except OSError:
        pass
    return over, m


BASELINE = 'watchdog-baseline.json'

# A new build is rebaselined silently when it is healthy. These tolerances decide what
# counts as "worse than the last baseline" on a build that already passed the ceilings:
# bytes are deterministic, timings on this single-core box are not.
BYTES_TOL = 1.05      # js_kb / css_kb / transfer_kb: +5% is real growth
REQ_TOL = 5           # request count: +5 requests
TIME_TOL = 1.50       # fcp / lcp / jank: only a 50% jump counts, below that it is the box


def baseline_path():
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), BASELINE)


def load_baseline():
    try:
        with open(baseline_path()) as fh:
            b = json.load(fh)
        return b if isinstance(b, dict) and b.get('build') else None
    except (OSError, ValueError):
        return None


def save_baseline(build, m):
    rec = {'build': build, 'at': f'{datetime.datetime.now():%Y-%m-%d %H:%M}'}
    rec.update({k: m[k] for k in ('fcp_ms', 'lcp_ms', 'jank_ms', 'jank_n', 'js_kb', 'css_kb', 'req_n')
                if k in m})
    try:
        with open(baseline_path(), 'w') as fh:
            json.dump(rec, fh, indent=2)
            fh.write('\n')
    except OSError:
        pass


def worse_than_baseline(m, b):
    """Metrics on the new build that are meaningfully worse than the last baseline."""
    out = []
    for k in ('js_kb', 'css_kb', 'transfer_kb'):
        if k in m and k in b and b[k] and m[k] > b[k] * BYTES_TOL:
            out.append(f'{k} {b[k]} -> {m[k]} ({100 * (m[k] - b[k]) / b[k]:+.0f}%)')
    if 'req_n' in m and 'req_n' in b and m['req_n'] > b['req_n'] + REQ_TOL:
        out.append(f'req_n {b["req_n"]} -> {m["req_n"]}')
    for k in ('fcp_ms', 'lcp_ms', 'jank_ms'):
        if k in m and k in b and b[k] and m[k] > b[k] * TIME_TOL:
            out.append(f'{k} {b[k]} -> {m[k]} ({100 * (m[k] - b[k]) / b[k]:+.0f}%)')
    return out


def rollback(reason):
    here = os.path.dirname(os.path.abspath(__file__))
    tag = open(os.path.join(here, 'stable-tag.txt')).read().strip()
    print(f'watchdog: rolling back to {tag}: {reason}')
    r = subprocess.run(['sh', os.path.join(here, 'rollback.sh'), tag], capture_output=True, text=True)
    print(r.stdout.strip()[-1200:])
    if r.returncode != 0:
        print('watchdog: ROLLBACK FAILED', r.stderr.strip()[-500:])
        return False
    print(f'watchdog: rollback pushed; {tag} is live again in ~90s')
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--rollback', action='store_true')
    ap.add_argument('--expect-build', default=None)
    ap.add_argument('--quick', action='store_true', help='two essential loads only (~10s)')
    ap.add_argument('--auto', action='store_true', help='quick every run, full sweep in the first quarter of each hour')
    args = ap.parse_args()

    now = datetime.datetime.now()
    stamp = now.strftime('%Y-%m-%d %H:%M')
    pages = QUICK if args.quick else None
    label = 'quick' if args.quick else 'full'
    if args.auto:
        full = now.minute < 15
        pages = None if full else QUICK
        label = 'full' if full else 'quick'
    fails, builds = sweep(pages)
    perf_over, perf_m = perf_probe()
    if fails and args.rollback:
        print(f'[{stamp}] watchdog: {len(fails)} problem(s), re-checking in 25s before acting')
        for f in fails:
            print('  -', f)
        import time
        time.sleep(25)
        again, builds = sweep(pages)
        if not again:
            print(f'[{stamp}] WATCHDOG OK on re-check (first pass was a false alarm)')
            return 0
        print(f'[{stamp}] WATCHDOG FAILED ({len(again)}), confirmed twice')
        for f in again:
            print('  -', f)
        rollback('; '.join(again[:3]))
        return 1
    if fails:
        print(f'[{stamp}] WATCHDOG FAILED ({len(fails)})')
        for f in fails:
            print('  -', f)
        for f in perf_over:
            print('  -', f)
        return 1
    if perf_over:
        print(f'[{stamp}] WATCHDOG SLOW ({len(perf_over)}) - reported only, no rollback for speed')
        for f in perf_over:
            print('  -', f)
        return 1
    # A new build is not news by itself: rebaseline on it, and speak up only if the full
    # sweep on that new build found a break or the numbers got worse than the last baseline.
    base = load_baseline()
    build_now = sorted(set(builds))[0] if builds else None
    rebased = ''
    if label == 'full' and build_now and perf_m:
        if base is None:
            save_baseline(build_now, perf_m)
            rebased = f' | baseline set on {build_now}'
        elif build_now != base.get('build'):
            worse = worse_than_baseline(perf_m, base)
            save_baseline(build_now, perf_m)
            if worse:
                print(f'[{stamp}] WATCHDOG DEGRADED on new build {build_now} '
                      f'(baseline was {base.get("build")}, {base.get("at")})')
                for w in worse:
                    print('  -', w)
                print(f'  - rebaselined to {build_now}; the next run compares against it')
                return 1
            rebased = f' | rebaselined {base.get("build")} -> {build_now}'
    if args.expect_build and builds and any(b != args.expect_build for b in builds):
        print(f'[{stamp}] WATCHDOG FAILED: live build {sorted(set(builds))} != {args.expect_build}')
        return 1
    speed = ''
    if perf_m:
        speed = f' | perf fcp {perf_m.get("fcp_ms")}ms lcp {perf_m.get("lcp_ms")}ms jank {perf_m.get("jank_ms")}ms/{perf_m.get("jank_n")} js {perf_m.get("js_kb")}KB'
    print(f'[{stamp}] WATCHDOG OK  ({label}, {len(pages or PAGES)} live loads, build {sorted(set(builds))}){speed}{rebased}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
