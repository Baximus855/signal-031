# Contributing to Signal 031

Contributions, audio-DSP improvements, and bug reports are welcome.

## Local Development

1. Clone the repository:

       git clone [https://github.com/Baximus855/signal-031.git](https://github.com/Baximus855/signal-031.git)
       cd signal-031

2. Serve locally over HTTP (required for Web Audio and Service Worker testing):

       python3 -m http.server 8080

3. Open `http://localhost:8080` in your browser.

## Pull Request Guidelines

- Keep the app dependency-free (vanilla HTML, CSS, and JavaScript).
- Do not introduce external CDN requests, analytics, or remote font/script loads.
- If you modify any asset listed in `sw.js`, update the `cacheId` hash in `sw.js` so offline clients refresh cleanly.
