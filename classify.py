import re
s=open('index.html',encoding='utf-8').read()
# map style regions
styles=[(m.start(), m.end()) for m in re.finditer(r'<style[^>]*>.*?</style>', s, re.S)]
def in_style(i):
    return any(a<=i<b for a,b in styles)
for kw in ('dre-hero','dre5-hero','dre7-cover-wall','QFEI37A2'):
    print('==',kw)
    for m in re.finditer(re.escape(kw), s):
        i=m.start()
        ctx=s[max(0,i-60):i+60].replace('\n',' ')
        print(('  CSS ' if in_style(i) else '  HTML'), ctx[:120])
