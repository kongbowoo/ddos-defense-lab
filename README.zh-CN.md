# DDoS Defense Lab

[English](README.md)

在浏览器中回放 DDoS 事件，观察流量如何影响业务，再切换防护策略做同负载对照。所有流量均为合成数据，无需指定目标，不发送攻击报文。

![交互课堂截图](docs/explorer.png)

## 运行

在仓库根目录执行 `python3 backend/server.py` 或 `docker compose up -d --build`，访问 [交互课堂](http://localhost:8080/) 和 [流量报表](http://localhost:8080/dashboard.html)。仅使用课堂时也可直接打开 frontend/index.html。服务默认监听所有接口，部署参考[部署指南](deploy/README.md)。

## 第一次实验

首页从 SYN Flood 峰值开始，点击 ↺ 可回到基线。用单步或事件行跳转到峰值，再播放到第 5 步，切换自动防护，保持峰值不变。切换到交互时序，对比基本源认证、首包丢弃与 SYN Cookie 代理。拖动滑块后松开以重新计算。

默认峰值 7,000 SYN/s，假设未完成握手平均驻留 4 秒，另有 100 个正常半连接，队列容量 4,096。防护前需求为 28,100，约为容量的 686%。若代理挡住 97% 的异常请求，剩余需求为 210 × 4 + 100 = 940。这里的 97% 是假设。能完成握手的恶意客户端还需额外控制。

## 功能范围

- 攻防课堂含 15 个场景，覆盖 ARP、DHCP、TCP、UDP、DNS、NTP、HTTP、HTTPS、QUIC 与 GTP-U。可对比拦截与放行路径。
- [部署架构](https://kongbowoo.github.io/ddos-defense-lab/architecture.html)包含串联防护、旁路清洗、高防代理、边缘防护、分布式清洗和近源防护。
- 流量报表使用 8 个独立资源模型，可切换策略、查看窗口统计并导出 CSV。

## 如何理解数值

课堂六步分别代表基线、上升、峰值、检测、处置和验证。各阶段独立估算稳态需求，检测由教学脚本触发，过滤比例按场景预设。业务满足率按容量与需求之比估算，最高 100%。动画包数只表示趋势。课堂不计算误伤、排队历史和设备开销。报表可单独设定误杀率和清洗容量。

## 构建与验证

在仓库根目录使用 Python 3.10+ 和 Node.js 20+。

```sh
python3 build_pages.py
node --test tests/lessons.test.js
node tests/protocols.cjs
python3 -m unittest discover -s tests -v
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser_smoke.py
```

将全新构建的 `dist/` 内容发布到 Pages 分支。静态版本在浏览器内采样。本地服务启动后，可用 `LAB_URL=http://localhost:8080/ python3 tests/browser_smoke.py` 验证 API 版本。已有 Chromium 时，可通过 `CHROMIUM` 指定可执行文件路径。
