import re
s=open('index.html',encoding='utf-8').read()
i=s.find('.dre-hero,.dre5-hero{display:none')
print('hide rule at', i)
if i>0:
    print(repr(s[max(0,i-300):i+200]))
print()
j=s.find('QFEI37A2.webp","assets/')
print('asset array ctx:', repr(s[max(0,j-400):j+200]) if j>0 else 'none')
print()
k=s.find('<div class="dre7-cover-wall"')
print('shell wall at', k)
print(repr(s[k-120:k+420]) if k>0 else '')
