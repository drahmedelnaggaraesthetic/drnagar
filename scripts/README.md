# Safety tooling for drelnajar.online

Checks, not site code. Nothing here changes the design, the photo, the page order or
what any button does. Nothing here pushes on its own: publishing is a decision taken
by the doctor, and the only automated write is a rollback, which never force-pushes.

## 1. Pre-flight (before a publish)

`scripts/preflight.sh` (or `python3 scripts/preflight.py --quick`) runs against the local
copy and refuses to pass when:

- the home shell is missing from any of the 20 shell documents
- the old hero wall (`.dre7-cover-wall`) is rendered
- the hero title is not at [17, 429, 353, 171] on 390x844
- the three journey cards are not at [14, 1240] [14, 1424] [14, 1608] on 390x844
- any checked route has a console error, a 4xx/5xx, or horizontal clipping
- the home shell leaks onto a route

Full run: 16 routes + 2 homes, about 35 s. `--quick` covers 6 routes, about 15 s.
It needs playwright; `scripts/monitor.py` below needs only Chrome.

## 2. Monitor (after a publish)

    python3 scripts/monitor.py baseline      # record the live site as the reference
    python3 scripts/monitor.py check         # compare the live site to that reference
    python3 scripts/monitor.py check --rollback   # ...and undo a break that repeats
    python3 scripts/monitor.py tag           # tag the live build verified-<build token>

`check` reads only. It looks at the home, `/en/`, `/body/`, `/assessment/`, `/compass/`,
`/library/`, `/consultation/`, `/travel/` and `/face/` at **393 and 1600** wide, and fails on:

- `build.json` not matching the recorded build
- a missing URL not returning HTTP 404 with our own Arabic 404 page
- a page without exactly one `h1`, or with its `h1` / hero title / journey cards moved
  more than 2 px from where the baseline recorded them
- a console error or failed request the baseline did not already have

A failure has to repeat on a second run a minute later before it counts as a break.
It prints one JSON line per run; exit 0 = healthy, 1 = broken (no rollback), 2 = broken
and nothing to roll back to.

## 3. Verified builds

After a publish is checked and confirmed healthy, tag it:

    python3 scripts/monitor.py tag        # verified-20270101b, pushed to origin

The tag is made **after** the check, never before. The token in the tag name is the
`build` value in `build.json`, so a tag and a live page can be compared directly.

## 4. Rolling back

`check --rollback` moves `main` to the newest `verified-*` tag whose build token is newer
than what is live. It does that by making a **new commit** whose tree is the tag's tree on
top of the current `main`, then a plain push: `main` only ever moves forward, no history is
rewritten and no force-push is used.

- No newer verified tag? It reports and stops. Nothing goes back to an older version.
- A rollback report names what failed, the build it left, the build it went to and the tag.

## Notes

- `scripts/audit.py`, `netcheck.py`, `perfcheck.py` are read-only probes kept from the
  2027 review; they report, they never write to the repo or to the site.
- There is no token in this repo. Pushes use whatever credential the checkout already has.
- Force-push to `main` is not part of any flow here.
