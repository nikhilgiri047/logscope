# Prior Art and Gap Analysis: LogScope

LogScope sits next to established tools in this space. This page describes what common
alternatives cover and where LogScope adds value.

## Capability comparison

| Capability | LogScope | Typical alternative |
| --- | :---: | :---: |
| Explainable statistical anomalies | Yes | Black-box ML |
| Runs offline with zero dependencies | Yes | Cloud log service |
| Template mining and trace correlation together | Yes | Separate tools |

## The gap this project closes

No ML, no cloud. Pure statistical anomaly detection with explainable root-cause ranking — so you can see exactly which lines and templates are outliers, and why.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/logscope/discussions).
