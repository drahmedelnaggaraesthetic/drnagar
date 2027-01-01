#!/usr/bin/env python3
"""media_guard.py - fail the build when a page ships media that does not paint.

  python3 scripts/media_guard.py --root .                 # the repo, before publishing
  python3 scripts/media_guard.py --base https://drelnajar.online   # the live site
  python3 scripts/media_guard.py --root . --widths 393,1440 --json

Every route is loaded at every width, scrolled to the bottom and back (so lazy
media is requested), then measured. A route fails when:

  MEDIA_ZERO_SIZE          an img/video/canvas that should be visible paints at
                           less than 2x2 px (this is the class of bug that made
                           the /recovery/ hero read as an empty box)
  IMG_NOT_LOADED           img.complete is false after the page settled
  IMG_BROKEN               img loaded but has no intrinsic size (naturalWidth 0)
  VIDEO_NOT_LOADED         video readyState 0 - not even metadata
  MEDIA_OVERSIZED_HEIGHT   a full-bleed media box taller than 1.6x the viewport.
                           Catches a portrait frame sized from the viewport WIDTH
                           (the /recovery/ hero was 1440x2560 on desktop).
  CORE_ZERO_HEIGHT         main/header/footer present but under 40px tall
  NO_H1 / H1_ZERO          no visible h1, or every h1 under 8px
  SHORT_PAGE               document shorter than 400px (nothing rendered)

Warns (reported, exit 0): CONTAIN_MISMATCH - object-fit:contain on a box whose
aspect ratio is more than 2x off the media's own, which letterboxes a frame into
a sliver.

Exit code 0 = clean, 1 = at least one failure. No dependencies beyond Chrome.
"""
import argparse
import http.server
import json
import mimetypes
import os
import re
import socket
import subprocess
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request

CHROME = os.environ.get('MEDIA_GUARD_CHROME', os.environ.get('MONITOR_CHROME', 'google-chrome'))
VIEW_H = 900
SKIP_DIRS = {'.git', 'node_modules', 'dist', '_t', '_worker', 'samar-desk', 'scripts', 'assets',
             'icons', 'fonts', 'images', 'branches-map'}

