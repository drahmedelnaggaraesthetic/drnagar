#!/usr/bin/env python3
"""Measure drelnajar.online on a real mobile network profile.

  python3 scripts/netcheck.py --profile slow4g
  python3 scripts/netcheck.py --profile 3g --json

slow4g = 1.5 Mbps down, 150 ms latency.  3g = 400 kbps down, 400 ms latency.
Throttling is per request (latency + size / bandwidth), so it also works in WebKit,
which has no network emulation of its own.

Reports first paint, first contentful paint, DOMContentLoaded, load, total MB, MB by kind,
the five biggest files fetched before the page was usable, and every image or video that
was fetched while it was still below the fold.
"""
import argparse
import asyncio
import json
import sys

PROFILES = {
    'slow4g': {'latency': 0.15, 'bps': 1.5 * 1000 * 1000 / 8},
    '3g': {'latency': 0.40, 'bps': 400 * 1000 / 8},
}

KIND_JS = """
(name) => {
  if (/\\.(mp4|webm|mov|m4v)(\\?|$)/.test(name)) return 'video';
  if (/\\.(webp|jpe?g|png|avif|gif|svg)(\\?|$)/.test(name)) return 'image';
  if (/\\.(woff2?|ttf|otf)(\\?|$)/.test(name)) return 'font';
  if (/\\.css(\\?|$)/.test(name)) return 'css';
  if (/\\.js(\\?|$)/.test(name)) return 'js';
  return 'other';
}
"""

COLLECT = """() => {
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const paints = {};
  for (const e of performance.getEntriesByType('paint')) paints[e.name] = Math.round(e.startTime);
  const res = performance.getEntriesByType('resource').map(r => ({
      url: r.name, path: r.name.replace(location.origin, ''), start: Math.round(r.startTime),
      initiator: r.initiatorType
  }));
  const vh = innerHeight;
  const media = [];
  for (const el of document.querySelectorAll('img, video, source')) {
    const host = el.closest('picture') || el.closest('video') || el;
    const rect = host.getBoundingClientRect();
    const src = el.currentSrc || el.src || '';
    if (!src) continue;
    media.push({src: src, top: Math.round(rect.top + scrollY), below: rect.top > vh * 1.2,
                lazy: el.getAttribute('loading') || (el.closest('video') || {}).getAttribute?.('preload') || 'eager'});
  }
  return {
    paint: paints,
    dcl: Math.round(nav.domContentLoadedEventEnd || 0),
    load: Math.round(nav.loadEventEnd || 0),
    resources: res,
    media: media,
    videos_preload: [...document.querySelectorAll('video')].map(v => v.getAttribute('preload') || '(default)'),
    doc_height: document.documentElement.scrollHeight,
  };
}"""


async def run(url, profile, width=390, height=844):
    from playwright.async_api import async_playwright
    prof = PROFILES[profile]
    sizes = {}
    async with async_playwright() as p:
        br = await p.webkit.launch()
        ctx = await br.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()

        async def throttle(route):
            try:
                resp = await route.fetch()
                body = await resp.body()
                sizes[route.request.url] = len(body)
                await asyncio.sleep(min(prof['latency'] + len(body) / prof['bps'], 15))
                await route.fulfill(response=resp, body=body)
            except Exception:
                try:
                    await route.continue_()
                except Exception:
                    pass

        await pg.route('**/*', throttle)
        await pg.goto(url, wait_until='load', timeout=240000)
        await pg.wait_for_timeout(3000)
        raw = await pg.evaluate(COLLECT)
        kind = await pg.evaluate(f'({KIND_JS})')
        await ctx.close()
        await br.close()

    rows = []
    for r in raw['resources']:
        size = sizes.get(r['url'])
        if size is None:
            for u, n in sizes.items():
                if u.split('?')[0] == r['url'].split('?')[0]:
                    size = n
                    break
        rows.append({**r, 'bytes': size or 0, 'kb': round((size or 0) / 1024),
                     'kind': _kind(r['path'])})
    total = sum(r['bytes'] for r in rows)
    by = {}
    for r in rows:
        by[r['kind']] = by.get(r['kind'], 0) + r['bytes']
    usable = raw['dcl'] or 1
    before = sorted([r for r in rows if r['start'] <= usable], key=lambda r: -r['bytes'])[:5]
    eager = []
    for m in raw['media']:
        if not m['below']:
            continue
        hit = next((r for r in rows if r['url'].split('?')[0].endswith(m['src'].split('?')[0].split('/')[-1])), None)
        if hit:
            eager.append({'src': hit['path'][-46:], 'kb': hit['kb'], 'kind': hit['kind'], 'lazy': m['lazy']})
    return {
        'profile': profile,
        'fcp_ms': raw['paint'].get('first-contentful-paint', 0),
        'fp_ms': raw['paint'].get('first-paint', 0),
        'dcl_ms': raw['dcl'],
        'load_ms': raw['load'],
        'req_n': len(rows),
        'total_mb': round(total / 1048576, 2),
        'by_kind_mb': {k: round(v / 1048576, 2) for k, v in sorted(by.items(), key=lambda kv: -kv[1])},
        'top_before_usable': [{'name': r['path'][-52:], 'kb': r['kb'], 'kind': r['kind'], 'start': r['start']} for r in before],
        'eager_below_fold': eager[:14],
        'videos_preload': raw['videos_preload'],
        'doc_height': raw['doc_height'],
    }


def _kind(path):
    import re
    p = path.lower().split('?')[0]
    if re.search(r'\.(mp4|webm|mov|m4v)$', p): return 'video'
    if re.search(r'\.(webp|jpe?g|png|avif|gif|svg)$', p): return 'image'
    if re.search(r'\.(woff2?|ttf|otf)$', p): return 'font'
    if p.endswith('.css'): return 'css'
    if p.endswith('.js'): return 'js'
    return 'other'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='https://drelnajar.online/')
    ap.add_argument('--profile', default='slow4g', choices=list(PROFILES))
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()
    print(json.dumps(asyncio.run(run(args.url, args.profile)), ensure_ascii=False))
    return 0


if __name__ == '__main__':
    sys.exit(main())
