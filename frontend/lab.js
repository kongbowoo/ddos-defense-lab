const defenseNotes = {
  "DNS Request Flood": "按递归与权威服务分别建立基线。源可达性验证可辅助识别伪造源；对可达来源仍按域和解析器限速。仅见请求时，可看新子域名比例；NXDOMAIN 比例需见到响应。|Baseline recursive and authoritative services separately. Reachability checks can help identify spoofing. Quota reachable sources by zone and resolver. On request-only paths, track new names; NXDOMAIN rates require replies.",
  "DNS Reflection": "统计目标的应答速率，并关联查询状态。真实反射器也会发送有效应答，源可达性不能代替查询关联。只有单向流量时宜使用上游清洗或保守限速。|Track response rates and match outstanding queries. Real reflectors can send valid replies, so reachability does not replace query matching. Use upstream mitigation or conservative rate limits on one-way paths.",
  "HTTP GET Flood": "按目标服务发现异常，再按路由和会话定位。浏览器可用挑战，API 按凭据与路由限流。HTTPS 的路径与 Cookie 在授权的 TLS 终止点检查，握手负载另设预算。|Detect at service level, then inspect routes and sessions. Use browser challenges or credential and route limits for APIs. Inspect HTTPS paths and cookies at authorized TLS termination, with a separate handshake budget.",
  "HTTP POST Flood": "在处理请求体和执行写入前检查凭据、请求体大小和并发预算。交互页面可在提交前完成挑战。HTTPS 在授权的 TLS 终止点实施相同策略。|Check credentials, body size and concurrency before processing bodies or performing writes. Challenge browser users before submission. Apply the same controls to HTTPS at authorized TLS termination."
};