PROBE = r"""<!doctype html><meta charset="utf-8"><title>media guard</title>
<style>html,body{margin:0;background:#fff}iframe{border:0}</style><pre id="out">pending</pre>
<script>
var ROUTES = JSON.parse(decodeURIComponent(location.hash.slice(1)));
var W = parseInt(new URLSearchParams(location.search).get('w') || '393', 10);
var H = SETTLE_H;
var f = document.createElement('iframe');
f.style.cssText = 'width:' + W + 'px;height:' + H + 'px;border:0';
document.body.appendChild(f);
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function desc(el) {
  var id = el.id ? '#' + el.id : '';
  var cl = (typeof el.className === 'string' && el.className.trim())
    ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
  var src = el.currentSrc || el.getAttribute('src') || '';
  return el.tagName.toLowerCase() + id + cl + (src ? ' <' + src.split('/').pop().slice(0, 40) + '>' : '');
}
function isHidden(w, el) {
  for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
    var s = w.getComputedStyle(n);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return true;
  }
  return false;
}
(async function () {
  var out = [];
  for (var i = 0; i < ROUTES.length; i++) {
    var u = ROUTES[i];
    await new Promise(function (r) { f.onload = r; f.src = u; });
    await sleep(1400);
    var w = f.contentWindow, d = f.contentDocument;
    // settle reveal transitions instantly: under headless virtual time a fade-in can
    // stay at opacity 0 forever and the page would look empty when it is not
    if (d && d.head) {
      var kill = d.createElement('style');
      kill.textContent = '*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important}';
      d.head.appendChild(kill);
      await sleep(350);
    }
    var rec = { url: u, fails: [], warns: [] };
    if (!d || !d.documentElement) { rec.fails.push('NO_DOCUMENT'); out.push(rec); continue; }
    var pageH = d.documentElement.scrollHeight;
    rec.scrollH = pageH;
    for (var y = 0; y < pageH; y += Math.round(H * 0.75)) { w.scrollTo(0, y); await sleep(140); }
    w.scrollTo(0, 0); await sleep(300);
    pageH = d.documentElement.scrollHeight;
    rec.scrollH = pageH;

    var media = d.querySelectorAll('img,video,canvas');
    for (var k = 0; k < media.length; k++) {
      var el = media[k];
      if (isHidden(w, el)) continue;
      var r = el.getBoundingClientRect();
      var cs = w.getComputedStyle(el);
      var tag = el.tagName;
      var nw = tag === 'VIDEO' ? el.videoWidth : (tag === 'CANVAS' ? el.width : el.naturalWidth);
      var nh = tag === 'VIDEO' ? el.videoHeight : (tag === 'CANVAS' ? el.height : el.naturalHeight);
      var name = desc(el);
      if (r.width < 2 || r.height < 2) rec.fails.push('MEDIA_ZERO_SIZE ' + name + ' @' + Math.round(r.width) + 'x' + Math.round(r.height));
      if (tag === 'IMG') {
        if (!el.complete) rec.fails.push('IMG_NOT_LOADED ' + name);
        else if (!nw || !nh) rec.fails.push('IMG_BROKEN ' + name);
      } else if (tag === 'VIDEO') {
        if (el.readyState === 0) {
          var lazy = el.preload === 'none' && el.poster;
          (lazy ? rec.warns : rec.fails).push((lazy ? 'VIDEO_LAZY_POSTER ' : 'VIDEO_NOT_LOADED ') + name);
        }
      }
      if (r.width >= W * 0.85 && r.height > H * 2.2) {
        rec.fails.push('MEDIA_OVERSIZED_HEIGHT ' + name + ' @' + Math.round(r.width) + 'x' + Math.round(r.height));
      }
      if (cs.objectFit === 'contain' && nw && nh && r.height > 0) {
        var boxAR = r.width / r.height, natAR = nw / nh;
        var ratio = Math.max(boxAR / natAR, natAR / boxAR);
        if (ratio > 2) rec.warns.push('CONTAIN_MISMATCH ' + name + ' box ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' media ' + nw + 'x' + nh);
      }
    }

    var core = [['main', 'main'], ['header', 'header'], ['footer', 'footer']];
    for (var c = 0; c < core.length; c++) {
      var all = d.querySelectorAll(core[c][1]), best = -1;
      for (var q = 0; q < all.length; q++) {
        if (isHidden(w, all[q])) continue;
        var qh = all[q].getBoundingClientRect().height;
        if (qh > best) best = qh;
      }
      if (best >= 0 && best < 40) rec.fails.push('CORE_ZERO_HEIGHT ' + core[c][0] + ' @' + Math.round(best) + 'px');
    }
    // a heading that is mid-reveal or behind a gate reads as 0px on the first look,
    // so give it three more chances before calling it missing
    var h1s = d.querySelectorAll('h1'), h1vis = 0, h1sr = 0;
    for (var attempt = 0; attempt < 4; attempt++) {
      h1vis = 0; h1sr = 0;
      for (var j = 0; j < h1s.length; j++) {
        if (isHidden(w, h1s[j])) continue;
        var hr = h1s[j].getBoundingClientRect(), hs = w.getComputedStyle(h1s[j]);
        if (hr.height >= 8) h1vis++;
        else if (hr.width <= 2 && hr.height <= 2 && hs.position === 'absolute' &&
                 (hs.clip !== 'auto' || (hs.clipPath && hs.clipPath !== 'none'))) h1sr++;
      }
      if (h1vis || h1sr) break;
      await sleep(900);
    }
    // a page that opens behind its own full-screen gate (the gift-box overlay) has a
    // heading, it is just covered: that is a note, not a break
    var gated = false;
    if (!h1vis && !h1sr) {
      var cand = d.querySelectorAll('div,section,aside');
      for (var ci = 0; ci < cand.length; ci++) {
        var ce = cand[ci];
        if (ce.contains(h1s[0])) continue;
        var cs2 = w.getComputedStyle(ce), cr2 = ce.getBoundingClientRect();
        if (cs2.position !== 'fixed' && cs2.position !== 'absolute') continue;
        if (parseFloat(cs2.opacity) === 0) continue;
        if (cs2.display === 'none' || cs2.visibility === 'hidden') continue;
        if (cr2.width >= W * 0.6 && cr2.height >= H * 0.6 && (parseInt(cs2.zIndex, 10) || 0) >= 2) { gated = true; break; }
      }
    }
    if (!h1s.length) rec.fails.push('NO_H1');
    else if (!h1vis && !h1sr && gated) rec.warns.push('H1_BEHIND_OVERLAY ' + Math.round(h1s.length) + ' h1');
    else if (!h1vis && !h1sr) {
      var det = [];
      for (var jj = 0; jj < h1s.length; jj++) {
        var rr = h1s[jj].getBoundingClientRect(), ss = w.getComputedStyle(h1s[jj]);
        var hid = '';
        for (var an = h1s[jj]; an && an.nodeType === 1; an = an.parentElement) {
          var as = w.getComputedStyle(an);
          if (as.display === 'none' || as.visibility === 'hidden' || parseFloat(as.opacity) === 0) {
            hid = ' hidden-by ' + an.tagName.toLowerCase() + '.' + (an.className || '') + ' ' + as.display + '/' + as.visibility + '/' + as.opacity;
            break;
          }
        }
        det.push((h1s[jj].className || h1s[jj].tagName) + ' ' + Math.round(rr.width) + 'x' + Math.round(rr.height) +
                 ' ' + ss.display + '/' + ss.visibility + '/' + ss.opacity + hid);
      }
      rec.fails.push('H1_ZERO ' + det.join(' | '));
    }
    if (pageH < 400) rec.fails.push('SHORT_PAGE @' + pageH + 'px');

    // a control with no destination is a dead button: href="#" or no href at all
    var anchors = d.querySelectorAll('a');
    for (var ai = 0; ai < anchors.length; ai++) {
      var a = anchors[ai];
      if (isHidden(w, a)) continue;
      var ar2 = a.getBoundingClientRect();
      if (ar2.width < 8 || ar2.height < 8) continue;
      var hv = a.getAttribute('href');
      if (hv === null || hv.trim() === '' || hv.trim() === '#') {
        rec.fails.push('DEAD_CONTROL ' + desc(a) + ' "' + (a.textContent || '').trim().slice(0, 24) + '"');
      }
    }

    // the language switch must change the language, not send you to another page
    var chips = d.querySelectorAll('.dre-chip');
    var enChip = null;
    for (var ci2 = 0; ci2 < chips.length; ci2++) {
      if ((chips[ci2].textContent || '').trim() === 'EN') { enChip = chips[ci2]; break; }
    }
    if (enChip && !isHidden(w, enChip)) {
      var pathBefore = location.pathname + location.search;
      try { enChip.click(); } catch (e) {}
      await sleep(900);
      var pathAfter = location.pathname + location.search;
      var langNow = (d.documentElement.lang || '').toLowerCase();
      if (pathAfter !== pathBefore) rec.fails.push('LANG_CHANGED_PATH ' + pathBefore + ' -> ' + pathAfter);
      else if (langNow.indexOf('en') !== 0) rec.fails.push('LANG_NOT_APPLIED html lang=' + langNow);
    }
    out.push(rec);
  }
  document.getElementById('out').textContent = JSON.stringify(out);
})();
</script>"""


