"""Headless bot simulation (needs: pip install playwright && playwright install chromium).
Usage: python web/tools/bigsim.py out.json SECONDS diff:style [diff:style ...]
  diff = easy|normal|hard, style = base|fire|ctrl|luck. Each pair runs in its own page in parallel.
Then: python web/tools/analyze.py out.json
"""
import asyncio, sys, json, time
from playwright.async_api import async_playwright
import os, pathlib
URL=pathlib.Path(__file__).resolve().parents[1].joinpath("index.html").as_uri()
CHROME=os.environ.get("CHROME")  # optional: path to a Chrome binary
# usage: bigsim.py OUT.json SECONDS diff:style [diff:style ...]
OUT=sys.argv[1]; SECS=int(sys.argv[2]); jobs=[a.split(':') for a in sys.argv[3:]]
async def run(b, diff, style):
    pg=await b.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script(f"window.__SPEED=0;window.__BOT=true;window.__LOOP=true;window.__BOTSTYLE={json.dumps(style if style!='base' else None)};localStorage.setItem('br_diff',JSON.stringify('{diff}'))")
    await pg.goto(URL)
    tal={'fire':'eye','ctrl':'pack','luck':'luck'}.get(style,'eye')
    await pg.evaluate(f"window.__game.newRun('pve','{tal}','chaos')")
    await pg.wait_for_timeout(SECS*1000)
    res=await pg.evaluate("window.__results||[]")
    for r in res: r['style']=style
    return res, errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"]) if CHROME else await p.chromium.launch()
        outs=await asyncio.gather(*[run(b,d,s) for d,s in jobs])
        await b.close()
    allr=[]; 
    for res,errs in outs:
        allr+=res
        if errs: print("ERR",errs[:2])
    json.dump(allr,open(OUT,'w'))
    print(OUT, len(allr), "runs")
asyncio.run(main())
