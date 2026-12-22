const scrubberLabel='清洗设备|Scrubber'
// Distinguish people and compromised endpoints even without color.
function clientUser(color) {
 return `<g stroke="${color}" stroke-width="2.3" stroke-linejoin="round" fill="var(--panel)">
  <path d="M-33 20V4Q-32-6-15-10H-4Q12-6 13 7V21Z"/>
  <path d="M-32 18V4Q-30-5-16-9L-10 0-4-9Q11-5 12 6V18Z" fill="${color}" fill-opacity=".16" stroke="none"/>
  <path d="M-16-15V-8L-10-1-4-8V-15"/>
  <path d="M-24-28Q-24-43-10-43T4-28V-23Q2-10-10-10T-24-23Z"/>
  <path d="M-24-24Q-29-44-11-45Q6-46 4-25Q-3-27-6-34Q-12-26-24-24Z" fill="${color}"/>
  <path d="M-14-19Q-10-16-6-19M-24 6V15H-13" fill="none" stroke-linecap="round"/>
  <path d="M-10 0H37L32 24H-6Z"/>
  <path d="M-7 3H34L30 21H-4Z" fill="${color}" fill-opacity=".13" stroke="none"/>
  <path d="M-16 24H38L34 29H-12Z"/>
  <path d="M8 11L12 15 20 7" fill="none" stroke-width="3"/>
 </g>`
}

function botnet(color) {
 return `<g stroke="${color}" stroke-width="2.3" stroke-linejoin="round" fill="var(--panel)">
  <path d="M0-5V8M-31 11V3H31V11" fill="none"/>
  <path d="M-23-12L-15-35Q-11-46 0-46T15-35L23-12 13-6H-13Z"/>
  <path d="M-22-13L-14-35Q0-54 14-35L22-13 12-7H-12Z" stroke="none" fill="${color}" fill-opacity=".23"/>
  <path d="M-14-24L0-35 14-24 10-11 0-5-10-11Z" fill="${color}"/>
  <path d="M-9-23L-3-20M9-23L3-20" stroke="var(--panel)" stroke-width="3"/>
  ${[-30,0,30].map(x=>`<g transform="translate(${x} 11)">
    <path d="M-12 0H12V16H-12ZM0 16V21M-7 21H7"/>
    <path d="M-4 4L4 12M4 4L-4 12"/>
  </g>`).join('')}
 </g>`
}

