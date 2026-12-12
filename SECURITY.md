# Security Policy

## Architecture & Privacy Design

**Signal 031** is a static, client-side Progressive Web App (PWA) published by **ONYX Digital Intelligence**:

- **No Server Uploads:** Audio synthesis, phase cancellation, and radix-2 FFT spectrogram rendering execute locally in the browser (`dsp.js` and `receiver.js`). Uploaded WAV files remain on the user's device.
- **No External Trackers or CDNs:** Fonts, icons, and scripts are self-hosted in this repository with no third-party analytics, beacons, or external script loads.
- **No Runtime Dependencies:** Built in vanilla HTML, CSS, and JavaScript with no third-party npm runtime packages.

## Supported Versions

| Version | Supported |
| --- | --- |
| `main` / `v1.x` | Yes |

## Reporting a Vulnerability

If you discover a security issue, cross-site scripting vector, service-worker cache flaw, or audio parser bug, please report it privately rather than opening a public GitHub issue:

- **Contact:** `onyxdigitalintelligence85@protonmail.com`
- **Subject Line:** `[Signal 031 Security] Brief description`

Include steps to reproduce along with your browser and OS version. Initial acknowledgement is typically within 72 hours.