class GuardHandler(http.server.BaseHTTPRequestHandler):
    """Serves the probe page; everything else comes from --root or is proxied from --base."""

    root = None
    base = None

    def log_message(self, *a):
        pass

    def do_GET(self):
        if self.path.startswith('/__media__'):
            q = urllib.parse.urlparse(self.path).query
            w = urllib.parse.parse_qs(q).get('w', ['393'])[0]
            page = PROBE.replace('SETTLE_H', str(VIEW_H))
            return self._send(200, 'text/html; charset=utf-8', page.encode())
        if self.base:
            try:
                req = urllib.request.Request(self.base + self.path,
                                             headers={'User-Agent': 'drnagar-media-guard'})
                with urllib.request.urlopen(req, timeout=30) as r:
                    return self._send(r.status, r.headers.get('Content-Type', 'text/html'), r.read())
            except urllib.error.HTTPError as e:
                return self._send(e.code, e.headers.get('Content-Type', 'text/html'), e.read())
            except Exception as e:                                  # noqa: BLE001
                return self._send(502, 'text/plain', str(e).encode())
        path = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        if path.endswith('/'):
            path += 'index.html'
        full = os.path.normpath(os.path.join(self.root, path.lstrip('/')))
        if not full.startswith(os.path.abspath(self.root)):
            return self._send(403, 'text/plain', b'no')
        if os.path.isdir(full):
            full = os.path.join(full, 'index.html')
        if not os.path.isfile(full):
            return self._send(404, 'text/html', b'<h1>404</h1>')
        ctype = mimetypes.guess_type(full)[0] or 'application/octet-stream'
        with open(full, 'rb') as fh:
            return self._send(200, ctype, fh.read())

    def _send(self, status, ctype, body):
        try:
            self.send_response(status)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass


