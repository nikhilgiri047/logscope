# LogScope

Offline log triage.

![tests](https://img.shields.io/badge/tests-3%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

One Node process. Zero npm dependencies. Zero network calls.

## What it does

Template mining (Drain-style), statistical anomaly detection, and trace correlation — with explainable root-cause ranking and timeline heatmaps.

## Visual proof

![LogScope dashboard](docs/screenshots/overview.png)

## Quick start

```bash
cd logscope
npm test           # 3 tests, node --test
npm run lint       # syntax check
npm start          # http://127.0.0.1:8070
```

## Key features

- Paste a log sample or load the demo ingest
- Drain-style template mining to cluster similar lines
- Z-score statistical anomaly detection with per-anomaly explainability
- Trace correlation across structured identifiers
- Timeline heatmap of anomalies and templates
- Severity and anomaly filters
- Light and dark themes, 360px layout, strict CSP

## Why it matters

## Contributing
See CONTRIBUTING.md.

No ML, no cloud. Pure statistical (z-score) anomaly detection with explainable root-cause ranking — so you can see exactly which lines and templates are outliers.

## License

MIT
