import json,sys,os,shutil,filecmp
s,go=sys.argv[1],len(sys.argv)>2; B='/home/user/cinema-deck-studio/'; A=B+f'out/model/{s}/'; X=B+'skill/cinema-deck/examples/bridges/'
a=json.load(open(A+'topic.json')); raw=open(X+'topic.json').read(); b=json.loads(raw)
print('sequence',json.dumps(a['sequence'])[:200]); 
for k in ('scenes','board'):
    o,n=b[k][s],a[k][s]
    for q in sorted(set(o)|set(n)):
        if json.dumps(o.get(q))!=json.dumps(n.get(q)): print(k,q,'\n  OLD',json.dumps(o.get(q),ensure_ascii=False)[:700],'\n  NEW',json.dumps(n.get(q),ensure_ascii=False)[:700])
ca=json.load(open(A+'models/credits.json')); cb=json.load(open(X+'models/credits.json')); print('credits',type(ca).__name__,len(ca),len(cb))
src=open(A+f'scenes/{s}.js').read()
for d in ('models','sounds'):
    for f in sorted(os.listdir(A+d)):
        if f=='credits.json': continue
        t=X+d+'/'+f; st='new' if not os.path.exists(t) else 'same' if filecmp.cmp(A+d+'/'+f,t,False) else 'CONFLICT'
        used=f.split('.')[0] in src or f.split('.')[0] in json.dumps(a['scenes'][s])
        if st!='same' or not used: print(d,f,st,os.path.getsize(A+d+'/'+f)//1024,'kB','used' if used else 'not used')
        if go and st=='new' and used: shutil.copy(A+d+'/'+f,t)
if go:
    b['scenes'][s]=a['scenes'][s]; b['board'][s]=a['board'][s]
    ind=len(raw.split('\n')[1])-len(raw.split('\n')[1].lstrip()); open(X+'topic.json','w').write(json.dumps(b,ensure_ascii=False,indent=ind or None)+('\n' if raw.endswith('\n') else ''))
    shutil.copy(A+f'scenes/{s}.js',X+f'scenes/{s}.js'); shutil.copy(A+f'script/{s}.md',X+f'script/{s}.md')
    if os.path.exists(A+f'script/{s}.gaps.md'): shutil.copy(A+f'script/{s}.gaps.md',X+f'script/{s}.gaps.md')