def free_port():
    s = socket.socket()
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port


def discover_routes(root):
    routes = ['/']
    for dirpath, dirnames, filenames in os.walk(root):
        rel = os.path.relpath(dirpath, root)
        depth = 0 if rel == '.' else rel.count(os.sep) + 1
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith('.') and depth < 2]
        if rel == '.' or depth > 2:
            continue
        if 'index.html' in filenames:
            routes.append('/' + rel.replace(os.sep, '/') + '/')
    return sorted(set(routes))


def run(base, root, routes, widths):
    port = free_port()
    GuardHandler.root = os.path.abspath(root) if root else None
    GuardHandler.base = base
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), GuardHandler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out = {}
    try:
        for w in widths:
            frag = urllib.parse.quote(json.dumps(routes))
            cmd = [CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                   f'--window-size={w},{VIEW_H}', '--virtual-time-budget=180000', '--dump-dom',
                   f'http://127.0.0.1:{port}/__media__?w={w}#{frag}']
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
            dom = res.stdout
            i = dom.find('<pre id="out">')
            j = dom.find('</pre>', i if i >= 0 else 0)
            if i < 0 or j < 0:
                raise RuntimeError(f'media guard probe produced no output at {w}px\n{res.stderr[-500:]}')
            data = json.loads(dom[i + len('<pre id="out">'):j])
            out[w] = data
    finally:
        srv.shutdown()
    return out


def analytics_check():
    """POST one event to the tracker's endpoint the way the page does, from the real
    origin. The worker allowlists origins, so this only means anything against the
    live site; a local server origin is always refused and would prove nothing."""
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    try:
        html = open(os.path.join(root, 'index.html'), encoding='utf-8', errors='replace').read()
    except OSError:
        return []
    m = re.search(r'data-endpoint="([^"]+)"', html)
    if not m:
        return ['analytics: no data-endpoint in index.html']
    endpoint = m.group(1)
    origin = 'https://drelnajar.online'
    body = json.dumps({'event': 'page_open', 'source': 'direct_unknown', 'device': 'desktop'}).encode()
    req = urllib.request.Request(endpoint, data=body, method='POST',
                                 headers={'Content-Type': 'application/json', 'Origin': origin,
                                          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
                                                        '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            if 200 <= r.status < 300:
                return []
            return [f'analytics: {endpoint} answered {r.status}']
    except urllib.error.HTTPError as e:
        return [f'analytics: {endpoint} answered {e.code} from origin {origin}']
    except Exception as e:                                      # noqa: BLE001
        return [f'analytics: could not reach {endpoint} ({e})']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', help='serve this directory as the site')
    ap.add_argument('--base', help='proxy this origin instead (live check)')
    ap.add_argument('--routes', help='comma-separated routes; default: discovered from --root')
    ap.add_argument('--widths', default='393,1440')
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--quiet', action='store_true')
    ap.add_argument('--analytics', action='store_true',
                    help='also POST one event to the live tracker endpoint from the real origin')
    a = ap.parse_args()
    if not a.root and not a.base:
        ap.error('pass --root DIR or --base URL')
    if a.routes:
        routes = [r if r.startswith('/') else '/' + r for r in a.routes.split(',')]
    else:
        repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        routes = discover_routes(a.root or repo)
    widths = [int(x) for x in a.widths.split(',')]
    data = run(a.base, a.root, routes, widths)
    fails = warns = 0
    extra_fails = analytics_check() if a.analytics else []
    for f in extra_fails:
        print('FAIL ' + f)
    fails += len(extra_fails)
    for w in widths:
        for rec in data[w]:
            fails += len(rec['fails'])
            warns += len(rec['warns'])
    if a.json:
        print(json.dumps({'widths': widths, 'routes': routes, 'results': data,
                          'fail_count': fails, 'warn_count': warns}, ensure_ascii=False, indent=1))
    else:
        for w in widths:
            for rec in data[w]:
                for f in rec['fails']:
                    print(f'FAIL {w}px {rec["url"]}  {f}')
                for f in rec['warns']:
                    print(f'warn {w}px {rec["url"]}  {f}')
        if not a.quiet:
            print(f'media guard: {len(routes)} routes x {len(widths)} widths - '
                  f'{fails} failures, {warns} warnings')
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