const el=id=>document.getElementById(id);
let en=false, lesson=0, filter=0, step=2, enabled=true, view=0, intensity=70, timer=null;
const t=pair=>pair.split('|')[en?1:0]||pair.split('|')[0];
const fmt=n=>n.toLocaleString('en-US');
const dot=c=>`<i class="dot ${c}"></i>`;
function choices(id,labels,selected,callback) {
 el(id).innerHTML=labels.map((label,i)=>`<button aria-pressed="${selected===i}" class="${i===selected?'active':''}">${t(label)}</button>`).join('');
 Array.from(el(id).children).forEach((btn,i)=>btn.onclick=()=>callback(i));
}
function stop(){clearInterval(timer);timer=null}
function jump(n){stop();step=n;render()}
function play(){
 if(timer)stop();
 else{
   if(step===5)step=0;
   timer=setInterval(()=>{if(++step===5)stop();render()},4000/parseFloat(el('speed').value));
 }
 render();
}
const selectedPolicy={}
function render(){
 el('stage').classList.toggle('sequence-stage',Boolean(view));
 const original=lessons[lesson], options=policyExamples[original.name]||[]
 const choice=selectedPolicy[original.name]||0, policy=options[choice]
 const l=policy?{...original,method:policy[1],action:policy[2],limit:policy[3]}:original
 const m=sampleLesson(l,step,intensity,enabled)
 const defended=enabled&&step>=4
 const bar=el('traceBar')
 bar.hidden=!view
 if(view){
  const select=el('policyChoice')
  select.hidden=!options.length
  select.replaceChildren(...options.map((o,i)=>new Option(t(o[1]),i,false,i===choice)))
  select.onchange=()=>{selectedPolicy[l.name]=select.selectedIndex;enabled=true;jump(step===4?4:5)}
  el('traceName').textContent=options.length?'':t(l.method)
  for(const [i,id,label] of [[4,'reject','拦截|Block'],[5,'admit','放行|Allow']]){
   const btn=el(id)
   btn.textContent=t(label)
   btn.setAttribute('aria-pressed',enabled&&step===i)
   btn.onclick=()=>{enabled=true;jump(i)}
  }
 }
 document.documentElement.lang=en?'en':'zh-CN';
 const text=(id,label)=>el(id).textContent=t(label);
 text('layer',({2:'数据链路层|DATA LINK',4:'传输层|TRANSPORT',7:'应用层|APPLICATION'})[l.layer]);
 el('layers').innerHTML=Array.from({length:7},(_,i)=>`<span class="${i+1===l.layer?'active':''}">${i+1}</span>`).join('');
 text('dash','流量报表|Traffic report');
 text('lang','EN|中文');
 text('theme',document.body.classList.contains('dark')?'☀ 浅色|☀ Light':'☾ 深色|☾ Dark');
 const count = String(lessons.length).padStart(2, '0');
 text('catalog',`攻击场景  /  ${count}|ATTACKS  /  ${count}`);
 choices('filters',['全部|All','L2','L4','L7'],filter,i=>{
   filter=i;
   if(i&&lessons[lesson].layer!==[0,2,4,7][i]){
     lesson=lessons.findIndex(item=>item.layer===[0,2,4,7][i]);jump(0);
   }else render();
 });
 el('list').replaceChildren();
 lessons.forEach((item,i)=>{
   if(filter&&item.layer!==[0,2,4,7][filter])return;
   const btn=document.createElement('button');
   btn.className=i===lesson?'selected':'';
   btn.setAttribute('aria-pressed',i===lesson);
   btn.innerHTML=dot(item.layer===4?'blue':'green')+`<div>${item.name}<small>${t(policyExamples[item.name]?.[selectedPolicy[item.name]||0]?.[1]||item.method)}</small></div>`;
   btn.onclick=()=>{lesson=i;jump(view&&enabled?5:0)};
   el('list').append(btn);
   if(i===lesson&&matchMedia('(max-width:760px)').matches)el('list').scrollLeft=btn.offsetLeft-15;
 });
 choices('views',['◇ 网络拓扑|◇ Network','⇄ 交互时序|⇄ Sequence'],view,i=>{view=i;if(i&&enabled&&step<4)jump(5);else render()});
 text('protect',enabled?'● 自动防护 开|● Auto ON':'○ 自动防护 关|○ Auto OFF');
 el('protect').className=enabled?'':'off';
 el('protect').setAttribute('aria-pressed',enabled);
 const rows=[
   [t(l.target),'正常基线|Baseline'],
   [l.packet,'流量上升|Ramp'],
   [t(l.target)+t(' · 峰值| · Peak'),'峰值负载|Peak'],
   [t('对比基线 · |Baseline · ')+l.unit,'异常检测|Detection'],
   [enabled?t(l.method):t('记录异常|Log only'),enabled?'执行防护|Filter':'观察模式|Observe'],
   [t('剩余异常流量|Residual')+' '+fmt(sampleLesson(l,5,intensity,enabled).passed)+' '+l.unit,'效果验证|Verify']
 ];
 el('drawing').innerHTML=`<svg viewBox="0 0 760 360" role="img" aria-label="${l.name} ${t(rows[step][1])}" text-anchor="middle" fill="var(--ink)" font-size="16">${view?sequence(defenseTrace(l,step,enabled,policy?.[0]),t):topology(l,m,t,!!timer,parseFloat(el('speed').value))}</svg>`;
 el('legend').innerHTML=view?(defended?t(step===4?'拦截样例|Blocked':'放行样例|Allowed'):t(rows[step][1]))+' · '+t('箭头为报文，方框为本地动作，省略透明转发|Packets · local actions in boxes · transparent hops omitted'):
   ['正常请求|Normal','异常流量|Attack','业务转发|Service'].map((s,i)=>`<span>${dot(['blue','red','green'][i])} ${t(s)}</span>`).join('');
 el('meters').innerHTML=[
   [t('异常输入|Attack')+' · '+l.unit,fmt(m.rate),'red'],
   [t('已过滤|Filtered')+' · '+l.unit,fmt(m.blocked),'green'],
   [t('需求 / 容量|Demand / cap'),m.load+'%',m.load>100?'red':'blue'],
   [t('业务满足率|Served'),m.served+'%',m.served<100?'red':'green']
 ].map(([key,v,c])=>`<div><small>${key}</small><strong class="${c}">${v}</strong></div>`).join('');
 text('overview','原理解析|EXPLAINER');
 const explanations=[
   t('正常业务使用部分容量，观察下方的需求占比。|Normal traffic consumes part of the available capacity.'),
   t('异常流量升至设定峰值的 35%，此时只观察。|Attack traffic rises to 35% of peak. No filtering yet.'),
   t(l.target)+(m.load>100?t('需求超过容量，正常业务受挤压。| demand exceeds capacity.'):t('仍有足够的处理容量。| demand fits within capacity.')),
   t(l.check).replace(/[。.]+$/,'')+t('。需结合基线复核。|. Check the baseline.'),
   enabled?t(l.action):t('只记录异常，所有流量继续转发。|Observe only. All traffic passes.'),
   t('同等输入下，业务满足率从 |At equal input, service goes from ')+sampleLesson(l,2,intensity,false).served+'% → '+m.served+'%。'.replace('。',en?'.':'。')
 ];
 el('detail').innerHTML=`<h1>${l.name}</h1><small>L${l.layer}${l.ref ? ` · § ${l.ref}` : ""} · ${t(l.target)}${l.layerNote ? " · " + t(l.layerNote) : ""}</small>
 <p>${t(l.cause)}</p>
 <b class="green">${t('防御原理|DEFENSE')} · ${t(l.method)}</b><p>${t(l.action)}</p>
 <b class="blue">0${step+1} / 06　${view&&defended?t(step===4?'拦截样例|Blocked':'放行样例|Allowed'):t(rows[step][1])}</b><p aria-live="polite">${view&&defended&&policy?t(policy[3]):step===4&&enabled?t('上游过滤 |Upstream filters ')+fmt(m.blocked)+' '+l.unit:explanations[step]}</p>
 <label for="level">${t('攻击峰值|Peak rate')} <b>${fmt(intensity*l.scale)} ${l.unit}</b></label>
 <input type="range" id="level" min="5" max="100" step="5" value="${intensity}">
 <button id="read">${t('原理依据与边界|Sources & limits')}</button>`;
 el('level').onchange=e=>{intensity=+e.target.value;render();el('level').focus()};
 el('level').oninput=e=>{el('detail').querySelector('label b').textContent=fmt(+e.target.value*l.scale)+' '+l.unit};
 el('read').onclick=()=>{stop();render();document.querySelector('dialog').showModal()};
 el('notes').innerHTML=`<h1>${l.name}</h1>${standards(l.name)}${l.name==='SYN Flood'?'<a href="https://www.modb.pro/db/508081" target="_blank" rel="noopener">'+t('源认证公开节选|Source check excerpt')+'</a>':''}<p>${t(l.limit)}</p>
 ${defenseNotes[l.name] ? `<p>${t(defenseNotes[l.name])}</p><a href="https://cshihong.github.io/2019/05/14/%E5%BA%94%E7%94%A8%E5%B1%82-DNS-HTTP-HTTPS-%E6%94%BB%E5%87%BB%E4%B8%8E%E9%98%B2%E5%BE%A1%E5%8E%9F%E7%90%86/" target="_blank" rel="noopener">${t("应用层防御参考|Application-layer defense reference")}</a>` : ""}
 <b>${t('教学模型 · 仅本地计算|Local illustrative model')}</b>
 <p>${t(l.formula)} ${t('容量|Capacity')} = ${fmt(l.capacity)}. ${t('第 5 步起开启防护时，假设过滤率为 |With protection enabled from step 5, assumed filtering is ')}${Math.round(100*(1-l.pass))}%.</p>
 <p>${t('交互图展示单条路径，指标为独立稳态估计，切换验证方式不改变示例过滤率。按比例分配容量，业务满足率取容量除以需求，上限为 100%。忽略误伤、排队历史和设备开销。检测事件按脚本触发，参数不代表厂商实测。|Traces illustrate individual paths. Switching checks does not change assumed filtering. Served = capacity / demand, capped at 100%, with proportional sharing. Ignores false positives, queue history and overhead. Detection is scripted. No vendor benchmarks.')}</p>
 ${l.ref ? `<a href="https://www.sanmin.com.tw/product/index/006902208" target="_blank" rel="noopener">《华为Anti-DDoS技术漫谈》§ ${l.ref}</a>` : ""}
 <a href="dashboard.html?v=protocol4">${t('流量报表|Traffic report')}</a>`;
 text('timeline','事件回放|EVENTS');
 el('counter').textContent='0'+(step+1)+' / 06';
 text('play',timer?'Ⅱ 暂停|Ⅱ Pause':step===5?'▶ 重播|▶ Replay':'▶ 播放|▶ Play');
 text('next','单步 ▸|Step ▸');
 el('back').disabled=step===0;el('next').disabled=step===5;
 el('back').title=t('上一步|Previous');el('reset').title=t('回到基线|Reset');
 el('progress').style.width=(step+1)*100/6+'%';
 const cells=items=>items.map(v=>`<span>${v}</span>`).join('');
 el('events').innerHTML='<div class="event head">'+cells(['#','阶段|Stage','异常输入|Anomalous','过滤|Filtered','观测 / 动作|Observation','满足率|Served'].map(t))+'</div>'+
 rows.map(([label,phase],i)=>`<button class="event ${i===step?'current':''}">${cells(['0'+(i+1),t(phase),fmt(sampleLesson(l,i,intensity,enabled).rate)+' '+l.unit,fmt(sampleLesson(l,i,intensity,enabled).blocked)+' '+l.unit,label,sampleLesson(l,i,intensity,enabled).served+'%'])}</button>`).join('');
 el('events').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>jump(i));
}
el('play').onclick=play;
el('next').onclick=()=>jump(Math.min(step+1,5));
el('back').onclick=()=>jump(Math.max(step-1,0));
el('reset').onclick=()=>jump(0);
el('lang').onclick=()=>{en=!en;render()};
el('theme').onclick=()=>{document.body.classList.toggle('dark');render()};
el('speed').onchange=()=>{if(timer){stop();play()}};
el('protect').onclick=()=>{enabled=!enabled;jump(step<4?4:step)};
render();
