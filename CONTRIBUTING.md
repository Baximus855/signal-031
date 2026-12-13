# Contributing to Signal 031

Contributions, audio-DSP improvements, Part II parser/UI fixes, and bug reports are welcome.

## Local Development

1. Clone the repository:

```bash
git clone https://github.com/Baximus855/signal-031.git
cd signal-031
```

2. Serve locally over HTTP (required for Web Audio and Service Worker testing):

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

3. Open `[http://127.0.0.1:8080](http://127.0.0.1:8080)` (Part I) or `[http://127.0.0.1:8080/part2.html](http://127.0.0.1:8080/part2.html)` (Part II) in your browser.

## Editing Part II (`source-part2/`)

Do not hand-edit `part2.html` directly. Edit the source modules inside `source-part2/`, then rebuild and run the automated puzzle tests:

```bash
python3 source-part2/build.py part2.html
node -e "$(cat source-part2/logic.js source-part2/tests.js)"
```

## Pull Request Guidelines

- Keep both chapters dependency-free (vanilla HTML, CSS, and JavaScript).
- Do not introduce external CDN requests, analytics, or remote font/script loads.
- If you modify any asset listed in `sw.js`, recompute and update the 16-character SHA-256 `cacheId` in `sw.js` so offline clients refresh cleanly.
- Ensure all checks in `.github/workflows/ci.yml` pass before opening a PR.
