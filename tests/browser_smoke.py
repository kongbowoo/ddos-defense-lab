"""Run after python build_pages.py with Playwright and Chromium installed."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = (Path(__file__).resolve().parents[1] / "dist").as_uri() + "/"
SIZES = [(1440,900),(1081,700),(768,1024),(390,844),(320,568),(844,390)]


def check_layout(page):
    page.evaluate("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
    return page.evaluate("""() => {
      const tabs=document.querySelector('.phoneTabs')
      const bottom=tabs?.offsetHeight?tabs.getBoundingClientRect().top:innerHeight
      const issues=[]
      for(const e of document.querySelectorAll('header,main,#stage,#drawing,#work,#map,#stats,#detail,#resource,#events,#meters,#traceBar,#chart,#routes,#steps,#packet,.phoneSummary')){
        const box=e.getBoundingClientRect()
        if(!box.width||!box.height)continue
        if(box.bottom>bottom+3||box.right>innerWidth+3||box.left<-3||
           e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3)
          issues.push([e.id||e.tagName,Math.round(box.bottom-bottom),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])
      }
      return issues
    }""")


def exercise(page, url):
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.route("https://fonts.**",lambda route:route.abort())
    for name in ("index","architecture","dashboard"):
        page.set_viewport_size(dict(width=1440,height=900))
        page.goto(url+name+".html")
        if name=="index":
            assert page.evaluate("""()=>{
             let count=0
             for(en of [true,false])for(lesson=0;lesson<lessons.length;lesson++){
              const l=lessons[lesson], opts=policyExamples[l.name]||[null]
              for(let j=0;j<opts.length;j++){
               selectedPolicy[l.name]=j
               for(enabled of [true,false])for(view of [0,1])for(step=0;step<6;step++){
                render()
                if(!el('drawing').querySelector('svg')||/undefined|NaN/.test(el('drawing').innerHTML))throw Error(l.name)
                count++
               }
              }
             }
             en=false;enabled=true;view=1;lesson=0;jump(5)
             return count
            }""")==960
        if name=="architecture":
            page.evaluate("""()=>{
              for(en of [false,true])for(let i=0;i<6;i++){
                changeMode(i)
                for(let f=0;f<(i===1?4:1);f++){
                  const pick=(id,j)=>{$(id).selectedIndex=j;$(id).dispatchEvent(new Event('change'))}
                  if(i===1)pick('trigger',f)
                  for(let o=0;o<$('method').length;o++){
                    pick('routeChoice',o)
                    for(const v of [1,2,3,0]){
                      pick('plane',v)
                      for(let j=0;j<(v?1:$('steps').children.length);j++){
                        go(j)
                        if(!$('map').querySelector('svg')||/undefined|NaN/.test($('work').textContent))throw Error([i,f,o,v,j])
                      }
                    }
                  }
                }
              }
              en=false;changeMode(1);go(5)
            }""")
        if name=="dashboard":
            page.wait_for_selector("#metrics section")
            page.locator("#run").click()
            page.wait_for_function("samples.some(x=>x.attack>0)")
            with page.expect_download() as export:
                page.locator("#csv").click()
            assert "timestamp_utc" in export.value.path().read_text()
        for w,h in SIZES:
            page.set_viewport_size(dict(width=w,height=h))
            for lang in ("zh-CN","en"):
                if page.locator("html").get_attribute("lang")!=lang:
                    page.locator("#lang").click()
                for i in range(3 if w<=1080 else 1):
                    if w<=1080:
                        page.locator(".phoneTabs button").nth(i).click()
                    problems=check_layout(page)
                    if problems:
                        errors.append((name,w,lang,i,problems))
    assert not errors,errors[:12]
    print("All three pages passed",url)


if __name__=="__main__":
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        page=browser.new_page(viewport={"width":1440,"height":900})
        page.set_default_timeout(8000)
        exercise(page,os.getenv("LAB_URL",ROOT))
        browser.close()

