# DDoS Defense Lab

[English](README.md)

一个中英双语的 DDoS 交互式学习实验室，用于探索 **15 类模拟攻击场景**、协议行为、防护决策、部署拓扑，以及面向资源消耗的流量报表。

> **安全范围说明：** 本项目使用合成数据和确定性的教学模型，不生成或发送真实攻击流量，不针对外部系统，也不代表生产环境中的实际防护性能。

## 在线体验

- [攻防交互课堂](https://kongbowoo.github.io/ddos-defense-lab/)
- [部署架构可视化](https://kongbowoo.github.io/ddos-defense-lab/architecture.html)
- [流量与资源报表](https://kongbowoo.github.io/ddos-defense-lab/dashboard.html)

## 核心功能

- **15 类攻击场景：** 覆盖 ARP、DHCP、TCP、UDP、DNS、NTP、HTTP、HTTPS、QUIC 和 GTP-U 等示例。
- **协议与报文视图：** 查看示意网络路径、报文字段、协议阶段以及请求/响应方向。
- **交互时序回放：** 按基线、流量增长、峰值、检测、防护和验证阶段推进。
- **防护效果对比：** 在保持场景负载不变的情况下，对比假设过滤策略和转发行为。
- **部署拓扑：** 展示串联防护、流量引流、高防代理、边缘防护、分布式清洗和近源过滤。
- **流量报表：** 使用 8 个独立资源模型，查看时间窗口统计、防护参数并导出 CSV。
- **双语与响应式界面：** 支持中英文切换，适配桌面和移动端。
- **本地与容器运行：** 可直接构建静态课堂，也可通过 Docker Compose 启动 API 服务。

## 关键功能界面截图

截图由仓库中的 Playwright 工作流从构建后的实际应用自动采集，分别维护桌面端和移动端界面。

### 攻防交互课堂

| 桌面端 | 移动端 |
|---|---|
| ![攻防课堂桌面端](docs/screenshots/classroom-desktop.png) | ![攻防课堂移动端](docs/screenshots/classroom-mobile.png) |

### 部署架构可视化

| 桌面端 | 移动端 |
|---|---|
| ![部署架构桌面端](docs/screenshots/architecture-desktop.png) | ![部署架构移动端](docs/screenshots/architecture-mobile.png) |

### 流量与资源报表

| 桌面端 | 移动端 |
|---|---|
| ![流量报表桌面端](docs/screenshots/report-desktop.png) | ![流量报表移动端](docs/screenshots/report-mobile.png) |

## 本地运行

API 服务需要 Python 3.10+；容器方式需要 Docker Engine 和 Compose v2。

```bash
# 启动 API 服务
python3 backend/server.py
# 或使用 Docker Compose
docker compose up -d --build
```

访问 [http://localhost:8080/](http://localhost:8080/) 使用攻防课堂，访问 [http://localhost:8080/dashboard.html](http://localhost:8080/dashboard.html) 查看流量报表。

如果只使用静态课堂，也可以不启动 API：

```bash
python3 build_pages.py
```

静态站点输出到 `dist/`，采样逻辑在浏览器本地运行。

## 第一次实验

1. 打开攻防课堂，选择 **SYN Flood**。
2. 回放时序至流量峰值，观察网络视图和交互时序。
3. 开启示意防护策略，在相同峰值负载下比较防护前后变化。
4. 进入部署架构页面，探索流量引流与清洗流量回注。
5. 打开流量报表，切换资源模型和防护参数，并导出当前模拟数据 CSV。

## 模型假设与局限

攻防课堂采用确定性的稳态教学模型。检测阶段由脚本触发，过滤比例和容量分配均为假设，并非产品实测结果。报文动画用于表达方向和相对趋势，不代表逐包级流量。报表使用 8 个相互独立的资源模型和可配置假设。

当前模型未完整模拟队列历史、重传、误杀成本、设备开销、分布式协同及所有协议实现差异。协议图示属于解释性抽象，不能替代规范文本。实际工程决策应结合最新 RFC、厂商文档和受控实验验证。

## 构建与测试

在仓库根目录使用 Python 3.10+ 和 Node.js 20+：

```bash
python3 build_pages.py
node --test tests/lessons.test.js
node tests/protocols.cjs
python3 -m unittest discover -s tests -v
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser_smoke.py
```

API 集成冒烟测试需要先启动服务，再执行：

```bash
LAB_URL=http://localhost:8080/ python3 tests/browser_smoke.py
```

如需使用已有 Chromium，可通过 `CHROMIUM` 指定可执行文件路径。

## 部署

- [部署指南](deploy/README.md)
- [Dockerfile](Dockerfile)
- [Docker Compose](compose.yaml)

服务默认监听所有网络接口。非本地部署前，请限制网络暴露，并配置 HTTPS、身份认证及适当的访问控制。详细说明请参考部署指南。

## 项目仓库

[GitHub 源码与问题反馈](https://github.com/kongbowoo/ddos-defense-lab)
