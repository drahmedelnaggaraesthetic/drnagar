#!/usr/bin/env python3
"""Performance measurement for drelnajar.online.

Measures one URL the way an iPhone sees it and prints the numbers as JSON:

  python3 scripts/perfcheck.py --url https://drelnajar.online/ --json
  python3 scripts/perfcheck.py --url http://127.0.0.1:8080/ --budget scripts/perf-budget.json

Metrics
  fcp_ms        first contentful paint
  lcp_ms        largest contentful paint
  longtask_ms   total main-thread time in tasks over 50 ms
  longtask_n    how many such tasks
  js_kb         JavaScript transferred (decoded size of script resources)
  css_kb        CSS transferred
  req_n         number of network requests
  transfer_kb   everything transferred

With --budget it exits 1 when any metric is over its ceiling. Ceilings are the measured
values of the approved build times a small margin, never invented numbers.
"""
import argparse
import json
import os
import sys

INIT = """
window.__perf = {longtask_ms: 0, longtask_n: 0, lcp_ms: 0, jank_ms: 0, jank_n: 0, frames: 0};
/* Safari has no longtask observer, so main-thread blocking is measured as gaps between
   animation frames: a gap over 50 ms is a task the user felt. */
(function () {
  var last = 0;
  function tick(t) {
    if (last && t - last > 50) { window.__perf.jank_n++; window.__perf.jank_ms += (t - last); }
    if (last) window.__perf.frames++;
    last = t;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
try {
  new PerformanceObserver(function (l) {
    for (var e of l.getEntries()) { window.__perf.longtask_n++; window.__perf.longtask_ms += e.duration; }
  }).observe({entryTypes: ['longtask']});
} catch (e) {}
try {
  new PerformanceObserver(function (l) {
    var es = l.getEntries();
    window.__perf.lcp_ms = es[es.length - 1].startTime;
  }).observe({entryTypes: ['largest-contentful-paint']});
} catch (e) {}
"""


def measure(url, width=390, height=844, wait=4000, scroll=True):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.webkit.launch()
        ctx = br.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True)
        pg = ctx.new_page()
        pg.add_init_script(INIT)
        pg.goto(url, wait_until='load', timeout=60000)
        pg.wait_for_timeout(wait)
        if scroll:
            for y in range(0, 1400, 200):
                pg.evaluate(f'window.scrollTo(0,{y})')
                pg.wait_for_timeout(60)
            pg.wait_for_timeout(400)
        data = pg.evaluate("""() => {
            const nav = performance.getEntriesByType('navigation')[0] || {};
            const res = performance.getEntriesByType('resource');
            let js = 0, css = 0, total = 0;
            for (const r of res) {
                const s = r.decodedBodySize || r.transferSize || 0;
                total += s;
                if (r.initiatorType === 'script' || /\\.js(\\?|$)/.test(r.name)) js += s;
                else if (/\\.css(\\?|$)/.test(r.name)) css += s;
            }
            const fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0;
            return {
                fcp_ms: Math.round(fcp),
                lcp_ms: Math.round(window.__perf.lcp_ms),
                longtask_ms: Math.round(window.__perf.longtask_ms),
                longtask_n: window.__perf.longtask_n,
                js_kb: Math.round(js / 1024),
                css_kb: Math.round(css / 1024),
                req_n: res.length,
                transfer_kb: Math.round(total / 1024),
                dcl_ms: Math.round(nav.domContentLoadedEventEnd || 0),
                load_ms: Math.round(nav.loadEventEnd || 0),
                jank_ms: Math.round(window.__perf.jank_ms),
                jank_n: window.__perf.jank_n,
                frames: window.__perf.frames,
            };
        }""")
        ctx.close()
        br.close()
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', required=True)
    ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--height', type=int, default=844)
    ap.add_argument('--wait', type=int, default=4000)
    ap.add_argument('--budget', default=None)
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()

    m = measure(args.url, args.width, args.height, args.wait)
    if args.budget:
        budget = json.load(open(args.budget))
        over = {k: (m.get(k), v) for k, v in budget.items() if k in m and m[k] > v}
        if over:
            print('PERF OVER BUDGET')
            for k, (got, lim) in over.items():
                print(f'  - {k}: {got} > {lim}')
            print(json.dumps(m))
            return 1
    print(json.dumps(m))
    return 0


if __name__ == '__main__':
    sys.exit(main())
