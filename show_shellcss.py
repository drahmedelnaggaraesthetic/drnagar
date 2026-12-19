s=open('index.html',encoding='utf-8').read()
i=s.find('<style id="h7-shell-css">'); j=s.find('</style>', i)
print(s[i:j])