// Equipment icons share the same isometric axes and outline weight.
function rack(color) {
 return `<g stroke="${color}" stroke-width="1.6" stroke-linejoin="round">
 <path d="M-33-27 3-44 36-28 0-11Z" fill="var(--panel)"/>
 <path d="M-33-27 0-11V36L-33 20Z" fill="var(--panel)"/>
 <path d="M0-11 36-28V19L0 36Z" fill="var(--panel)"/>
 <path d="M0-11 36-28V19L0 36Z" fill="${color}" fill-opacity=".12"/>
 <path d="m-19-27 22-10 18 9-21 10Z" fill="${color}" fill-opacity=".14"/>
 ${[0,14,28].map(y=>`<g transform="translate(0 ${y})">
 <path d="m-29-20 25 12v8l-25-12Z" fill="${color}" fill-opacity=".09"/>
 <path d="m-25-15 12 6" stroke-width="1.2"/>
 <ellipse cx="-8" cy="-6" rx="1.25" ry="1.55" fill="${color}" stroke="none"/>
 <path d="m9-10 18-9m-18 13 18-9" stroke-opacity=".55" stroke-width="1"/>
 </g>`).join('')}</g>`;
}
function monitor(color) {
 return `<g stroke="${color}" stroke-width="1.6" stroke-linejoin="round">
 <path d="M-37 10-5-5 39 16 8 32-37 11V15L8 36 39 20V16" fill="var(--panel)"/>
 <path d="m8 32 31-16v4L8 36Z" fill="${color}" fill-opacity=".14"/>
 <path d="M-37 10V-33l6-3L8-17V30Z" fill="var(--panel)"/>
 <path d="M-37 10V-33L3-14v43Z" fill="${color}" fill-opacity=".11"/>
 <path d="M-32 8v-34l30 15v34Z" fill="var(--panel)"/>
 <path d="m-28 1 7 3 4-9 5 15 6 2" fill="none" stroke-width="1.35"/>
 <path d="m10 13 12-6 11 5-12 6Z" fill="${color}" fill-opacity=".13"/>
 <path d="m7 23 7-4 6 3-7 4Z" fill="${color}" fill-opacity=".13"/>
 </g>`;
}
function appliance(color, filtering) {
 return `<g stroke="${color}" stroke-width="1.7" stroke-linejoin="round">
 <path d="m-43-4 43-21 43 21L0 17Z" fill="var(--panel)"/>
 <path d="M-43-4 0 17v20l-43-21Z" fill="var(--panel)"/>
 <path d="M0 17 43-4v20L0 37Z" fill="var(--panel)"/>
 <path d="M0 17 43-4v20L0 37Z" fill="${color}" fill-opacity=".13"/>
 <path d="m-37 5 9 4v6l-9-4Zm14 7 9 4v6l-9-4Z" fill="${color}" fill-opacity=".15"/>
 <path d="m11 22 22-11m-22 15 22-11" fill="none" stroke-opacity=".55"/>
 <path d="M-23-44 0-53 23-44v14Q23-14 0-2q-23-12-23-28Z" fill="var(--panel)" stroke-width="2"/>
 <path d="M0-49 19-42v12Q19-17 0-6Z" fill="${color}" fill-opacity=".12" stroke="none"/>
 <path d="${filtering?'M-10-29l7 7 13-16':'M-11-29h5l3-8 5 14 4-6h5'}" fill="none" stroke-width="2.6" stroke-linecap="round"/>
 </g>`;
}
function topology(l,m,t,playing,speed) {
 const blue='var(--blue)', red='var(--red)', green='var(--green)';
 const shield=m.filtering?green:blue;
 function node(x,y,graphic,label,tag,color) {
   return `<g transform="translate(${x} ${y})">
   <path d="m-47 23 48-24 55 27L8 50Z" fill="${color}" opacity=".10"/>
   <path d="m-48 17 48-24 48 24L0 41Z" fill="var(--panel)" stroke="${color}" stroke-opacity=".26"/>
   ${graphic}
   <text y="69" font-weight="bold" font-size="16">${label}</text>
   <text y="86" fill="var(--sub)" font-size="12">${tag}</text></g>`;
 }
 function wire(path,color,n) {
   return `<path d="${path}" fill="none" stroke="var(--panel)" stroke-width="10" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${color}" stroke-opacity=".48" stroke-width="1.8" stroke-dasharray="5 5" stroke-linejoin="round"/>
   ${Array.from({length:n},(_,i)=>`<g style="offset-path:path('${path}');offset-distance:${(i+.45)*100/n}%;animation:travel ${2.6/speed}s linear ${-2.6*(i+.45)/n/speed}s infinite ${playing?'running':'paused'}">
   <rect x="-9" y="-6" width="18" height="12" fill="${color}" stroke="white"/>
   <path d="M-6-4 0 1 6-4" stroke="white" fill="none"/></g>`).join('')}`;
 }
 const gateway=appliance(shield,m.filtering);
 const dhcp=l.name.startsWith('DHCP'),arp=l.name==='ARP Flood',gtp=l.name.startsWith('GTP')
 const client=gtp?t('接入节点|gNB'):t('正常用户|User')
 if(l.reflect&&!m.rate){
  return '<style>@keyframes travel{to{offset-distance:100%}}</style>'+
   wire('M634 139H424',blue,2)+wire('M336 139H127',blue,2)+
   wire('M127 173H336',green,2)+wire('M424 173H634',green,2)+
   node(84,144,rack(blue),t('服务端|Server'),l.name.startsWith('DNS')?'DNS':'NTP',blue)+
   node(380,144,gateway,t(scrubberLabel),t('应答关联|Match'),shield)+
   node(676,144,rack(blue),t('受保护端|Protected host'),'203.0.113.8',blue)
 }
 if(l.reflect||arp){
  const src=arp?t('异常终端|LAN source'):t('异常请求源|Source')
  const peer=arp?t('其他主机|Peer'):t('反射服务器|Reflector')
  return '<style>@keyframes travel{from{offset-distance:0%}to{offset-distance:100%}}</style>'+
   wire('M116 78H325L423 153',blue,3)+
   (m.rate?wire(arp?'M100 205L176 165H425':'M117 240H216',red,3):'')+
   (m.rate&&!arp?wire('M306 240H360L425 184',red,4):'')+
   wire('M510 155H636',green,2)+
   (m.passed?wire('M510 178H636',red,2):'')+
   (arp?wire('M427 180L299 242',green,2):'')+
   node(74,57,arp?clientUser(blue):rack(blue),arp?client:t('正常服务端|Server'),arp?'VLAN 10':l.name.startsWith('DNS')?'DNS':'NTP',blue)+
   node(74,238,botnet(red),src,arp?'VLAN 10':t('异常请求|Request'),red)+
   node(260,242,arp?monitor(blue):rack(red),peer,arp?'VLAN 10':t('反射应答|Reply'),arp?blue:red)+
   node(468,148,gateway,t(l.edge||scrubberLabel),arp?'VLAN 10':t('应答关联|Match'),shield)+
   node(682,148,rack(blue),arp?t('网关|Gateway'):t('受保护端|Protected host'),arp?'VLAN 10':'203.0.113.8',blue)
 }
 return `<style>@keyframes travel{to{offset-distance:100%}from{offset-distance:0%}}@media(prefers-reduced-motion:reduce){g{animation:none!important}}</style>
 ${wire('M130 81 H230 Q250 81 264 96 L325 161 Q337 173 350 173',blue,3)}
 ${m.rate?wire('M130 267 H238 Q254 267 268 253 L327 199 Q337 190 350 190',red,m.rate/l.scale>40?8:4):''}
 ${wire('M436 173 H643',green,3)}
 ${m.passed?wire('M436 192 H643',red,m.filtering?1:5):''}
 ${node(82,65,gtp?rack(blue):clientUser(blue),client,dhcp?'0.0.0.0':gtp?'GTP-U':'192.0.2.10',blue)}
 ${node(82,252,l.reflect?[-26,25,0].map((x,i)=>`<g transform="translate(${x} ${i===2?6:-16}) scale(.62)">${rack(red)}</g>`).join(''):botnet(red),l.reflect?t('反射服务器|Reflectors'):gtp?t('异常对端|Peer'):t('僵尸网络|Botnet'),dhcp?'0.0.0.0':gtp?'GTP-U':'198.51.100.0/24',red)}
 ${node(393,160,gateway,t(l.edge||scrubberLabel),m.filtering?t('清洗中|FILTERING'):t('观察中|OBSERVING'),shield)}
 ${node(676,160,rack(m.load>100?red:blue),t(l.origin||'业务服务器|Origin'),'203.0.113.8',m.load>100?red:blue)}
 <text x="534" y="151" font-size="14" font-weight="bold" fill="var(--green)">${t('业务流量|Service')}</text>
 <text x="202" y="300" font-size="13" fill="var(--red)">${m.rate?l.packet:t('待机|Idle')}</text>
 <text x="534" y="219" font-size="13" fill="var(--red)">${m.passed?m.passed.toLocaleString('en-US')+' '+l.unit:''}</text>`;
}
// Each trace is an independent example for the selected lifecycle phase.
// A self-event is a local observation, never a packet on the wire.
function protocol(l,phase,enabled){
 const name=l.name,base=phase===0||(phase===5&&enabled&&name!=='SYN Flood'),guard=!base&&enabled&&phase>=4
 const user=base?'客户端|Client':'请求端|Peer'
 const edge=scrubberLabel, target='服务器|Server'
 const flow=(actors,...rows)=>({actors,rows})
 const tcp=[[0,2,'SYN'],[2,0,'SYN/ACK'],[0,2,'ACK'],[2,2,'ESTABLISHED']]
 if(name==='SYN Flood'){
  if(guard&&phase===4)return flow(['异常源|Source','SYN 代理|SYN proxy','源站|Origin'],[0,1,'SYN'],[1,0,'SYN/ACK · Cookie'],[1,1,'未收到 ACK|No final ACK'],[1,1,'不向源站建连|No upstream SYN'])
  if(guard)return flow(['正常客户端|Client','SYN 代理|SYN proxy','源站|Origin'],
   [0,1,'SYN'],[1,0,'SYN/ACK · Cookie'],[0,1,'ACK'],[1,1,'验证通过|Cookie valid'],
   [1,2,'SYN'],[2,1,'SYN/ACK'],[1,2,'ACK'],[1,1,'双侧已建立|Both legs ready'])
  return flow([user,edge,target],...(base?tcp:[[0,2,'SYN'],[2,0,'SYN/ACK'],[2,2,'SYN-RECEIVED'],[2,2,'未收到最终 ACK|Final ACK missing'],[2,2,'重试后超时|Timeout after retries']]))
 }
 if(name==='TCP Connection Flood'){
  if(!guard)return flow([user,edge,target],...tcp,[2,2,base?'正常会话|Active session':'空闲连接累积|Idle sessions grow'])
  return flow([user,'接入代理|Proxy',target],[0,1,'SYN'],[1,0,'SYN/ACK'],[0,1,'ACK'],[1,1,'ESTABLISHED'],[1,1,'并发连接数超限|Connection limit hit'],[1,0,'FIN/ACK'],[0,1,'ACK'],[1,1,'未建立回源连接|No upstream leg'])
 }
 if(name==='ACK Flood')return flow([user,edge,target],[0,1,'TCP ACK'],[1,1,base?'状态与窗口匹配|State and window OK':'无匹配状态|No matching state'],...(guard?[[1,1,'超限丢弃|Drop excess']]:[[1,2,'TCP ACK'],[2,2,'TCP 状态检查|TCP state check']]))
 if(l.reflect){
  const dns=name==='DNS Reflection',q=dns?'DNS query':'NTP request',a=dns?'DNS reply · QR=1':'NTP reply'
  if(base)return flow(['受保护端|Protected host',edge,'服务端|Server'],[0,1,q],[1,2,q],[2,1,a],[1,1,'匹配先前请求|Request matched'],[1,0,a])
  return flow(['异常源|Source','反射端|Reflector',edge,'受保护端|Protected host'],
   [0,1,'源地址冒用|Spoofed source'],[1,2,a],[2,2,'无匹配请求|Unmatched'],...(guard?[[2,2,'超额丢弃|Excess dropped']]:[[2,3,a],[3,3,'接收负载上升|Load rises']]))
 }
 if(name==='ARP Flood')return flow([user,'接入交换机|Switch','同 VLAN 主机|VLAN peer','网关|Gateway'],
  [0,1,'ARP Request'],...(guard?[[1,1,'入口超限|Port over limit'],[1,1,'丢弃超额广播|Drop excess']]:
  [[1,2,'广播副本|Broadcast'],[1,3,'广播副本|Broadcast'],[3,1,'ARP Reply'],[1,0,'单播应答|Unicast reply']]))
 if(name.startsWith('DHCP')){
  const lease=name==='DHCP Starvation'
  const actors=['新客户端|New client','接入交换机|Switch','DHCP 服务器|DHCP server']
  if(guard)return flow(actors,[0,1,'DHCPDISCOVER'],[1,1,'入口限速|Port policing'],[1,1,'拒绝超额报文|Drop excess'],[2,2,lease?'已有租约仍有效|Leases persist':'处理负载下降|Lower packet load'])
  return flow(actors,[0,2,'DHCPDISCOVER · 0.0.0.0:68 → 255.255.255.255:67'],[2,0,'DHCPOFFER · UDP 67 → 68'],
   ...(!base&&!lease?[[2,2,'请求处理负载上升|Request load rises']]:[[0,2,'DHCPREQUEST · UDP 68 → 67'],[2,0,'DHCPACK · UDP 67 → 68'],[2,2,lease&&!base?'可用租约减少|Free leases fall':'租约生效|Lease active']]))
 }
 if(name==='QUIC Flood'){
  const initial=[0,1,'Initial · ClientHello']
  const retry=[1,0,'Retry · Token']
  const actors=[user,'QUIC 端点|QUIC endpoint','应用|Application']
  if(guard)return flow(actors,initial,retry,[1,1,'无有效重试|No valid retry'],[1,1,'未交付应用|Not delivered'])
  if(!base)return flow(actors,initial,[1,1,'待完成握手累积|Pending handshakes'])
  return flow(actors,initial,...(enabled&&phase===5?[retry,[0,1,'Initial · Token + ClientHello'],[1,1,'验证令牌与速率|Token and rate check']]:[]),
   [1,0,'Initial + Handshake'],[0,1,'Handshake · Finished'],[1,0,'1-RTT · HANDSHAKE_DONE'],
   [0,1,'1-RTT · STREAM'],[1,2,'应用数据|App data'])
 }
 if(name.startsWith('GTP'))return flow([base?'接入节点|gNB':'异常对端|Peer','用户面网关|Gateway','UPF'],[0,1,'G-PDU · UDP 2152'],[1,1,base?'对端与隧道匹配|Peer and tunnel OK':'隧道上下文未命中|Unknown tunnel'],
  ...(guard?[[1,1,'未知隧道 · 拒绝|Unknown tunnel']]:[[1,2,'GTP-U · G-PDU'],[2,2,base?'交付用户报文|Deliver payload':'无匹配隧道 · 丢弃|No tunnel · Drop']]))
 if(name==='DNS Request Flood')return flow([user,'DNS 防护|DNS edge','解析器|Resolver'],[0,1,'DNS · A'],[1,1,'按域统计 QPS|Per-zone QPS'],
  ...(guard?[[1,1,'拒绝超额查询|Drop excess']]:[[1,2,'DNS · A'],[2,1,'DNS reply'],[1,0,'DNS reply']]))
 if(name==='HTTP GET Flood'||name==='HTTP POST Flood'){
  const post=name==='HTTP POST Flood',request=post?'POST /orders':'GET /search'
  const check=post?'检查写入并发数|Check active writes':'查询速率检查|Check search rate'
  const work=post?'执行写事务|Write transaction':'执行查询|Run query'
  return flow([user,'HTTP 代理|HTTP proxy','源站|Origin'],[0,1,request],
   ...(enabled&&phase>=4?[[1,1,check]]:[]),
   ...(guard?[[1,0,'HTTP 429']]:[[1,2,request],[2,2,work],[2,1,'HTTP 200'],[1,0,'HTTP 200']]))
 }
 if(name==='HTTPS Flood'){
  const verb='GET /api'
  return flow([user,'TLS 代理|TLS proxy','源站|Origin'],[0,1,'ClientHello'],[1,0,'ServerHello'],[1,0,'… + Finished'],[0,1,'Finished'],[0,1,verb],...(enabled&&phase>=4?[[1,1,'请求速率检查|Check request rate']]:[]),
   ...(guard?[[1,0,'HTTP 429']]:[[1,2,verb],[2,1,'HTTP 200'],[1,0,'HTTP 200']]))
 }
 return flow([user,edge,target],[0,1,'UDP'],[1,1,'端口与速率检查|Port and rate'],guard?[1,1,'超限丢弃|Drop excess']:[1,2,'UDP'])
}
function sequence(trace,t){
 const {actors,rows}=trace
 const lane=i=>108+i*544/(actors.length-1)
 const text=(x,y,v,c='ink',max=186)=>'<text x="'+x+'" y="'+y+'" font-size="16" fill="var(--'+c+')" '+(Array.from(v).reduce((a,k)=>a+(k.charCodeAt(0)>255?16:10),0)>max?'textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+v+'</text>'
 const heads=actors.map((a,i)=>text(lane(i),24,t(a),'blue',174)+'<path d="M'+lane(i)+' 34V354" stroke="var(--edge)" stroke-dasharray="4 5"/>')
 const steps=rows.map(([from,to,label],i)=>{
  const x=lane(from),end=lane(to),mid=(x+end)/2,y=49+(i+.5)*298/rows.length
  const color=from===to?(/丢弃|拒绝|未放行|超时|未收到|未重传/.test(label)?'red':'sub'):from<to?'blue':'green'
  const dx=Math.sign(end-x)
  const line=dx?'<path d="M'+x+' '+(y+8)+'H'+end+'" stroke="var(--'+color+')" stroke-width="2"/><path d="M'+end+' '+(y+8)+'l'+(-10*dx)+' -5v10Z" fill="var(--'+color+')"/>':'<rect x="'+(mid-92)+'" y="'+(y-15)+'" width="184" height="27" fill="var(--soft)" stroke="var(--line)"/>'
  return text(18,y+4,String(i+1),'sub')+line+text(mid,y+(dx?1:5),t(label),color,dx?Math.abs(end-x)-12:171)
 })
 return heads.join('')+steps.join('')
}

// Verification is a separate exchange from overload detection.
// Each example describes one policy, not an appliance default.
const policyExamples={
 'SYN Flood':[
  ['probe','基本源认证|Source check','清洗设备发出确认号不可接受的 SYN/ACK。若收到与探测匹配的 RST，短时放行后续 SYN。真正的握手由客户端与源站完成。|An unacceptable ACK in SYN/ACK can elicit a matching RST. A later SYN is admitted briefly. The client then handshakes with the origin.','RST 不要求服务器重传。图中后续 SYN 由客户端重试产生。回包只能提供可达性线索，不能证明请求无害。|RST does not request retransmission. The client retries. A matching response is only a reachability signal.'],
  ['retry','首包丢弃|First SYN drop','先丢弃首个 SYN，收到重传后再进行源认证。没有重传时不发送探测，正常连接可能增加等待时间。|Drop the first SYN. Probe only after a retry. This delays legitimate connections.','重传只是触发验证的条件，仍需校验响应。|A retry triggers verification and does not prove legitimacy.'],
  ['cookie','SYN Cookie 代理|SYN cookie proxy','前端代理在 SYN/ACK 中携带 Cookie，验证最终 ACK 后才单独向源站发起握手。|The proxy checks the cookie in the final ACK before starting a separate upstream handshake.','独立的代理示例，不等同于 RST 探测。|A separate proxy example, distinct from RST probing.']
 ],
 'DNS Request Flood':[
  ['dns','递归 DNS · TCP 验证|Recursive DNS · TCP','在递归服务入口示例中，设备以 TC=1 的 UDP 应答提示客户端改用 TCP。代理校验 TCP 重试后才转交查询。|The edge signals truncation with TC=1. A TCP retry is verified before the proxy forwards the query to the resolver.','仅适合支持 TCP 重试的客户端。TCP 不可达时正常用户也可能失败。|Legitimate clients may fail if TCP is unavailable.'],
  ['zone','按域名限速|DNS rate limit','按域名统计查询速率，仅限制超过速率上限的请求。|Count queries by zone and limit excess traffic.','按域限速不等同于源认证。|Rate limiting by zone does not verify source reachability.']
 ],
 'HTTP GET Flood':[
  ['get','302 重定向|302 redirect','浏览器收到 302 后访问验证地址。代理校验返回的标记，临时授权，再将原资源请求送达源站。|A browser follows a 302 to a verification URL. The proxy validates the token and admits a subsequent request for the original resource.','仅示意浏览器场景。能跟随跳转不代表真人，认证后仍需限流。|Following a redirect does not prove a human is present. Keep rate limits.'],
  ['limit','请求速率限制|Request rate limit','接口请求速率超过上限时，代理向客户端返回 HTTP 429。|The proxy returns HTTP 429 for excess requests.','需能读取 HTTP。|HTTP visibility required.']
 ],
 'HTTP POST Flood':[
  ['post','307 与 Cookie|307 + Cookie','代理在提交前返回 307 和 Cookie。浏览器保留 POST 方法及请求体，代理验证后只向源站提交一次。|The proxy responds before forwarding. The browser preserves POST and the body. Only the verified request reaches the origin.','限可安全重发请求体的浏览器；跨域或已提交的写请求不能照搬。|Use only with replayable bodies before origin processing, not arbitrary APIs.'],
  ['limit','写入并发限制|Concurrent write limit','代理校验身份。该用户的并发写入数达到上限时，新请求返回 HTTP 429。|Verify identity and return HTTP 429 when the per-user concurrent write limit is reached.','对已提交操作应使用幂等机制。|Protect committed operations with idempotency.']
 ]
}
function challenge(kind,ok){
 const client='客户端|Client',edge=scrubberLabel,server='源站|Origin'
 const local=label=>[1,1,label]
 const wait=[local('等待超时|Timed out'),local('未放行|Not admitted')]
 if(kind==='probe'||kind==='retry'){
  const rows=[[0,1,'SYN']]
  if(kind==='retry'){
   rows.push(local('丢弃首包|Drop first SYN'))
   if(!ok)return {actors:[client,edge,server],rows:[...rows,local('未重传 · 不探测|No retry, no probe')]}
   rows.push([0,1,'SYN · 重传|SYN retry'])
  }
  rows.push([1,0,'SYN/ACK · ACK 不可接受|SYN/ACK · invalid ACK'])
  return {actors:[client,edge,server],rows:rows.concat(ok?[
   [0,1,'RST'],local('匹配探测 · 临时放行|Match · short permit'),
   [0,1,'SYN · 重试|SYN retry'],[1,2,'SYN'],[2,1,'SYN/ACK'],[1,0,'SYN/ACK'],[0,1,'ACK'],[1,2,'ACK']
  ]:wait)}
 }
 if(kind==='dns')return {actors:[client,'DNS 代理|DNS proxy','递归服务器|Resolver'],rows:[
  [0,1,'UDP · DNS query'],[1,0,'UDP · TC=1'],
  ...(ok?[[0,1,'TCP SYN'],[1,0,'SYN/ACK'],[0,1,'ACK'],[0,1,'TCP · DNS query'],[1,2,'DNS query'],[2,1,'DNS reply'],[1,0,'TCP · DNS reply']]:wait)
 ]}
 if(kind==='get'||kind==='post'){
  const post=kind==='post',verb=post?'POST /orders':'GET /search'
  return {actors:['浏览器|Browser','HTTP 代理|HTTP proxy',server],rows:[
   [0,1,verb],[1,0,post?'307 · Set-Cookie + Location':'302 · Location'],
   ...(ok?[...(post?[[0,1,'POST · Cookie + Body'],local('验证 Cookie|Check cookie')]:
    [[0,1,'GET /verify?token=…'],local('验证标记|Check token'),[1,0,'302 · /search + Cookie'],[0,1,'GET /search · Cookie'],local('验证 Cookie|Check cookie')]),
    [1,2,verb],[2,1,'HTTP 200'],[1,0,'HTTP 200']]:wait)
  ]}
 }
}
function defenseTrace(l,phase,enabled,kind){
 if(!enabled||phase<4)return protocol(l,phase,enabled)
 const ok=phase===5
 const auth=challenge(kind,ok)
 if(auth)return auth
 const flow=(actors,...rows)=>({actors,rows})

 if(l.name==='TCP Connection Flood'&&ok)return flow(['客户端|Client','接入代理|Proxy','源站|Origin'],[0,1,'SYN'],[1,0,'SYN/ACK'],[0,1,'ACK'],[1,1,'并发连接数未超限|Below connection cap'],[1,2,'SYN'],[2,1,'SYN/ACK'],[1,2,'ACK'],[1,1,'双侧已建立|Both legs ready'])
 if(l.reflect&&ok){
  const dns=l.name==='DNS Reflection',q=dns?'DNS query':'NTP request',a=dns?'DNS reply':'NTP reply'
  return flow(['受保护端|Protected host',scrubberLabel,'服务端|Server'],[0,1,q],[1,1,'记录查询|Track request'],[1,2,q],[2,1,a],[1,1,dns?'匹配端点、ID、问题|Tuple, ID, question':'匹配对端与请求|Peer + request'],[1,0,a])
 }
 if(l.name.startsWith('DHCP')&&ok)return flow(['新客户端|Client','接入交换机|Switch','DHCP 服务器|Server'],
  [0,1,'DHCPDISCOVER'],[1,1,'端口请求速率未超限|Port rate within limit'],[1,2,'DHCPDISCOVER'],[2,1,'DHCPOFFER'],[1,0,'DHCPOFFER'],[0,1,'DHCPREQUEST'],[1,2,'DHCPREQUEST'],[2,1,'DHCPACK'],[1,0,'DHCPACK'])
 return protocol(l,phase,enabled)
}
