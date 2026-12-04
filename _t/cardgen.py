css='''html,body{margin:0;height:100%;background:radial-gradient(120% 90% at 30% 20%,#1a140b,#0b0805)}
.th{position:absolute;left:58px;top:0;width:1px;background:linear-gradient(180deg,rgba(211,175,109,0),#d3af6d 25%,#d3af6d)}
.pin{position:absolute;left:55px;width:7px;height:7px;border-radius:50%;border:1px solid #d3af6d;box-sizing:border-box;background:#0b0805}
.card{position:absolute;left:8px;width:100px;height:134px;box-sizing:border-box;background:#110d08;border:1px solid #d3af6d;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.ar .t{font:500 17px/1.2 "Plex Arabic Display","Cairo",serif;color:#e0bf80}
.ar .s{font:400 9.5px/1.4 "Cairo",sans-serif;color:#a8977a}
.en .k{font:500 7.5px/1 "GT America","Helvetica Neue",Arial,sans-serif;letter-spacing:.34em;color:#d3af6d;text-transform:uppercase;padding-left:.34em}
.en .t{font:400 25px/1 "Season Mix","GT America",Georgia,serif;color:#ead3a0;margin-top:9px;letter-spacing:.04em}
.en .s{font:500 6.5px/1 "GT America","Helvetica Neue",Arial,sans-serif;letter-spacing:.3em;color:#9d8d70;text-transform:uppercase;padding-left:.3em}
.rule{width:22px;height:1px;background:#d3af6d;margin:11px 0 10px;opacity:.9}
.ph{position:absolute;left:8px;width:150px;transform-origin:75px 0;transform:rotate(-5deg)}
.ph img{display:block;width:150px}
'''
def card(lang):
    if lang=='ar':
        inner='<div class="t">رسالة 2027</div><div class="rule"></div><div class="s">المسها لتفتحها</div>'
    else:
        inner='<div class="k">Letter</div><div class="t">2027</div><div class="rule"></div><div class="s">Tap to open</div>'
    return f'<!doctype html><meta charset=utf-8><link rel=stylesheet href="/main.css"><style>{css}</style><body dir="{"rtl" if lang=="ar" else "ltr"}"><div class="th" style="height:80px"></div><div class="pin" style="top:77px"></div><div class="card {lang}" style="top:84px">{inner}</div>'
def photo(lang):
    return f'<!doctype html><meta charset=utf-8><style>{css}</style><body><div class="th" style="height:84px"></div><div class="pin" style="top:81px"></div><div class="ph" style="top:86px;left:8px;transform-origin:50px 0"><img src="box_cut.png"></div>'
for l in ['ar','en']:
    open(f'C_{l}.html','w',encoding='utf-8').write(card(l))
open('P.html','w',encoding='utf-8').write(photo('ar'))
