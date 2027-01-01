#!/usr/bin/env python3
"""From-scratch audit of the site: every page, every link, every image, every console error.

  python3 scripts/audit.py --start 0 --count 40 --width 393 --height 852 --out /tmp/audit-a.json

Checks per page
  console   page errors and failed responses (4xx/5xx)
  images    images that failed to load (naturalWidth 0) or have no src
  clip      horizontal clipping (scrollWidth > clientWidth)
  heads     headings whose text is cut (scrollWidth > clientWidth + 2, or overflow hidden with clipping)
  out       elements sticking out of the viewport horizontally
  links     tel:/whatsapp links whose number is not 01210304060 / 201210304060, and empty hrefs
  zoom      a viewport meta that allows zoom (user-scalable=yes or no maximum-scale)
  empty     sections with zero height that still hold an image or heading
Results append to --out as one JSON object per page.
"""
import argparse
import json
import os
import sys

PROBE = """() => {
  const out = {errors: [], bad_http: [], broken_images: [], clip: 0, cut_heads: [], outside: [],
               bad_links: [], empty: [], zoom: null, title: document.title};
  const d = document.documentElement;
  out.clip = Math.max(0, d.scrollWidth - d.clientWidth);
  const vw = d.clientWidth;
  for (const img of document.querySelectorAll('img')) {
    const src = img.getAttribute('src');
    if (!src) { if (!img.closest('picture')) out.broken_images.push({src: '(no src)', cls: (img.className||'').toString().slice(0,40)}); continue; }
    if (img.complete && img.naturalWidth === 0) out.broken_images.push({src: src.slice(-48), cls: (img.className||'').toString().slice(0,40)});
  }
  for (const h of document.querySelectorAll('h1,h2,h3,h4,.dre7-title,.dre5-title')) {
    const cs = getComputedStyle(h);
    const cut = h.scrollWidth > h.clientWidth + 2 && /hidden|clip/.test(cs.overflowX + cs.overflow);
    const nowrap = cs.whiteSpace === 'nowrap' && h.scrollWidth > h.clientWidth + 2;
    if (cut || nowrap) out.cut_heads.push({t: (h.textContent||'').trim().slice(0,40), sw: h.scrollWidth, cw: h.clientWidth});
  }
  for (const el of document.querySelectorAll('section,div,figure,p,li,a,button')) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > vw + 2 || r.left < -2) && getComputedStyle(el).position !== 'fixed') {
      const cls = (el.className || '').toString().slice(0, 30);
      if (!/marquee|ticker|track|carousel|rail|slider|strip|scroller/i.test(cls))
        out.outside.push({tag: el.tagName, cls, left: Math.round(r.left), right: Math.round(r.right)});
    }
  }
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href') || '';
    if (href === '#' || href === '' || href === 'javascript:void(0)') { out.bad_links.push({href, t: (a.textContent||'').trim().slice(0,30)}); continue; }
    const m = href.match(/^(tel:|https?:\\/\\/(?:wa\\.me|api\\.whatsapp\\.com)[^0-9]*)([0-9+]*)/i);
    if (m && m[2]) {
      const num = m[2].replace(/\\D/g, '');
      if (!['01210304060', '201210304060', '1210304060'].includes(num) && num.length > 6)
        out.bad_links.push({href: href.slice(0, 60), t: (a.textContent||'').trim().slice(0,30)});
    }
  }
  const vp = document.querySelector('meta[name=viewport]');
  out.zoom = vp ? vp.getAttribute('content') : 'missing';
  for (const s of document.querySelectorAll('section')) {
    const r = s.getBoundingClientRect();
    if (r.height === 0 && (s.querySelector('img,h1,h2,p'))) out.empty.push((s.className||s.id||'section').toString().slice(0,30));
  }
  return out;
}"""


def pages(root):
    out = []
    for dirpath, dirs, files in os.walk(root):
        if '.git' in dirpath or dirpath.startswith(os.path.join(root, 'scripts')):
            continue
        if 'index.html' in files:
            rel = os.path.relpath(dirpath, root)
            out.append('' if rel == '.' else rel + '/')
    return sorted(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='/downloads/work/pf')
    ap.add_argument('--start', type=int, default=0)
    ap.add_argument('--count', type=int, default=40)
    ap.add_argument('--width', type=int, default=393)
    ap.add_argument('--height', type=int, default=852)
    ap.add_argument('--out', default='/tmp/audit.json')
    ap.add_argument('--list', action='store_true')
    args = ap.parse_args()

    root = os.path.abspath(args.root)
    all_pages = pages(root)
    if args.list:
        print(json.dumps(all_pages, ensure_ascii=False))
        print('total', len(all_pages))
        return 0
    chunk = all_pages[args.start:args.start + args.count]

    import functools
    import http.server
    import socketserver
    import threading
    from playwright.sync_api import sync_playwright

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', 8901), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    results = []
    with sync_playwright() as p:
        br = p.webkit.launch()
        ctx = br.new_context(viewport={'width': args.width, 'height': args.height}, has_touch=True, is_mobile=True)
        pg = ctx.new_page()
        cur = {'errs': [], 'http': []}
        pg.on('pageerror', lambda e: cur['errs'].append(str(e)[:120]))
        pg.on('response', lambda r: cur['http'].append(f'{r.status} {r.url[-46:]}') if r.status >= 400 else None)
        for path in chunk:
            cur['errs'].clear()
            cur['http'].clear()
            rec = {'path': path or '/', 'w': args.width, 'h': args.height}
            try:
                pg.goto(f'http://127.0.0.1:8901/{path}', wait_until='load', timeout=30000)
                pg.wait_for_timeout(1600)
                data = pg.evaluate(PROBE)
                rec.update(data)
                rec['errors'] = cur['errs'][:4]
                rec['bad_http'] = cur['http'][:4]
            except Exception as exc:  # noqa: BLE001
                rec['fatal'] = str(exc)[:120]
            results.append(rec)
        ctx.close()
        br.close()
    srv.shutdown()

    with open(args.out, 'a', encoding='utf-8') as fh:
        for r in results:
            fh.write(json.dumps(r, ensure_ascii=False) + '\n')

    bad = [r for r in results if (r.get('errors') or r.get('bad_http') or r.get('broken_images')
                                  or r.get('clip') or r.get('cut_heads') or r.get('outside') or r.get('fatal'))]
    print(f'checked {len(results)} pages ({args.start}..{args.start + len(chunk) - 1} of {len(all_pages)}), with findings: {len(bad)}')
    for r in bad[:12]:
        bits = []
        if r.get('errors'): bits.append(f'errors={len(r["errors"])}')
        if r.get('bad_http'): bits.append(f'http={r["bad_http"][:1]}')
        if r.get('broken_images'): bits.append(f'img={len(r["broken_images"])}')
        if r.get('clip'): bits.append(f'clip={r["clip"]}')
        if r.get('cut_heads'): bits.append(f'cut={len(r["cut_heads"])}')
        if r.get('outside'): bits.append(f'out={len(r["outside"])}')
        if r.get('fatal'): bits.append('FATAL')
        print('  ', r['path'], '|', ' '.join(bits))
    return 0


if __name__ == '__main__':
    sys.exit(main())
