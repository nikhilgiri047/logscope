# logscope

> **Most log tools show you the text. LogScope shows you the pattern.**

Offline log triage: Drain-style template mining, z-score anomaly detection, trace correlation, and timeline heatmaps. Zero dependencies. Runs entirely offline.

**Who it's for:** SREs triaging production logs, developers debugging intermittent issues, and teams that need offline log analysis without data transfer.

<p align="center">
  <a href="https://github.com/nikhilgiri047/logscope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/logscope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/logscope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/logscope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="LogScope dashboard: template mining, anomaly detection, and timeline heatmap" width="100%" />
</p>

### The 4 analysis features

Paste a log sample and receive:

- **Template mining** — Drain-style clustering of similar lines
- **Anomaly detection** — z-score statistical analysis with per-anomaly explainability
- **Trace correlation** — across structured identifiers
- **Timeline heatmap** — of anomalies and templates

### What you'll get

Analyze your logs and receive:

- **Drain-style template mining** — cluster similar log lines into templates
- **Z-score anomaly detection** — statistical with per-anomaly explainability
- **Trace correlation** — across structured identifiers (trace IDs, request IDs)
- **Timeline heatmap** — of anomalies and templates over time
- **Severity and anomaly filters**
- **Light and dark themes**, 360px layout, strict CSP
- **CLI** for terminals and scripts
- **Zero runtime dependencies**

## Contents

- [Why logscope?](#why-logscope)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 4 analysis features](#the-4-analysis-features)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why logscope?

No ML, no cloud. Pure statistical anomaly detection with explainable root-cause ranking — so you can see exactly which lines and templates are outliers, and why.

| | LogScope | Typical alternative |
| --- | :---: | :---: |
| Explainable statistical anomalies | Yes | Black-box ML |
| Runs offline with zero dependencies | Yes | Cloud log service |
| Template mining and trace correlation together | Yes | Separate tools |
| Z-score with per-anomaly explainability | Yes | Aggregate only |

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

1. Install:

   ```bash
   npm install
   ```

2. Start the dashboard:

   ```bash
   npm start
   ```

   A local dashboard opens on port 8070 with Drain-style template mining and anomaly detection.

3. Serve from CLI:

   ```bash
   node src/cli.js serve --port 8070
   ```

## Example output

```
LogScope v1.0.0
Input: 5,000 log lines

Templates mined: 12
  T1: "GET /api/users 200 in {duration}ms" — 2,400 lines
  T2: "POST /api/login 200 in {duration}ms" — 1,200 lines
  T3: "ERROR: connection timeout to {host}" — 85 lines ← anomaly

Anomalies detected: 3
  1. Template T3: z-score 4.2 (85 occurrences, avg 12/hr → 85/hr)
     Reason: 7x increase in connection timeouts
  2. Template T1: z-score 2.1 (duration p99: 2,400ms vs avg 120ms)
     Reason: latency spike on /api/users
  3. Template T2: z-score 1.8 (error rate 5% vs avg 0.5%)
     Reason: login failures increased

Timeline heatmap:
  00:00-01:00: ██ (2 anomalies)
  01:00-02:00: ████████████ (12 anomalies)
  02:00-03:00: ███ (3 anomalies)
```

## The 4 analysis features

**Template mining** — Drain-style clustering of similar log lines. Groups lines into templates with variable placeholders.

**Anomaly detection** — z-score statistical analysis with per-anomaly explainability. See exactly why each anomaly was flagged.

**Trace correlation** — across structured identifiers. Correlate logs by trace ID, request ID, or any structured field.

**Timeline heatmap** — of anomalies and templates over time. Visualize when anomalies occurred.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Drain-style log template mining
- Z-score anomaly detection
- Trace correlation and timeline heatmaps
- Per-anomaly explainability

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { analyze, mineTemplates, detectAnomalies, correlateTraces } from 'logscope';

const result = analyze(logText);
console.log(result.templates.length, 'templates,', result.anomalies.length, 'anomalies');

const templates = mineTemplates(logText);
console.log(templates[0].pattern, templates[0].count);

const anomalies = detectAnomalies(result);
console.log(anomalies[0].template, anomalies[0].zScore, anomalies[0].reason);

const traces = correlateTraces(result, 'trace_id');
console.log(traces.length, 'traces correlated');
```

Advanced helpers are available on the same instance: `getTimeline, getHeatmap, getSeverityFilter, getAnomalyDetails`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows template mining, anomaly detection, and timeline heatmap. It supports light and dark themes and severity filters. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be text log samples.
- Template mining uses Drain algorithm; other algorithms are not supported.
- Anomaly detection uses z-score; ML-based detection is not available.
- The dashboard shows sample data; load your own logs to see real numbers.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The logscope engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on anomaly detection.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use Datadog or Splunk?** Those are cloud services. LogScope runs offline with zero dependencies and explainable statistics.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/logscope/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/logscope/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/logscope). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI log analysis
- [ ] More log formats (JSON, syslog, etc.)
- [ ] VS Code extension with inline analysis
- [ ] More anomaly detection algorithms (IQR, MAD)

## Star this repo

If logscope helps you triage your logs, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/logscope&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/logscope&type=Date" alt="Star history chart" width="600" /></a>
</p>
