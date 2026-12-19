import re
s=open('index.html',encoding='utf-8').read()
i=s.find('QFEI37A2')
print('QFEI ctx:', repr(s[max(0,i-260):i+120]))
print()
for m in re.finditer(r'[^{}]*dre7-cover-wall[^{}]*\{[^}]*\}', s):
    print('RULE:', m.group(0)[:220].replace('\n',' '))
    print()
