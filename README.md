# DDoS Defense Lab

[简体中文与实验指南](README.zh-CN.md)

Explore 15 simulated DDoS scenarios in Chinese or English. Compare network and sequence views, replay six stages and toggle mitigation at the same peak rate. The classroom runs locally without sending attack traffic.

![Explorer screenshot](docs/explorer.png)

Run `python3 backend/server.py` or `docker compose up -d --build` and visit [the classroom](http://localhost:8080/) or [the traffic report](http://localhost:8080/dashboard.html). The server listens on all interfaces. See [deployment instructions](deploy/README.md). The classroom also works by opening frontend/index.html directly.

Start at the SYN Flood peak. Press play to reach the mitigation step, then toggle Auto to compare backlog demand. Try ACK state validation, UDP port limits, DNS query rate limits, DNS and NTP reflection, HTTP GET processing cost and POST concurrency. Reset returns to baseline.

Each step is a steady-state illustration with scripted detection, assumed filtering and proportional capacity sharing. Packet icons show trends. See Model & limitations for parameters. The [deployment walkthrough](https://kongbowoo.github.io/ddos-defense-lab/architecture.html) covers inline protection, traffic diversion, protected proxies, edge protection, distributed scrubbing and near-source filtering. The traffic report uses eight independent resource models.

## Build and verify

Run from the repository root with Python 3.10+ and Node.js 20+.

```sh
python3 build_pages.py
node --test tests/lessons.test.js
node tests/protocols.cjs
python3 -m unittest discover -s tests -v
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser_smoke.py
```

Publish the contents of a fresh `dist/` to the Pages branch. Static sampling runs in the browser. For API integration testing, start the server and run `LAB_URL=http://localhost:8080/ python3 tests/browser_smoke.py`. Set `CHROMIUM` to use an existing Chromium executable.
