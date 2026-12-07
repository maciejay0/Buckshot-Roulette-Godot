"""Headless bot simulation for every v29 mode (needs: pip install playwright && playwright install chromium).
Usage: python web/tools/sim_modes.py out.json SECONDS kind:diff:style[:extra-js] ...
  kind = camp|endless|daily|chal, diff = easy|normal|hard, style = base|fire|ctrl|luck.
  extra-js runs before the game loads, e.g. "window.__CURSE=1" (take altar curses), "window.__ROUTE='mystery'" (prefer a route node),
  "window.__CFG={chal:'glass3',rules:{maxHp:4}}" (rules for chal/daily). Each job runs in its own page in parallel.
Then: python web/tools/analyze_modes.py out.json
"""
import asyncio, sys, json
from playwright.async_api import async_playwright
import os
URL="file://"+os.path.abspath(os.path.join(os.path.dirname(__file__),"..","index.html"))
# usage: sim29.py OUT.json SECONDS kind:diff:style[:extra-js] ...
OUT=sys.argv[1]; SECS=int(sys.argv[2]); jobs=[a.split(':',3) for a in sys.argv[3:]]
async def run(b, kind, diff, style, extra=''):
    pg=await b.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)+' '+(getattr(e,'stack','') or '')[:400]))
    await pg.add_init_script(f"window.__SPEED=0;window.__BOT=true;window.__LOOP=true;window.__KIND='{kind}';window.__BOTSTYLE={json.dumps(style if style!='base' else None)};localStorage.setItem('br_diff',JSON.stringify('{diff}'));{extra}")
    await pg.goto(URL)
    tal={'fire':'eye','ctrl':'pack','luck':'luck'}.get(style,'eye')
    await pg.evaluate(f"window.__game.setCfg(Object.assign({{kind:'{kind}'}}, window.__CFG||{{}}));window.__game.newRun('pve','{tal}','chaos', window.__GUNMOD||'none')")
    await pg.wait_for_timeout(SECS*1000)
    res=await pg.evaluate("window.__results||[]")
    st=await pg.evaluate("(()=>{const S=window.__game.S;return S?{stage:S.stage,boss:S.boss&&S.boss.id,phase:S.phase,busy:S.busy,over:S.over,mag:S.mag.length,turn:S.turn}:null})()")
    for r in res: r['style']=style; r['job']=kind+':'+diff
    return res, errs, st
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        outs=await asyncio.gather(*[run(b,*j) for j in jobs])
        await b.close()
    allr=[]
    for (res,errs,st),j in zip(outs,jobs):
        allr+=res
        print(':'.join(j[:3]), len(res),'runs', 'last state',st)
        if errs: print("  ERR",len(errs),errs[:3])
    json.dump(allr,open(OUT,'w'))
    print(OUT, len(allr), "runs")
asyncio.run(main())
