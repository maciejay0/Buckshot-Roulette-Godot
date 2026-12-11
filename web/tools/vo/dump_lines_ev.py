"""Dump every demon line from the built game into lines.json: {lang: {boss: [text, ...]}} (unique, in a fixed order).
Usage: python3 dump_lines.py path/to/index.html [out.json]"""
import asyncio, json, sys, pathlib
from playwright.async_api import async_playwright
async def main():
    html = pathlib.Path(sys.argv[1]).resolve(); out = sys.argv[2] if len(sys.argv) > 2 else 'lines_ev.json'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(); await pg.goto(html.as_uri()); await pg.wait_for_timeout(300)
        r = await pg.evaluate("""()=>__game._ev(`(()=>{const o={};for(const L of ['zh','en','ja']){o[L]={};for(const id of BOSS_IDS){const seen=new Set(),a=[];const T=TAUNT[L][id]||{};for(const ev in T){if(!Array.isArray(T[ev]))continue;for(const s of T[ev]){if(!seen.has(s)){seen.add(s);a.push([s,ev])}}}o[L][id]=a}}return o})()`)""")
        await b.close()
    import re
    r = {L: {id: [s for s in a if re.search(r'\w', s[0])] for id, a in v.items()} for L, v in r.items()}  # drop lines with nothing to say (e.g. '……')
    json.dump(r, open(out, 'w'), ensure_ascii=False, indent=1)
    print({L: sum(len(v) for v in r[L].values()) for L in r})
asyncio.run(main())
