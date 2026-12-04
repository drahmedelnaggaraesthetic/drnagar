import math
def wax(cx,cy,r,n=11,amp=.9):
    pts=[]
    for i in range(n*4):
        a=2*math.pi*i/(n*4)
        rr=r+amp*math.sin(a*n)*0.6+0.35*math.sin(a*3+1)
        pts.append((cx+rr*math.cos(a),cy+rr*math.sin(a)))
    d='M%.2f %.2f'%pts[0]
    for x,y in pts[1:]: d+=' L%.2f %.2f'%(x,y)
    return d+'Z'
gold='<linearGradient id="gGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f3dda5"/><stop offset=".5" stop-color="#c9a24b"/><stop offset="1" stop-color="#8f6f30"/></linearGradient>'
def chain(L):
    out='<svg width="14" height="%d" viewBox="0 0 14 %d" style="position:absolute;left:0;top:0;overflow:visible"><defs>%s</defs>'%(L,L,gold)
    y=0;i=0
    while y<L-6:
        if i%2==0: out+='<ellipse cx="7" cy="%.1f" rx="2.5" ry="4.6" fill="none" stroke="url(#gGold)" stroke-width="1.15"/>'%(y+4.6)
        else: out+='<ellipse cx="7" cy="%.1f" rx="1" ry="4.6" fill="url(#gGold)"/>'%(y+4.6)
        y+=7.4;i+=1
    return out+'</svg>'
