# LogScope

Offline log triage. Built for SREs and developers who need to find anomalies in logs without sending data to cloud services.

![LogScope dashboard](docs/screenshots/overview.png)

## Quick start

```bash
cd logscope
npm test           # 3 tests, node --test
npm run lint       # syntax check
npm start          # http://127.0.0.1:8070
```

Expected: a local dashboard opens with Drain-style template mining and anomaly detection.

## Why it exists

No ML, no cloud. Pure statistical (z-score) anomaly detection with explainable root-cause ranking — so you can see exactly which lines and templates are outliers, and why.

## Who it's for

- SREs triaging production logs
- Developers debugging intermittent issues
- Teams who need offline log analysis (no cloud, no data transfer)
- Anyone who wants explainable anomaly detection, not black-box ML

## Key features

- Paste a log sample or load the demo ingest
- Drain-style template mining to cluster similar lines
- Z-score statistical anomaly detection with per-anomaly explainability
- Trace correlation across structured identifiers
- Timeline heatmap of anomalies and templates
- Severity and anomaly filters
- Light and dark themes, 360px layout, strict CSP

## Badges

![tests](https://img.shields.io/badge/tests-3%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

## Documentation

- `docs/` — log mining guide, anomaly detection method

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).


## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nikhilgiri047/logscope&type=Date)](https://star-history.com/#nikhilgiri047/logscope&Date)

## License

MIT