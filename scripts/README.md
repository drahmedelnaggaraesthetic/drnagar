# Safety tooling for drelnajar.online

Four things run around every publish. Nothing here changes the site's design, its photo,
its page order or what any button does: these files are checks, not site code.

## 1. Pre-flight (before publish)
`scripts/preflight.sh` (or `python3 scripts/preflight.py --quick`)

Runs against a local copy of the repo and refuses to pass when:
- the home shell is missing from any of the 20 shell documents
- the old hero wall (`.dre7-cover-wall`) is rendered
- the hero title is not at [17, 429, 353, 171] on 390x844
- the three journey cards are not at [14, 1240] [14, 1424] [14, 1608] on 390x844
- any checked route has a console error, a 4xx/5xx, or horizontal clipping
- the home shell leaks onto a route

Full run: 16 routes + 2 homes, about 35 s. `--quick` covers 6 routes, about 15 s.

## 2. Watchdog (after publish)
`scripts/watchdog.py` — checks the live site at 390x844 and 393x852, plus `/en/` and
`/samar-desk/`, and rolls `main` back to the stable tag when a break is confirmed twice.

**Cadence: every 30 minutes** (monitoring wake), so a broken edit from Muse is caught and
reverted inside half an hour. Each fire runs `--auto`: the light check (2 loads: the Arabic
home at 390x844 and `/face/`, about 10 s) every 30 minutes, and the full sweep (7 loads) in
the first quarter of each hour. The full sweep can also be run by hand at any time.

## 3. Known-good point
Git tag `stable-20261220k` = commit `4a3289d9`, the build the user reviewed and approved.
`scripts/rollback.sh` returns `main` to it (`git reset --hard` + force push).

## 4. One-command publish
`scripts/publish.sh "message"` = pre-flight -> commit -> push -> wait -> watchdog (-> rollback).

## Who is protected by what
- Our own publishes: `publish.sh` runs the pre-flight, so nothing of ours reaches main broken.
- Anything pushed straight to main by someone else (Muse) never runs the pre-flight: the
  watchdog is the net for those, every 30 minutes, and it also guards weight and speed:
  JS over 1800 KB, CSS over 460 KB, more than 95 requests, FCP over 1000 ms or LCP over
  1600 ms on the live home are all reported. Only a confirmed break rolls main back;
  speed alone never does.
- Verified 20 Dec: a simulated direct push (bundle +1.2 MB, shell id broken) was caught by
  the watchdog with six failures, including `perf js_kb: 2081 over ceiling 1800`.

## Notes
- The git `pre-push` hook in `scripts/hooks/pre-push` does the same gate for anyone whose
  checkout has hooks enabled; in an environment with `core.hooksPath=/dev/null` it does not
  run, so `publish.sh` is the reliable path.
- Emergency bypass: `git push --no-verify`, or `git tag -f stable-<date>` to move the
  known-good point forward after a change has been reviewed.

## Note on the jank ceiling
The gate runs on a single-core shared machine, so `jank_ms` swings with whatever else is
running: the unchanged build measured 1346–2573 ms in one evening. The ceiling is 2800 ms
for that reason; the metrics that catch a real regression (JS bytes 1800 KB, requests 120,
CSS 460 KB, FCP 900 ms, LCP 1100 ms) stay strict, and the gate uses the median of three runs.