A='''<svg width="88" height="96" viewBox="0 0 104 114" style="display:block;overflow:visible"><defs>
<linearGradient id="gBody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cb8450"/><stop offset=".55" stop-color="#b46b3b"/><stop offset="1" stop-color="#97542b"/></linearGradient>
<linearGradient id="gSide" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".14" stop-opacity="0"/><stop offset=".86" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<linearGradient id="gLid" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e29863"/><stop offset="1" stop-color="#c47843"/></linearGradient>
<linearGradient id="gRib" x1="0" x2="1"><stop offset="0" stop-color="#e3d6b9"/><stop offset=".28" stop-color="#f8f0de"/><stop offset=".62" stop-color="#f3e9d3"/><stop offset="1" stop-color="#decfae"/></linearGradient>
<linearGradient id="gPaper" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset="1" stop-color="#e9dbbf"/></linearGradient>
<linearGradient id="gUnder" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a1a08" stop-opacity="0"/><stop offset="1" stop-color="#3a1a08" stop-opacity=".38"/></linearGradient>
<linearGradient id="gCast" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2e1305" stop-opacity=".5"/><stop offset="1" stop-color="#2e1305" stop-opacity="0"/></linearGradient>
<radialGradient id="gSeal" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#e29562"/><stop offset=".55" stop-color="#b86a3b"/><stop offset="1" stop-color="#85451f"/></radialGradient>
<filter id="fb" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2.4"/></filter>
<clipPath id="cb"><rect x="9" y="56" width="86" height="57" rx="6"/></clipPath></defs>
<ellipse cx="54" cy="112" rx="38" ry="3.6" fill="#000" opacity=".5" filter="url(#fb)"/>
<circle cx="7" cy="40" r="1.5" fill="#f4e3b0" opacity=".85"/><circle cx="99" cy="33" r="1.8" fill="#f4e3b0" opacity=".85"/><circle cx="92" cy="60" r="1.3" fill="#f4e3b0" opacity=".7"/>
<g transform="rotate(-7 52 40)"><rect x="25" y="3" width="54" height="64" rx="5.5" fill="url(#gPaper)"/><rect x="25.6" y="3.6" width="52.8" height="1" rx=".5" fill="#fff" opacity=".7"/>
<text x="52" y="23" text-anchor="middle" font-family="Cairo,Tajawal,system-ui,sans-serif" font-weight="700" font-size="10.5" fill="#9b5a35">LTRTXT</text>
<rect x="33" y="31" width="30" height="2.4" rx="1.2" fill="#d99a70"/><rect x="35" y="38" width="22" height="2" rx="1" fill="#d9ccaa"/>
<circle cx="66.5" cy="38.5" r="5.6" fill="#000" opacity=".25" filter="url(#fb)"/><path d="@@W@@" fill="url(#gSeal)"/><circle cx="66.5" cy="38.5" r="3.1" fill="none" stroke="#f0b98c" stroke-opacity=".45" stroke-width=".7"/><circle cx="65" cy="36.8" r="1.1" fill="#fff" opacity=".35"/></g>
<rect x="9" y="56" width="86" height="57" rx="6" fill="url(#gBody)"/>
<rect x="9" y="56" width="86" height="57" rx="6" fill="url(#gSide)"/>
<rect x="9" y="102" width="86" height="11" fill="url(#gUnder)" clip-path="url(#cb)"/>
<rect x="44" y="56" width="16" height="57" fill="url(#gRib)" clip-path="url(#cb)"/>
<path d="M49 58C48 76 50 92 49 112M55.5 58C56.5 78 54.5 94 55.5 112" stroke="#b9a67f" stroke-opacity=".28" stroke-width=".7" fill="none"/>
<rect x="9" y="56" width="86" height="8" fill="url(#gCast)" clip-path="url(#cb)"/>
<g transform="rotate(-11 52 54)"><rect x="4" y="54" width="96" height="6" rx="3" fill="#86481f"/><rect x="2" y="42" width="100" height="18" rx="6" fill="url(#gLid)"/><rect x="6" y="42.6" width="92" height="1.3" rx=".65" fill="#ffe6c8" opacity=".6"/><rect x="2" y="55" width="100" height="5" rx="2.5" fill="#000" opacity=".1"/>
<rect x="44" y="42" width="16" height="18" fill="url(#gRib)"/><rect x="44" y="42.6" width="16" height="1.2" fill="#fff" opacity=".7"/><path d="M49 43C48.5 49 49.5 54 49 59M55.5 43C56 49 55 54 55.5 59" stroke="#b9a67f" stroke-opacity=".3" stroke-width=".6" fill="none"/></g></svg>'''.replace('@@W@@',wax(66.5,38.5,5))
env='''<svg width="92" height="76" viewBox="0 0 92 76" style="display:block;overflow:visible"><defs>
<linearGradient id="eP" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset="1" stop-color="#e8dabd"/></linearGradient>
<linearGradient id="eF" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6eedb"/><stop offset="1" stop-color="#e2d3b3"/></linearGradient>
<radialGradient id="gSeal" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#e29562"/><stop offset=".55" stop-color="#b86a3b"/><stop offset="1" stop-color="#85451f"/></radialGradient>
<filter id="fb" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
<g transform="rotate(9 6 2)">
<rect x="6" y="6" width="74" height="52" rx="4" fill="#000" opacity=".4" filter="url(#fb)" transform="translate(2 5)"/>
<rect x="6" y="2" width="74" height="52" rx="4" fill="url(#eP)"/>
<path d="M6.5 53L33 28M79.5 53L53 28" stroke="#8a7348" stroke-opacity=".16" stroke-width=".8" fill="none"/>
<path d="M10 2H76Q81 2 80 6L45 33Q43 34.5 41 33L6 6Q5 2 10 2Z" fill="url(#eF)"/>
<path d="M6 6L41 33Q43 34.5 45 33L80 6" stroke="#9b8559" stroke-opacity=".28" stroke-width=".8" fill="none"/>
<rect x="8" y="2.6" width="70" height="1" rx=".5" fill="#fff" opacity=".7"/>
<circle cx="43" cy="35" r="10" fill="#000" opacity=".3" filter="url(#fb)" transform="translate(1 2)"/>
<path d="@@W@@" fill="url(#gSeal)"/><circle cx="43" cy="34" r="5.6" fill="none" stroke="#f0b98c" stroke-opacity=".45" stroke-width=".8"/><path d="M40 29.5Q43 27.8 46 29.5" stroke="#fff" stroke-opacity=".4" stroke-width="1" fill="none" stroke-linecap="round"/>
</g></svg>'''.replace('@@W@@',wax(43,34,8.4,13,.9))
css='''html,body{margin:0;background:radial-gradient(120% 90% at 30% 20%,#1a140b,#0b0805);height:100%}
.w{position:absolute;left:8px;top:0}
.tag{margin:6px 0 0 -2px;padding:7px 14px 8px;border-radius:16px;background:linear-gradient(180deg,#cf7d4c,#b6693e);color:#fff;white-space:nowrap;text-align:center;display:inline-block;direction:rtl}
.tag b{display:block;font:700 12.5px/1.3 Cairo,sans-serif}.tag i{display:block;font:500 9.5px/1.4 Cairo,sans-serif;font-style:normal;color:#f6e3d2;margin-top:2px}'''
def page(name,obj,L=70,CL=None):
    h='<!doctype html><meta charset=utf-8><meta name=viewport content="width=390"><style>@@C@@</style><div class=w><div style="position:relative;height:@@L@@px;width:14px">@@CH@@</div><div style="position:relative;z-index:1;margin-left:-3px;margin-top:@@M@@px">@@O@@</div><div class=tag><b>لديك هدية</b><i>المسها لتفتحها</i></div></div>'
    h=h.replace('@@C@@',css).replace('@@CH@@',chain(CL or L)).replace('@@L@@',str(L)).replace('@@M@@','-3').replace('@@O@@',obj)
    open(name,'w',encoding='utf-8').write(h)
page('A.html',A.replace('LTRTXT','رسالة 2027'),L=62,CL=112)
page('B.html',env,L=72)
