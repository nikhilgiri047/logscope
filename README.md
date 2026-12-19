<div align="center">
  <img src="docs/banner.svg" alt="LogScope banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/logscope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/logscope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/logscope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/logscope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/logscope/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/logscope?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Triage logs offline with template mining, z-score anomalies, and trace correlation.</h3>

<p align="center">Offline log triage: Drain-style template mining, z-score anomaly detection, trace correlation, and timeline heatmaps.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/logscope/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="LogScope dashboard" width="100%" />
</p>

## Why LogScope?

No ML, no cloud. Pure statistical anomaly detection with explainable root-cause ranking — so you can see exactly which lines and templates are outliers, and why.

| | LogScope | Typical alternative |
| --- | :---: | :---: |
| Explainable statistical anomalies | Yes | Black-box ML |
| Runs offline with zero dependencies | Yes | Cloud log service |
| Template mining and trace correlation together | Yes | Separate tools |

## Who it's for

- SREs triaging production logs
- Developers debugging intermittent issues
- Teams that need offline log analysis without data transfer

## Key features

- Paste a log sample or load the demo ingest
- Drain-style template mining to cluster similar lines
- Z-score statistical anomaly detection with per-anomaly explainability
- Trace correlation across structured identifiers
- Timeline heatmap of anomalies and templates
- Severity and anomaly filters
- Light and dark themes, 360px layout, strict CSP

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

```bash
npm install
npm test
npm start
```

A local dashboard opens on port 8070 with Drain-style template mining and anomaly detection.

## Usage

```bash
node src/cli.js serve --port 8070
npm run lint
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Drain-style log template mining
- Z-score anomaly detection
- Trace correlation and timeline heatmaps

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/logscope). See [LICENSE](LICENSE).
