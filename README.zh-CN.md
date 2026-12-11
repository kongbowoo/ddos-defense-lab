# DDoS Defense Lab

[English](README.md)

在浏览器中回放 DDoS 事件，观察流量如何影响业务，再切换防护策略做同负载对照。所有流量均为合成数据，无需指定目标，不发送攻击报文。

![交互课堂截图](docs/explorer.png)

## 运行

在仓库根目录执行 `python3 backend/server.py` 或 `docker compose up -d --build`，访问 [交互课堂](http://localhost:8080/) 和 [原流量仪表盘](http://localhost:8080/dashboard.html)。仅使用课堂时也可直接打开 frontend/index.html。服务默认监听所有接口，部署参考[部署指南](deploy/README.md)。

## 第一次实验

首页从 SYN Flood 峰值开始，点击 ↺ 可回到基线。用单步或事件行跳转到峰值，再播放到第 5 步，切换自动防护，保持峰值不变。切换到交互时序，查看代理在哪里校验连接。拖动滑块后松开以重新计算。

默认峰值 7,000 SYN/s，假设未完成握手平均驻留 4 秒，另有 100 个正常半连接，队列容量 4,096。防护前需求为 28,100，约为容量的 686%。若代理挡住 97% 的异常请求，剩余需求为 210 × 4 + 100 = 940。这里的 97% 是假设。能完成握手的恶意客户端还需额外控制。

| 场景 | 观察资源 | 防御机制 | 对应书节 |
|---|---|---|---|
| SYN Flood | 半连接队列 | SYN Cookie 代理 | 4.3 |
| ACK Flood | 状态查找 | 会话匹配 | 4.4.2 |
| UDP Flood | 入口带宽 | 上游端口过滤与限速 | 5.3 |
| DNS Request Flood | 权威解析预算 | 按域限速 | 2.3 |
| DNS Reflection | 回包带宽 | 查询应答关联 | 2.4.3 |
| HTTP GET Flood | 查询 CPU | 接口成本限流 | 3.3 |
| HTTP POST Flood | 数据库连接池 | 并发准入 | 3.4 |
| NTP Reflection | 入口带宽 | 授时源控制 | 5.1.2 |

## 如何理解数值

六步分别代表基线、上升、峰值、检测、处置、验证。每步单独估算稳态需求。检测由教学脚本触发，过滤比例按场景预设，满足率按容量与需求之比估算，最高 100%。动画包数仅表示趋势。忽略误伤、排队历史和清洗设备开销。右侧模型说明列出各场景参数。旧仪表盘仍使用独立的通用容量模型和 /api/sample。

运行 `node --test tests/lessons.test.js` 和 `python3 -m unittest discover -s tests -v` 验证模型。前端无需构建。

交互布局参考 [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/)。选题依据[《华为Anti-DDoS技术漫谈》公开目录](https://www.sanmin.com.tw/product/index/006902208)，正文与仿真独立编写，未逐页核对全书，不代表厂商实现或性能。技术延伸见 [RFC 4987](https://www.rfc-editor.org/rfc/rfc4987.html)、[华为 SYN Flood](https://info.support.huawei.com/info-finder/encyclopedia/zh/detail?action=queryEntityDetail&keyword=SYN+Flood) 和 [Cloudflare HTTP Flood](https://www.cloudflare.com/learning/ddos/http-flood-ddos-attack/)。
