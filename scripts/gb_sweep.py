#!/usr/bin/env python3
"""gb_sweep.py - run the pixel check over every route, width and height in parallel.

  python3 scripts/gb_sweep.py --base http://127.0.0.1:8811 --workers 6 --out /tmp/sweep.json

Each job is its own browser with its own profile and port: one page per session, 4s after
load, exactly like the single-page check.

WARNING - measured on this machine: with 6 workers the page often has not painted inside the
4s window, and the patch then reads flat (edge density 0.0, mid_frac 1.0) - a false "clean".
Parallel runs are only valid when the box keeps up; check a known-hit page (for example
/consultation/ at 393) in the output before trusting a batch. Serial is ~4.3s per job.
"""
import argparse, json, os, sys, threading, time
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gb_pixel
import media_guard

_lock = threading.Lock()
_next = [9610]


def take_port():
    with _lock:
        p = _next[0]
        _next[0] += 1
        if _next[0] > 9800:
            _next[0] = 9610
        return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8811')
    ap.add_argument('--routes', default='')
    ap.add_argument('--widths', default='1440,393')
    ap.add_argument('--heights', default='820,900,1080')
    ap.add_argument('--workers', type=int, default=6)
    ap.add_argument('--wait', type=float, default=4.0)
    ap.add_argument('--out', default='/tmp/gb-sweep.json')
    ap.add_argument('--jsonl', default='', help='append every finished job here as it lands')
    a = ap.parse_args()
    routes = [r for r in (a.routes.split(',') if a.routes else media_guard.discover_routes('.')) if r]
    jobs = [(r, w, h) for w in [int(x) for x in a.widths.split(',')]
            for h in [int(x) for x in a.heights.split(',')] for r in routes]
    t0 = time.time()
    done = [0]

    def work(job):
        r, w, h = job
        try:
            m = gb_pixel.measure(a.base, r, w, h, a.wait, port=take_port())
        except Exception as e:                                     # noqa: BLE001
            m = {'route': r, 'w': w, 'h': h, 'error': str(e)[:120], 'collision': None}
        with _lock:
            if a.jsonl:
                with open(a.jsonl, 'a', encoding='utf-8') as fh:
                    fh.write(json.dumps(m, ensure_ascii=False) + '\n')
            done[0] += 1
            if done[0] % 20 == 0:
                print(f'  {done[0]}/{len(jobs)} in {time.time()-t0:.0f}s', flush=True)
        return m

    with ThreadPoolExecutor(max_workers=a.workers) as ex:
        out = list(ex.map(work, jobs))
    json.dump(out, open(a.out, 'w'), ensure_ascii=False, indent=1)
    hits = [m for m in out if m.get('collision')]
    errs = [m for m in out if m.get('error')]
    print(json.dumps({'jobs': len(jobs), 'seconds': round(time.time() - t0, 1),
                      'collisions': len(hits), 'errors': len(errs)}, ensure_ascii=False))
    for m in hits:
        print(' HIT', m['route'], m['w'], m['h'], m.get('edge_density'), m.get('mid_frac'))
    for m in errs[:5]:
        print(' ERR', m['route'], m['w'], m['h'], m['error'])


if __name__ == '__main__':
    main()
