# DDoS Defense Lab

[简体中文 / 中文实验指南](README.zh-CN.md)

An interactive, bilingual DDoS learning lab for exploring **15 simulated attack scenarios**, protocol behavior, mitigation decisions, deployment topologies, and resource-oriented traffic reports.

> **Safety and scope:** The lab uses synthetic data and deterministic teaching models. It does not generate or transmit attack traffic, target external systems, or represent production-grade mitigation performance.

## Live demo

- [Interactive attack & defense classroom](https://kongbowoo.github.io/ddos-defense-lab/)
- [Deployment architecture explorer](https://kongbowoo.github.io/ddos-defense-lab/architecture.html)
- [Traffic and resource report](https://kongbowoo.github.io/ddos-defense-lab/dashboard.html)

## Key features

- **15 attack scenarios:** ARP, DHCP, TCP, UDP, DNS, NTP, HTTP, HTTPS, QUIC, and GTP-U examples.
- **Protocol and packet views:** inspect the illustrated network path, packet fields, protocol stages, and request/response direction.
- **Timeline replay:** move through baseline, ramp-up, peak, detection, mitigation, and validation stages.
- **Mitigation comparison:** compare assumed filtering and forwarding behavior while holding the scenario load constant.
- **Deployment topologies:** explore inline protection, traffic diversion, protected proxies, edge protection, distributed scrubbing, and near-source filtering.
- **Traffic report:** inspect eight independent resource models, time-window statistics, mitigation settings, and CSV export.
- **Bilingual and responsive UI:** switch Chinese/English and use the classroom on desktop or mobile.
- **Local and container modes:** run the static classroom locally or start the API-backed service with Docker Compose.

## Interface screenshots

Screenshots are captured from the built application by the repository's Playwright workflow. Desktop and mobile views are maintained separately.

### Interactive classroom

| Desktop | Mobile |
|---|---|
| ![Classroom desktop](docs/screenshots/classroom-desktop.png) | ![Classroom mobile](docs/screenshots/classroom-mobile.png) |

### Deployment architecture

| Desktop | Mobile |
|---|---|
| ![Architecture desktop](docs/screenshots/architecture-desktop.png) | ![Architecture mobile](docs/screenshots/architecture-mobile.png) |

### Traffic report

| Desktop | Mobile |
|---|---|
| ![Traffic report desktop](docs/screenshots/report-desktop.png) | ![Traffic report mobile](docs/screenshots/report-mobile.png) |

## Run locally

Requirements: Python 3.10+ for the service/build scripts; Docker Engine with Compose v2 for container mode.

```bash
# API-backed application
python3 backend/server.py
# or
docker compose up -d --build
```

Open [http://localhost:8080/](http://localhost:8080/) for the classroom and [http://localhost:8080/dashboard.html](http://localhost:8080/dashboard.html) for the report.

The static classroom can also be built and opened without the API:

```bash
python3 build_pages.py
```

The generated static site is written to `dist/`. Its sampling runs locally in the browser.

## First experiment

1. Open the classroom and select **SYN Flood**.
2. Replay the timeline to the peak stage and inspect the network and sequence views.
3. Enable the illustrated mitigation policy and compare the same peak-load scenario.
4. Switch to the deployment architecture page to explore traffic diversion and clean-traffic reinjection.
5. Open the traffic report, change the resource model and mitigation settings, then export the displayed sample as CSV.

## Model assumptions and limitations

The classroom is a deterministic, steady-state teaching model. Detection stages are scripted; filtering ratios and capacity sharing are assumptions, not measured product results. Packet animations communicate direction and relative trends, not packet-accurate traffic. The report uses eight independent resource models and configurable assumptions.

The model does not fully simulate queue history, retransmissions, false-positive costs, device overhead, distributed coordination, or all protocol implementation differences. Protocol diagrams are explanatory abstractions and should not be treated as normative specifications. Validate operational decisions against current RFCs, vendor documentation, and controlled testing.

## Build and test

Run from the repository root with Python 3.10+ and Node.js 20+:

```bash
python3 build_pages.py
node --test tests/lessons.test.js
node tests/protocols.cjs
python3 -m unittest discover -s tests -v
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser_smoke.py
```

For API integration smoke tests, start the service and run:

```bash
LAB_URL=http://localhost:8080/ python3 tests/browser_smoke.py
```

Set `CHROMIUM` to use an existing Chromium executable.

## Deployment

- [Deployment guide](deploy/README.md)
- [Dockerfile](Dockerfile)
- [Docker Compose](compose.yaml)

The server listens on all interfaces by default. Restrict network exposure and add HTTPS, authentication, and appropriate access controls before any non-local deployment. See the deployment guide for details.

## Repository

[Source code and issue tracker](https://github.com/kongbowoo/ddos-defense-lab)
