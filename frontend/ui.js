// Shared navigation and compact layouts. Keep original controls and simulation state.
(()=>{
 const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
 const arch=!!q('#work'), dash=!!q('#metrics'), lab=!arch&&!dash
 const root=q('#app,.viewport-content'), header=q('header')
 const paths={
 home:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
 network:'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3',
 chart:'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
 info:'M4 3h16v18H4ZM8 8h8M8 12h8M8 16h4',
 steps:'M4 5h2m4 0h10M4 12h2m4 0h10M4 19h2m4 0h10',
 settings:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zm4 10h4v4h-4z',
 theme:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 frame:'M3 4h18v16H3ZM8 4v16',
 prev:'M17 5 7 12l10 7ZM5 5v14',next:'M7 5l10 7-10 7ZM19 5v14',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',play:'M6 4v16l13-8Z',pause:'M8 5v14m8-14v14'
 }
 const icon=k=>'<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
 const english=()=>document.documentElement.lang==='en'
 const tr=s=>s.split('|')[+english()]
 const pages=[['home','攻防课堂|Explorer','./'],['network','部署架构|Deployment','architecture.html'],['chart','流量报表|Traffic report','dashboard.html']]
 const nav=document.createElement('div')
 nav.className='siteNav'
 header.querySelector('.space').after(nav)
 if(dash){
  const theme=document.createElement('button')
  theme.id='theme'
  theme.onclick=()=>document.body.classList.toggle('dark')
  header.append(theme)
 }
 if(lab)header.insertBefore(q('.osi'),q('#diagram-only'))
 const current=arch?1:dash?2:0
 header.querySelectorAll(':scope > a').forEach(a=>a.hidden=true)
 const tabs=document.createElement('div')
 tabs.className='phoneTabs'
 root.append(tabs)
 const items=arch?[['network','拓扑|Map'],['steps','流程|Steps'],['info','报文|Packet']]:dash?[['chart','趋势|Traffic'],['settings','策略|Policy'],['steps','日志|Log']]:[['network','演示|Demo'],['steps','事件|Events'],['info','原理|Theory']]
 function select(n){
  root.dataset.tab=n
  Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
  compact()
 }
 const phone=matchMedia('(max-width:1080px)')
 function compact(){
  const main=q('#work,main')
  if(!phone.matches){main.style.zoom='';if(!arch)fitViewport();return}
  main.style.zoom=1
  for(let i=0;i<4&&main.scrollHeight>main.clientHeight+2;i++)
   main.style.zoom=Math.max(.48,Number(main.style.zoom)*main.clientHeight/main.scrollHeight)
 }
 let frame
 function layout(){cancelAnimationFrame(frame);frame=requestAnimationFrame(compact)}
 const summary=document.createElement('div')
 summary.className='phoneSummary'
 if(!dash)q(arch?'.play':'#meters').after(summary)
 let lastLang
 function refresh(){
  if(lastLang!==english()){
   lastLang=english()
   if(dash)q('#lang').textContent=tr('EN|中文')
   nav.innerHTML=pages.map(([k,label,url],i)=>'<a href="'+url+'" title="'+tr(label)+'" aria-label="'+tr(label)+'" '+(current===i?'aria-current="page"':'')+'>'+icon(k)+'<span>'+tr(label)+'</span></a>').join('')
   tabs.innerHTML=items.map(([k,s])=>'<button>'+icon(k)+tr(s)+'</button>').join('')
   Array.from(tabs.children).forEach((b,i)=>b.onclick=()=>select(i))
   select(+(root.dataset.tab||0))
  }
  for(const [id,key,label] of [['back','prev','上一步|Previous'],['prev','prev','上一步|Previous'],['next','next','下一步|Next'],['reset','reset','重置|Reset'],['night','theme','主题|Theme'],['theme','theme','主题|Theme'],['fullscreen','full','全屏|Fullscreen'],['diagram-only','frame','仅图|Diagram only'],['play','play','播放|Play']]){
   const b=q('#'+id)
   if(!b)continue
   if(b.querySelector('.symbol')){b.setAttribute('aria-label',tr(label));continue}
   const play=id==='play', name=play?b.textContent.replace(/^[Ⅱ▶] */,''):tr(label)
   b.title=name;b.setAttribute('aria-label',name)
   b.innerHTML=icon(play&&/暂停|Pause/.test(name)?'pause':key)+(play?name:'')
  }
  if(!dash)summary.innerHTML=q(arch?"#info":"#detail .blue").outerHTML.replace(/id="info"/,"")+ (lab?q("#detail p[aria-live]").outerHTML:"")
  if(lab){
   const opts=all('#list button').map((b,i)=>new Option(b.querySelector('div').firstChild.textContent,i,false,b.classList.contains('selected')))
   q('#pick').replaceChildren(...opts)
  }
  layout()
 }
 if(lab){
  const pick=document.createElement('select')
  pick.id='pick';pick.setAttribute('aria-label','场景 / Scenario')
  q('nav').append(pick)
  pick.onchange=()=>all('#list button')[pick.selectedIndex].click()
 }
 if(arch)q('#steps').addEventListener('click',e=>{if(e.target.closest('button'))select(0)})
 if(dash){
  const pager=document.createElement('div')
  pager.className='logPages'
  q('.event-panel').append(pager)
  let page=0
  function logs(){
   const rows=all('#events li'), size=phone.matches?(innerHeight<520?3:6):2
   page=Math.min(page,Math.max(0,Math.ceil(rows.length/size)-1))
   rows.forEach((li,i)=>li.classList.toggle('otherPage',Math.floor(i/size)!==page))
   pager.innerHTML='<button aria-label="Previous">'+icon('prev')+'</button>'+(page+1)+' / '+Math.max(1,Math.ceil(rows.length/size))+'<button aria-label="Next">'+icon('next')+'</button>'
   pager.firstChild.disabled=!page;pager.lastChild.disabled=(page+1)*size>=rows.length
   pager.firstChild.onclick=()=>{page--;logs()};pager.lastChild.onclick=()=>{page++;logs()}
   if(!phone.matches)requestAnimationFrame(fitViewport)
   layout()
  }
  phone.addEventListener('change',logs)
  new MutationObserver(logs).observe(q('#events'),{childList:true});logs()
 }
 refresh()
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 if(dash)new MutationObserver(layout).observe(q('#metrics'),{childList:true})
 if(!dash)new MutationObserver(refresh).observe(q('#play'),{childList:true})
 addEventListener('resize',layout)
 document.fonts.ready.then(layout)
})()
