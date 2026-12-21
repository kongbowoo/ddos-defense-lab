// Each string pair is Chinese | English. Numbers are illustrative assumptions.
const lessons = [
{
 name:'SYN Flood', layer:4, ref:'4.3', packet:'TCP SYN · :443', normal:'SYN → SYN/ACK → ACK',
 target:'半连接队列|SYN backlog', method:'SYN Cookie 代理|SYN cookie proxy',
 cause:'服务器回复 SYN/ACK 后等待最后的 ACK。大量未完成的握手占住队列，让新用户无法建连。|After SYN/ACK, the server waits for ACK. Incomplete handshakes crowd out new connections.',
 check:'SYN 增多，握手完成率下降|More SYNs, fewer completed handshakes',
 action:'代理把校验值放进 SYN/ACK 的序列号。收到有效 ACK 后才向源站建连，未回应的请求不占源站队列。|The proxy encodes a cookie in SYN/ACK and opens an origin connection only after a valid ACK.',
 limit:'通过校验只能证明能收到回包。真实僵尸主机仍可完成握手。|Reachability does not prove intent. Bots can complete the handshake.',
 unit:'SYN/s', scale:100, capacity:4096, cost:4, base:100, pass:.03,
 formula:'未完成 SYN/s × 平均等待 4 秒，另加 100 个正常半连接。|Pending SYN/s × 4 seconds of waiting plus 100 legitimate half-open connections.'
},
{
 name:'TCP Connection Flood', layer:4, packet:'TCP ACK', normal:'SYN → SYN/ACK → ACK',
 target:'已建立连接容量|Established connection capacity', method:'并发配额与空闲回收|Quotas and idle expiry',
 cause:'会话完成三次握手后，仍会占用套接字、文件描述符和连接跟踪条目。并发需求过高时，合法连接可能被拒绝。|Established connections can exhaust sockets and tracking state.',
 check:'握手仍能完成，但已建立连接数、空闲连接占比或套接字占用异常上升|Established or idle sessions surge',
 action:'在接入层限制新建速率和并发数，为正常业务预留连接预算，并按服务回收空闲会话。同步监测代理与源站的占用。|Limit arrivals and concurrency. Reserve capacity and expire idle sessions by service.',
 limit:'SYN Cookie 保护半连接队列。已通过握手的连接仍需单独治理。共享 NAT 可能集中大量正常连接，长连接业务需要独立超时策略。|SYN cookies protect the half-open queue. Completed sessions require separate limits. Shared NAT can aggregate legitimate clients, and long-lived services need separate timeout policies.',
 unit:'conn/s', scale:10, capacity:12000, cost:30, base:1500, pass:.20,
 formula:'并发需求约为准入新建速率 × 平均驻留时间。演示使用 30 秒和 1,500 条正常连接，80% 过滤率为示例参数，空闲回收未单独建模。|Concurrent demand is approximated by admitted connections per second × mean residence time. The model assumes 30 seconds, 1,500 baseline connections and 80% filtering. Idle eviction is not modeled separately.'
},
{
 name:'ACK Flood', layer:4, ref:'4.4.2', packet:'TCP ACK · :443', normal:'TCP ACK',
 target:'状态查找|State lookups', method:'会话状态校验|State validation',
 cause:'大量 ACK 找不到对应连接，反复查表与异常处理占用 CPU。|Unmatched ACKs consume CPU on lookups and exception handling.',
 check:'无会话 ACK 比例升高|Rising unmatched ACK share',
 action:'双向状态可见时，按五元组查找连接，再结合方向、状态、序列号和确认号窗口判断。对异常流量限速。|With two-way visibility, check flow state, direction, sequence and ACK validity. Police anomalies.',
 limit:'非对称路由可能让设备看不到握手，需要同步状态或退回限速。|Asymmetric paths can hide handshakes. Synchronize state or fall back to rate limits.',
 unit:'pps',scale:5000,capacity:200000,cost:1,base:30000,pass:.06,
 formula:'每包查表一次，正常流量每秒查表 30,000 次。|One lookup per packet plus 30,000 legitimate lookups/s.'
},
{
 name:'UDP Flood',layer:4,ref:'5.3',packet:'UDP · 800 B',normal:'UDP · service',
 target:'入口带宽|Ingress link',method:'端口策略与限速|Port filtering',
 cause:'UDP 没有建连步骤。大量数据报占满接入链路，正常业务也会丢包。|UDP has no handshake. Datagrams fill the access link and displace legitimate packets.',
 check:'非业务端口流量突增|Unexpected destination ports surge',
 action:'在瓶颈上游按业务端口过滤，对允许的服务单独设置速率预算。|Filter unused ports upstream and assign a rate budget to each allowed service.',
 limit:'同端口可能承载 QUIC 等业务。统一限速会影响正常突发。|QUIC can share a busy port. A single cap can harm legitimate bursts.',
 unit:'pps',scale:4000,capacity:1000,cost:.0064,base:150,pass:.12,
 formula:'每包 800 字节，按 8 倍换算为比特，加正常 150 Mbit/s，忽略链路开销。|800 bytes per packet × 8 bits/byte plus 150 Mbit/s, excluding link overhead.'
},
{
 name:'DNS Request Flood',layer:7,ref:'2.3',packet:'DNS Q · A',normal:'A www.example',
 target:'解析预算|DNS processing',method:'分域限速|Zone quotas',
 cause:'集中查询挤占权威服务器的处理时间，同一服务上的其他域也可能超时。|Concentrated queries consume authoritative DNS capacity and delay unrelated zones.',
 check:'单域 QPS 偏离基线|Zone QPS above baseline',
 action:'分别统计各域名的查询速率，在上游限制异常域的超额查询，给其他域保留预算。|Meter each zone upstream and cap excess queries to preserve capacity for others.',
 limit:'热点事件也会引起突增。大递归解析器代表许多用户，单按源 IP 限制容易误伤。|Flash crowds also spike. One resolver IP can represent many users.',
 unit:'QPS',scale:1000,capacity:40000,cost:1,base:8000,pass:.15,
 formula:'每次查询计一个处理单位，正常负载为 8,000 QPS。|One unit per query plus 8,000 ordinary queries/s.'
},
{
 name:'DNS Reflection',layer:4,ref:'2.4.3',packet:'UDP :53 · QR=1',normal:'DNS · matched reply',
 target:'回包带宽|Reply bandwidth',method:'响应关联|Reply matching',reflect:true,
 cause:'反射器把较大的 DNS 应答送到被冒用地址的主机。受害者没有发出这些查询，入口却被占满。|Resolvers send large replies to a spoofed address. Unsolicited responses fill the victim’s link.',
 check:'应答激增且缺少对应查询|Replies without matching queries',
 action:'QR=1 仅表示应答。关联查询与应答的地址、端口、事务 ID 和问题区，限制无法匹配的应答。|Match addresses, ports, transaction IDs and questions upstream. Limit unmatched replies.',
 limit:'需要双向可见。链路已经拥塞时，本地丢包无法恢复上游带宽。|Both directions must be visible. Local drops cannot recover upstream capacity.',
 unit:'pps',scale:2000,capacity:1000,cost:.0112,base:120,pass:.04,
 formula:'每份应答 1,400 字节，另加正常 120 Mbit/s。输入已是反射后的速率。|1,400 bytes per reply plus 120 Mbit/s. Input is measured after reflection.'
},
{
 name:'HTTP GET Flood',layer:7,ref:'3.3',packet:'GET /search',normal:'GET /home',
 target:'查询 CPU|Search CPU',method:'接口成本限流|Route budgets',
 cause:'动态搜索请求会触发数据库查询。即使带宽充足，工作线程也可能排满。|Dynamic searches trigger database work. Workers can saturate even with spare bandwidth.',
 check:'搜索频率、后端延迟上升|Search rate and latency increase',
 action:'在 TLS 终止后按路由和会话累计开销。对超额请求返回 429，把查询预算留给其他用户。|After TLS termination, meter route and session costs. Return 429 for excess work.',
 limit:'共享会话或促销高峰可能被误判。缓存只能复用语义相同且允许共享的结果。|Shared sessions can be misclassified. Cache only equivalent, shareable responses.',
 unit:'RPS',scale:100,capacity:8000,cost:3,base:1600,pass:.18,
 formula:'每次搜索消耗 3 ms CPU，正常业务 1,600 ms/s，8 核预算 8,000 ms/s。|3 CPU ms/search plus 1,600 ms/s of ordinary work on eight cores.'
},
{
 name:'HTTP POST Flood',layer:7,ref:'3.4',packet:'POST /orders',normal:'POST /checkout',
 target:'数据库连接池|DB pool',method:'并发准入|Concurrency cap',
 cause:'提交请求触发写事务。连接在事务结束前一直占用，后续用户只能排队。|Writes hold database connections until commit. New transactions queue behind them.',
 check:'写入并发与排队时间上升|Write concurrency and wait rise',
 action:'网关在读取和执行业务前校验身份与配额，限制写入并发并为关键事务预留连接。|Validate identity and quotas before processing. Cap concurrent writes and reserve critical slots.',
 limit:'已提交的写操作不能随意重试。客户端重试需要幂等机制。|Retries of committed writes need idempotency safeguards.',
 unit:'RPS',scale:50,capacity:200,cost:.12,base:40,pass:.10,
 formula:'到达率 × 平均持有 120 ms，加正常 40 个连接，估算稳态并发需求。|Arrival rate × 120 ms average hold plus 40 legitimate connections, at steady state.'
},
{
 name:'NTP Reflection',layer:4,ref:'5.1.2',packet:'UDP :123 · reply',normal:'NTP · matched',
 target:'时间同步带宽|NTP bandwidth',method:'上游白名单|Upstream allowlist',reflect:true,
 cause:'大量非预期的时间服务应答汇聚到同一地址，挤占其他业务的网络容量。|Unsolicited time service replies converge on one address and crowd out other traffic.',
 check:'非授时源应答突增|Unexpected time sources surge',
 action:'对只使用固定授时源的网络，在上游保留受信来源和匹配请求的回包，限制其他应答。|For fixed time peers, preserve replies from known peers matching requests and cap others upstream.',
 limit:'动态时间服务器池会变化，白名单需要同步。仅靠源端口无法证明来源。|Dynamic pools change. A source port alone cannot authenticate a peer.',
 unit:'pps',scale:3000,capacity:1000,cost:.008,base:100,pass:.05,
 formula:'按受害侧每包 1,000 字节和正常 100 Mbit/s 计算，包长仅为示例。|Assume 1,000 bytes per received packet plus 100 Mbit/s. Sizes are illustrative.'
},
{
  "name": "ARP Flood",
  "layer": 2,
  "packet": "ARP · Broadcast",
  "normal": "ARP Request → Reply",
  "target": "接入交换机控制面|Switch control plane",
  "method": "端口限速与绑定校验|Port policing and binding checks",
  "cause": "大量 ARP 广播占用接入链路及交换机的报文处理预算。|Excessive ARP broadcasts consume access bandwidth and switch processing capacity.",
  "check": "按 VLAN 和入口端口观察 ARP 速率与 CPU。|Track ARP rates per VLAN and ingress port along with CPU load.",
  "action": "对不可信端口限速。需要防止地址伪造时，再按可信绑定启用动态 ARP 检查。|Police untrusted ports. Use Dynamic ARP Inspection with trusted bindings when spoofing is a concern.",
  "limit": "静态地址需要对应的可信记录。通过绑定检查的高频流量仍需限速。|Static addresses need trusted entries. Valid high-rate traffic still needs policing.",
  "unit": "pps",
  "scale": 150,
  "capacity": 6000,
  "cost": 1,
  "base": 650,
  "pass": 0.12,
  "formula": "以每秒可处理的 ARP 报文数估算需求，正常流量为 650 pps。|Estimate demand in ARP packets per second with a baseline of 650 pps.",
  "edge": "接入交换机|Access switch",
  "origin": "VLAN / 网关|VLAN / gateway"
},
{
  "name": "DHCP Flood", "layer":7, "packet":"DHCPDISCOVER", "normal":"DHCP · DORA",
 "target":"报文处理能力|Packet processing", "method":"入口请求限速|Port policing",
 "cause":"大量请求消耗 DHCP 服务的报文处理预算，即使没有成功分配地址也可能过载。|Packet processing can saturate before any new leases are granted.",
 "check":"每端口报文速率与服务延迟|Per-port packet rate and latency",
 "action":"接入交换机按端口限制超额请求。服务器应答仅允许来自可信上行口。|Police requests per access port and accept server replies only from trusted uplinks.",
 "limit":"演示同一广播域内首次分配。尚未获得地址的客户端以 0.0.0.0 为源，交换机透明转发。|Initial allocation within a LAN. The client starts with source 0.0.0.0. Switch hops are omitted.",
 "unit":"pps","scale":150,"capacity":6000,"cost":1,"base":450,"pass":0.1,
 "formula":"每秒请求数加 450 pps 正常负载，不等于租约数。|Requests per second plus 450 pps baseline. No lease count is inferred.",
 "edge":"接入交换机|Access switch","origin":"DHCP 服务器|DHCP server"
},
{
 "name":"DHCP Starvation",
  "layer": 7,
  "packet": "DHCPREQUEST",
  "normal": "DISCOVER → OFFER → REQUEST → ACK",
  "target": "租约池|Lease pool",
  "method": "接入限速与 DHCP Snooping|Access policing and DHCP Snooping",
  "cause": "大量已分配且未到期的租约占满地址池，新客户端无法获得地址。|Request floods can overload DHCP and excessive successful leases can exhaust the pool.",
  "check": "观察每端口请求速率、分配速率和地址池利用率。|Monitor per-port requests, allocations and pool utilization.",
  "action": "在交换机不可信端口限制 DHCP 请求，并用 Snooping 的信任边界阻断未授权服务器应答。|Police requests on untrusted ports and use DHCP Snooping trust boundaries to block unauthorized server replies.",
  "limit": "Snooping 的信任边界本身不能阻止租约耗尽。共享端口需按业务确定配额。|Snooping trust alone cannot prevent lease exhaustion. Size quotas for shared ports.",
  "unit": "lease/s",
  "scale": 1,
  "capacity": 1024,
  "cost": 30,
  "base": 150,
  "pass": 0.1,
  "formula": "按有效租约需求速率 × 30 秒示例租期加 150 条基线估算需求。实际占用不超过 1024，已有租约不会立即释放。|Estimate occupancy from lease demand per second times an illustrative 30-second residence, plus 150 baseline leases.",
  "edge": "接入交换机|Access switch",
  "origin": "DHCP 服务器|DHCP server"
},
{
  "name": "HTTPS Flood",
  "layer": 7,
  "packet": "HTTPS · Request",
  "normal": "TLS → HTTPS",
  "target": "后端请求预算|Backend request budget",
  "method": "按身份和路由限流|Identity and route quotas",
  "cause": "握手完成后的加密请求仍可能消耗应用线程、缓存或数据库资源。|Encrypted requests after handshakes can still consume application and database resources.",
  "check": "在获准的 TLS 终止点观察路由速率、代价及后端延迟。|Track route rates, request costs and backend latency at an authorized TLS endpoint.",
  "action": "按身份和路由分配请求预算，重负载端点单独限流。TLS 握手资源使用独立预算。|Apply identity and route budgets, with separate limits for costly routes and TLS handshakes.",
  "limit": "仅观察密文的设备无法按 HTTP 路由执行策略。|An observer that sees only ciphertext cannot enforce HTTP route policies.",
  "unit": "req/s",
  "scale": 60,
  "capacity": 2000,
  "cost": 1,
  "base": 350,
  "pass": 0.15,
  "formula": "用每秒可处理的等价请求数估算负载，正常需求为 350 req/s。|Use equivalent request throughput with a 350 req/s baseline."
},
{
  "name": "QUIC Flood",
  "layer": 4,
  "packet": "QUIC · Initial",
  "normal": "Initial → Handshake",
  "target": "握手处理预算|Handshake budget",
  "method": "地址验证与握手限速|Address validation and handshake policing",
  "cause": "QUIC 初始握手流量增多时，边缘节点可能消耗更多 CPU 和连接状态。|A surge of QUIC Initial traffic can consume edge CPU and connection state.",
  "check": "观察 Initial 速率、握手完成率和握手资源占用。|Track Initial rates, handshake completion and handshake resource use.",
  "action": "在 QUIC 终止点按需使用 Retry 验证地址可达性，并对新握手和待完成状态分别设上限。|At the QUIC endpoint, use Retry as needed for address validation and cap new handshakes and pending state.",
  "limit": "地址验证后仍需限速。地址验证前，服务端向该地址发送的字节数不得超过从该地址接收字节数的三倍。|Keep rate limits after validation. RFC 9000 limits bytes sent to unvalidated addresses to three times bytes received.",
  "unit": "Initial/s",
  "scale": 50,
  "capacity": 1500,
  "cost": 1,
  "base": 200,
  "pass": 0.16,
  "formula": "以每秒 Initial 处理预算估算需求，正常流量为 200 Initial/s。|Estimate demand against Initial processing capacity with a baseline of 200 Initial/s."
},
{
  "name": "GTP Flood (GTP-U)",
  "layer": 4,
  "layerNote": "按 UDP 承载分组，非传输协议|User-plane tunnel over UDP",
  "packet": "G-PDU · UDP 2152",
  "normal": "Authorized GTP-U tunnel",
  "edge": "用户面防护网关|User-plane security gateway",
  "origin": "用户面功能 UPF|UPF",
  "target": "隧道处理预算|Tunnel processing budget",
  "method": "对端与隧道校验|Peer and tunnel validation",
  "cause": "异常 GTP-U 流量占用隧道网关的收包、解析和状态查找预算，正常用户面的吞吐随之下降。|Excess GTP-U consumes ingress, parsing and lookup capacity, reducing legitimate user-plane throughput.",
  "check": "观察每对端的 GTP-U 速率、未知隧道比例和网关丢包。|Track GTP-U rates per peer, unknown tunnel ratios and gateway drops.",
  "action": "在用户面边界只允许受信对端，将接收端地址与 TEID 关联到有效会话，再按对端或隧道限速。|Check trusted peers and receiver IP + TEID bindings. Police by peer or tunnel.",
  "limit": "切换和重选路径时及时更新隧道状态。只有报文可见、缺少可信会话状态时，可先按对端限速并监测异常。|Keep tunnel state current during mobility and path changes. Without trusted session state, start with peer policing and monitor anomalies.",
  "unit": "pps",
  "scale": 3000,
  "capacity": 100000,
  "cost": 1,
  "base": 15000,
  "pass": 0.15,
  "formula": "外层 IP / UDP / GTP-U（TEID）/ 内层用户报文。用准入后的 GTP-U 包速率加上 15,000 pps 正常基线估算需求。示例过滤率用于教学。|Estimate demand from admitted GTP-U packet rate plus a 15,000 pps baseline. The filtering ratio is illustrative."
}
];

// Six independent steady-state snapshots, not a packet-level time series.
function sampleLesson(lesson, step, intensity, enabled) {
 const rate = Math.round([0,.35,1,1,1,1][step]*lesson.scale*intensity);
 const filtering = enabled && step >= 4;
 const passed = filtering ? Math.round(rate * lesson.pass) : rate;
 const demand = lesson.base + passed * lesson.cost;
 return {rate, passed, blocked:rate-passed, filtering,
   load:Math.round(100*demand/lesson.capacity),
   served:Math.min(100,Math.round(100*lesson.capacity/demand))};
}
if(typeof module !== 'undefined') module.exports={lessons,sampleLesson};
