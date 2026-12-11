import json, re, sys, shutil, numpy as np
import split_whole
from sylcheck import syl
src=open('split_whole.py').read(); i=src.index('    def weight(t):'); j=src.index('    chars = np.array')
fn='\n'.join(l[4:] for l in src[i:j].split('\n'))
def wfun(L):
    ns={'re':re,'L':L}; exec(fn, ns); return ns['weight']
for L in sys.argv[1:]:
    out=f'/tmp/vo_split_{L}'; shutil.rmtree(out, ignore_errors=True); W=wfun(L)
    for b in ['butcher','gambler','doctor','tactician','digger','collector','dealer','mimic','pale']:
        split_whole.run('lines_ev.json', L, f'/tmp/vo_enja/wav/{L}_{b}.wav', b, out)
    sp=json.load(open(f'{out}/manifest.json')); by={}
    for k,v in sorted(sp.items()): by.setdefault(v['boss'],[]).append((W(v['text']), syl(f'{out}/{k}.wav'), v['ratio']))
    res=[]
    for b,a in by.items():
        n=np.array([x for x,_,_ in a]); s=np.array([y for _,y,_ in a]); r=np.array([z for _,_,z in a])
        bad=sum(1 for i in range(len(n)-7) if np.corrcoef(n[i:i+8],s[i:i+8])[0,1]<0.3)
        res.append(f'{b[:4]} {np.corrcoef(n,s)[0,1]:.2f}/sh{max(np.corrcoef(n[1:],s[:-1])[0,1],np.corrcoef(n[:-1],s[1:])[0,1]):.2f}/w{bad}/r{r.min():.1f}-{r.max():.1f}')
    print(L, ' '.join(res))
