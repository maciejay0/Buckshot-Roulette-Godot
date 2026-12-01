"""Summarise bigsim.py output: clear rate by difficulty/style, per-stage win rate, fates, relics."""
import json, sys, collections
R=json.load(open(sys.argv[1]))
pve=[r for r in R if r.get('mode')=='pve']
def rate(rs): 
    n=len(rs); w=sum(1 for r in rs if r.get('win')); return w,n,(100*w/n if n else 0)
print("== overall by diff/style ==")
g=collections.defaultdict(list)
for r in pve: g[(r.get('diff'),r.get('style'))].append(r)
for k in sorted(g, key=lambda x:(str(x[0]),str(x[1]))):
    w,n,p=rate(g[k]); 
    reach={s:sum(1 for r in g[k] if r['stage']>=s) for s in range(1,6)}
    sw=[ (100*(reach.get(s+1,0) if s<5 else w)/reach[s]) if reach[s] else 0 for s in range(1,6)]
    lb=collections.Counter(r.get('boss') for r in g[k] if not r.get('win'))
    print(f"{k[0]:6} {k[1]:5} clear {p:5.1f}% ({w}/{n})  stage-win {' '.join(f'{x:.0f}' for x in sw)}  losses {dict(lb.most_common(6))}")
# fate by diff (base+styles pooled)
print("\n== fate clear rate (normal+hard pooled, all styles) ==")
for d in ('easy','normal','hard'):
    f=collections.defaultdict(list)
    for r in pve:
        if r.get('diff')==d: f[r.get('fate')].append(r)
    base=rate([r for r in pve if r.get('diff')==d])[2]
    print(d, f"base {base:.1f}%", '  '.join(f"{k}:{rate(v)[2]:.0f}%({len(v)})" for k,v in sorted(f.items(), key=lambda kv:-rate(kv[1])[2])))
# relic effect: among runs that reached stage 3, compare clear rate with relic acquired at stage<=2 vs without
print("\n== relic: clear rate of runs that reached stage 3, owning relic from stage 1-2 vs not (normal+hard) ==")
rows=[]
for d in ('normal','hard'):
    rs=[r for r in pve if r.get('diff')==d and r['stage']>=3]
    base=rate(rs)[2]
    ids=set(k for r in rs for k in (r.get('relAt') or {}))
    for i in ids:
        has=[r for r in rs if (r.get('relAt') or {}).get(i,9)<=2]
        if len(has)<25: continue
        no=[r for r in rs if i not in (r.get('relAt') or {})]
        rows.append((d,i,rate(has)[2],len(has),rate(no)[2],base))
for d in ('normal','hard'):
    sub=sorted([x for x in rows if x[0]==d], key=lambda x:-(x[2]-x[4]))
    print(d)
    for x in sub[:8]: print(f"  + {x[1]:10} with {x[2]:5.1f}% (n={x[3]})  without {x[4]:5.1f}%  diff {x[2]-x[4]:+.1f}")
    for x in sub[-5:]: print(f"  - {x[1]:10} with {x[2]:5.1f}% (n={x[3]})  without {x[4]:5.1f}%  diff {x[2]-x[4]:+.1f}")
