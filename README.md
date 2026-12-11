# DDoS Defense Lab

[简体中文与实验指南](README.zh-CN.md)

Explore eight synthetic DDoS scenarios in Chinese or English. Compare network and sequence views, replay six stages and toggle mitigation at the same peak rate. The classroom runs locally without sending attack traffic.

![Explorer screenshot](docs/explorer.png)

Run `python3 backend/server.py` or `docker compose up -d --build` and visit [the classroom](http://localhost:8080/) or [the original dashboard](http://localhost:8080/dashboard.html). The server listens on all interfaces. See [deployment instructions](deploy/README.md). The classroom also works by opening frontend/index.html directly.

Start at the SYN Flood peak. Press play to reach the cookie proxy step, then toggle Auto to compare backlog demand. Try ACK state validation, UDP port budgets, DNS query quotas, DNS and NTP reflection, HTTP GET processing cost and POST concurrency. Reset returns to baseline.

Each step is a steady-state illustration with scripted detection, assumed filtering and proportional capacity sharing. Packet icons show trends. See Model & limitations for parameters. The legacy dashboard retains its separate sample API.

Run `node --test tests/lessons.test.js` and `python3 -m unittest discover -s tests -v`.

Inspired by [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) and the [published chapter listing of 华为Anti-DDoS技术漫谈](https://www.sanmin.com.tw/product/index/006902208). Original teaching models, no vendor benchmarks. Further reading and section mappings are in the Chinese guide.
