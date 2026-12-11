import json, re, wave, numpy as np, sys
def syl(path):
    with wave.open(path) as w: sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    fr=sr//100; m=len(x)//fr
    if m<5: return 0
    e=np.sqrt((x[:m*fr].reshape(m,fr)**2).mean(1)); e=np.convolve(e,np.ones(5)/5,'same'); db=20*np.log10(e+1e-6)
    top=db.max(); n=0; last=-99; i=1
    while i<m-1:
        if db[i]>=db[i-1] and db[i]>=db[i+1] and db[i]>top-22:
            lo=min(db[max(0,i-12):i].min(), db[i+1:i+13].min() if i+1<m else db[i])
            if db[i]-lo>3.5 and i-last>=11: n+=1; last=i
        i+=1
    return n
if __name__=='__main__':
    sp=json.load(open(sys.argv[1])); root=sys.argv[2]
    by={}
    for k,v in sp.items():
        n=len(re.sub(r'[\W_\d]','',v['text'])); s=syl(f'{root}/{k}.wav'); by.setdefault(v['boss'],[]).append((n,s,v['text']))
    for b,a in by.items():
        err=np.mean([abs(n-s)/max(n,1) for n,s,_ in a]); corr=np.corrcoef([n for n,_,_ in a],[s for _,s,_ in a])[0,1]
        print(b, 'rel err %.2f corr %.2f'%(err,corr))
