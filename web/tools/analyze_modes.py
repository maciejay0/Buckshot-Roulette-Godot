"""Summarize sim_modes.py output: clear rate by difficulty/style/cursed, gun mods, deaths by demon, curses, route nodes.
Usage: python web/tools/analyze_modes.py out.json [more.json ...]
"""
import json, sys
from collections import defaultdict
r=[]
for f in sys.argv[1:]: r+=json.load(open(f))
r=[x for x in r if x.get('kind','camp')!='endless']
def clear(x): return x.get('win') or x.get('pale') or (x['stage']>=6)
g=defaultdict(list)
for x in r: g[(x['diff'], x['style'], bool(x.get('curses')))].append(x)
print('diff style cursed  n  clear%  pale-reached pale-win')
for k,v in sorted(g.items()):
    c=sum(1 for x in v if clear(x)); pr=sum(1 for x in v if x['stage']>=6); pw=sum(1 for x in v if x.get('pale'))
    print(k, len(v), round(100*c/len(v)), pr, pw)
for key in ['gunmod']:
    gg=defaultdict(list)
    for x in r:
        if x['diff']=='normal': gg[x.get(key)].append(clear(x))
    print(key, {k:(len(v), round(100*sum(v)/len(v))) for k,v in gg.items()})
# death bosses
db=defaultdict(int)
for x in r:
    if not clear(x): db[x.get('boss')]+=1
print('deaths by boss', dict(db))
# curses held
cc=defaultdict(list)
for x in r:
    for c in x.get('curses',[]): cc[c].append(clear(x))
print('curses', {k:(len(v), round(100*sum(v)/len(v))) for k,v in cc.items()})
# route node usage
nodes=defaultdict(int)
for x in r:
    for n in x.get('path',[]): nodes[n]+=1
print('nodes', dict(nodes))
