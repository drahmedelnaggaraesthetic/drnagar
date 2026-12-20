#!/usr/bin/env python3
"""Add loading="lazy" decoding="async" to the images that sit below the first two screens.

  python3 scripts/lazyfix.py --root /downloads/work/pf --dry-run
  python3 scripts/lazyfix.py --root /downloads/work/pf

Rules
  * only images whose top is below 2 x viewport height (390x844) are touched
  * the hero photo, the journey cards and branches-map/design.jpg are left eager
  * an image keeps its width/height attributes if it already has them; missing ones get
    width/height from the rendered box only when the box is stable (no change to layout)
"""
import argparse
import json
import os
import re
import subprocess
import sys

EXEMPT = ('design.jpg', 'h7-photo', 'journey-', 'samar-icon', 'samar.png', 'signature', 'samar-button')
VIEWPORT = (390, 844)


def rendered_images(root, doc):
    """Which images on this document render below the fold, with their box."""
    js = """() => [...document.querySelectorAll('img')].map(i => {
        const r = i.getBoundingClientRect();
        return {src: i.getAttribute('src') || '', top: Math.round(r.top + scrollY), w: Math.round(r.width),
                h: Math.round(r.height), nw: i.naturalWidth, nh: i.naturalHeight,
                loading: i.getAttribute('loading'), decoding: i.getAttribute('decoding'),
                wh: [i.getAttribute('width'), i.getAttribute('height')]};
    })"""
    py = f"""
import json, functools, http.server, socketserver, threading
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory={root!r})
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8899),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.webkit.launch(); c=b.new_context(viewport={{'width':390,'height':844}},has_touch=True,is_mobile=True); pg=c.new_page()
    pg.goto('http://127.0.0.1:8899/{doc}',wait_until='load',timeout=45000); pg.wait_for_timeout(2200)
    print(json.dumps(pg.evaluate(\"\"\"{js}\"\"\")))
    b.close()
srv.shutdown()
"""
    env = dict(os.environ, PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS='1')
    out = subprocess.run([sys.executable, '-c', py], capture_output=True, text=True, env=env)
    for line in reversed(out.stdout.splitlines()):
        if line.startswith('['):
            return json.loads(line)
    return []


def patch(doc_path, images, dry):
    s = open(doc_path, encoding='utf-8').read()
    changed = 0
    for im in images:
        src = im['src']
        if not src or any(e in src for e in EXEMPT):
            continue
        if im['top'] < VIEWPORT[1] * 2:
            continue
        # find the tag carrying this src
        for m in re.finditer(r'<img\b[^>]*>', s):
            tag = m.group(0)
            if f'src="{src}"' not in tag and f"src='{src}'" not in tag:
                continue
            new = tag
            if 'loading=' not in new:
                new = new[:-1] + ' loading="lazy"'
            if 'decoding=' not in new:
                new = new[:-1] + ' decoding="async"'
            if new != tag:
                s = s.replace(tag, new, 1)
                changed += 1
            break
    if changed and not dry:
        open(doc_path, 'w', encoding='utf-8').write(s)
    return changed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='.')
    ap.add_argument('--docs', default=None, help='comma separated documents, default: the 20 shell documents')
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    if args.docs:
        docs = args.docs.split(',')
    else:
        docs = []
        for dirpath, _d, files in os.walk(root):
            if '.git' in dirpath:
                continue
            for f in files:
                if f == 'index.html':
                    p = os.path.join(dirpath, f)
                    if 'id="h7-shell"' in open(p, encoding='utf-8', errors='ignore').read():
                        docs.append(os.path.relpath(p, root))
    total = 0
    for d in sorted(docs):
        imgs = rendered_images(root, d)
        n = patch(os.path.join(root, d), imgs, args.dry_run)
        if n:
            print(f'{d}: {n} images set to lazy')
        total += n
    print(f'total {total} images {"(dry run)" if args.dry_run else "patched"}')


if __name__ == '__main__':
    main()
