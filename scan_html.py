import re
for f in ('index.html','en/index.html'):
    s=open(f,encoding='utf-8').read()
    print('==',f,'len',len(s))
    for kw in ('dre-hero','dre5-hero','h7-shell','dre7-cover-wall','QFEI37A2','display:none!important'):
        idx=[m.start() for m in re.finditer(re.escape(kw), s)]
        print('  ',kw,'count',len(idx), idx[:8])
