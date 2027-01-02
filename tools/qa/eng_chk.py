#!/usr/bin/env python3
"""v506 ตัวคำนวณอิสระ ไม่ใช้โค้ดของโปรแกรม: อ่านผลจาก eng_dump.js แล้วคำนวณกำลังเองใหม่ทุกชิ้น
หน่วย กก. ซม. · std 1 = กฎกระทรวง 2566/วสท. · 2 = ACI 318-19   ใช้: python3 eng_chk.py dump.json"""
import json,sys,re,math
AB=lambda d:math.pi*(d/10)**2/4
def grp(s):                       # '2DB16+1DB12' -> [(n,d)]
    return [(int(a),int(b)) for a,b in re.findall(r'(\d+)\s*[DR]B\s*(\d+)',str(s or ''))]
def spac(s):
    m=re.search(r'(RB|DB)\s*(\d+)\s*@\s*([\d.]+)',str(s or '')); return (m[1],int(m[2]),float(m[3])*(100 if float(m[3])<1.5 else 1)) if m else None
def phiP(m): return dict(v=.85,c=.70,b=.90) if m['std']==1 else dict(v=.75,c=.65,b=.90)
def b1(fc): return max(.65,min(.85,.85-.05*(fc-280)/70))
ES=2.04e6
def flex(b,h,cov,fc,fy,bars,comp,m,ds):   # strain compatibility, bars tension [(y from comp face, As)]
    a,c=0,0; lo,hi=.1,h
    def N(c):
        s=.85*fc*b*b1(fc)*c
        for y,A in bars:
            e=.003*(y-c)/c; f=max(-fy,min(fy,ES*e)); s-=A*f+(.85*fc*A if y<b1(fc)*c else 0)*(1)
        return s
    for _ in range(60):
        c=(lo+hi)/2
        if N(c)>0: hi=c
        else: lo=c
    M=.85*fc*b*b1(fc)*c*(h/2-b1(fc)*c/2); dt=max(y for y,A in bars)
    for y,A in bars:
        e=.003*(y-c)/c; f=max(-fy,min(fy,ES*e)); M+=A*f*(y-h/2)+(-.85*fc*A*(h/2-y)*1 if y<b1(fc)*c else 0)
    return M/100,.003*(dt-c)/c
def pm_ratio(col,m):
    """ผิวปฏิสัมพันธ์สองแกนจริง: แบ่งคอนกรีตเป็นช่องเล็ก หมุนแกนสะเทิน"""
    import numpy as np
    b,h=col['b'],col['h'];fc,fy=m['fc'],m['fy'];P=phiP(m);ey=fy/ES
    n=24;xs=(np.arange(n)+.5)/n*b-b/2;ys=(np.arange(n)+.5)/n*h-h/2;X,Y=np.meshgrid(xs,ys);X=X.ravel();Y=Y.ravel();dA=b*h/n/n
    if col['circ']:
        k=(X/(b/2))**2+(Y/(h/2))**2<=1;X=X[k];Y=Y[k]
    bx=np.array(col['pos'],float);Ab=AB(col['db']);Ast=Ab*len(bx)
    Pmax=.80*P['c']*(.85*fc*(b*h-Ast)+fy*Ast); S=[]
    for th in np.linspace(0,math.pi/2,19):
        u=X*math.cos(th)+Y*math.sin(th);ub=bx[:,0]*math.cos(th)+bx[:,1]*math.sin(th);top=b/2*math.cos(th)+h/2*math.sin(th)
        D=2*top
        for c in list(np.linspace(.04,1.6,60)*D)+[2.5*D,5*D,20*D]:
            cc=(top-u)<b1(fc)*c;e=.003*(c-(top-ub))/c;f=np.clip(ES*e,-fy,fy)-np.where((top-ub)<b1(fc)*c,.85*fc,0)
            N=.85*fc*dA*cc.sum()+(f*Ab).sum();Mx=.85*fc*dA*(X*cc).sum()+(f*Ab*bx[:,0]).sum();My=.85*fc*dA*(Y*cc).sum()+(f*Ab*bx[:,1]).sum()
            et=-e.min();fi=P['c'] if et<=ey else P['b'] if et>=(ey+.003) else P['c']+(P['b']-P['c'])*(et-ey)/.003
            S.append((min(fi*N,Pmax),fi*Mx/100,fi*My/100))
    return S,Pmax
def col_check(col,m):
    import numpy as np
    S,Pm=pm_ratio(col,m);S=np.array(S);P=phiP(m);worst=0;wv=0
    b,h=col['b'],col['h'];cov=m.get('cover',{}) ;r=[]
    S19=S.reshape(19,-1,3)
    for Pu,M1,M2,V1,V2 in col['F']:     # M1=about local z (M33) M2 about y (M22)
        e0=Pu*(1.5+.03*min(b,h))/100 if Pu>0 else 0;sd=col.get('sway') or {}   # เยื้องศูนย์ต่ำสุด ตรวจทีละแกน (ACI 6.6.4.5.4)
        for (mx,my) in ((max(M1,Pu*(1.5+.03*b)/100 if Pu>0 else 0),M2),(M1,max(M2,Pu*(1.5+.03*h)/100 if Pu>0 else 0))):   # M1 ดัดตามความลึก b, M2 ตามความลึก h
            if Pu>Pm: worst=max(worst,Pu/Pm); continue
            pts=[]
            for t in range(19):
                q=S19[t];o=np.argsort(q[:,0]);p=q[o]
                # ค่าโมเมนต์ใหญ่สุดที่ Pu
                best=None
                for i in range(len(p)-1):
                    a,bb=p[i],p[i+1]
                    if a[0]<=Pu<=bb[0] and bb[0]>a[0]:
                        k=(Pu-a[0])/(bb[0]-a[0]);z=a+(bb-a)*k
                        if best is None or math.hypot(z[1],z[2])>math.hypot(best[1],best[2]): best=z
                if best is not None: pts.append((best[1],best[2]))
            if not pts: worst=max(worst,9);continue
            an=math.atan2(my,mx);R=math.hypot(mx,my);cap=None
            pts.sort(key=lambda z:math.atan2(z[1],z[0]))
            for i in range(len(pts)-1):
                a1,a2=math.atan2(pts[i][1],pts[i][0]),math.atan2(pts[i+1][1],pts[i+1][0])
                if a1-1e-9<=an<=a2+1e-9:
                    (x1,y1),(x2,y2)=pts[i],pts[i+1];D=math.cos(an)*(y2-y1)-math.sin(an)*(x2-x1)
                    cap=(x1*(y2-y1)-y1*(x2-x1))/D if abs(D)>1e-9 else math.hypot(x1,y1)
            if cap is None: cap=min(math.hypot(*pts[0]),math.hypot(*pts[-1]))
            worst=max(worst,R/max(cap,1e-9))
        for V,bw,D in ((V1,h,b),(V2,b,h)):
            d=D-6;Vc=.53*(1+max(0,Pu)/(140*b*h))*math.sqrt(m['fc'])*bw*d if Pu>=0 else max(0,.53*(1+Pu/(35*b*h)))*math.sqrt(m['fc'])*bw*d
            st=spac(col['stir']);fyt=(m.get('fys') or 2400) if st[0]=='RB' else m['fy'];Vn=P['v']*(Vc+2*AB(st[1])*fyt*d/st[2]);vn=max(globals().get('_vn',0),V/Vn);globals()['_vn']=vn
            wv=max(wv,V/(P['v']*Vc))
    return worst,wv
if __name__=='__main__':
    R=json.load(open(sys.argv[1]));bad=0
    for r in R:
        if r.get('err'): print(r['file'],r['err']);continue
        m=r['m'];P=phiP(m);print('='*100);print(r['file'],'std',m['std'],'ไม่ผ่านในโปรแกรม',r['fail'],'| eq' if m['eq'].get('on') else '')
        # คาน
        w=dict(f=0,v=0,et=9,rat=[]);B={k:[] for k in('M','V','et','Avmin','s','Asmin')};cv=3
        for b in r['beam']:
            sp=spac(b['stir']);ds=sp[1]/10 if sp else .6
            for face,Mu in(('bot',b['Mp']),('top',b['Mn'])):
                g=grp(b[face]);As=sum(n*AB(d) for n,d in g)
                if not g: continue
                db=max(d for n,d in g)/10;nn=sum(n for n,d in g);fit=max(2,int((b['b']-2*(cv+ds)+max(2.5,db))/(db+max(2.5,db))));d1=b['h']-cv-ds-db/2;L=[];k=nn
                lay=0
                while k>0: t=min(k,fit);L.append((d1-lay*(db+2.5),As*t/nn));k-=t;lay+=1
                Mn,et=flex(b['b'],b['h'],cv,m['fc'],m['fy'],L,None,m,ds);rr=Mu/(P['b']*Mn)
                if rr>1.03:B['M'].append((round(rr,2),b['id'],face,b[face],round(Mu),b['ok'],b['user']))
                if et<m['fy']/ES+.003 and b['ok'] and Mu>1:B['et'].append((round(et,4),b['id'],face,b[face]))
                Amn=max(14,.8*math.sqrt(m['fc']))/m['fy']*b['b']*d1
                if As<Amn*.98 and b['ok'] and As<1.33*Mu*100/(.9*m['fy']*.9*d1):B['Asmin'].append((round(As/Amn,2),b['id'],face))
            if sp:
                d=b['h']-cv-ds-.8;fyt=(m.get('fys') or 2400) if sp[0]=='RB' else m['fy'];Av=2*AB(sp[1]);Vc=.53*math.sqrt(m['fc'])*b['b']*d;rv=b['Vu']/(P['v']*(Vc+Av*fyt*d/sp[2]))
                if rv>1.02 and not b['Tu']:B['V'].append((round(rv,2),b['id'],b['stir'],b['ok']))
                am=max(.2*math.sqrt(m['fc']),3.5)*b['b']/fyt
                if Av/sp[2]<am*.99 and b['Vu']>P['v']*Vc/2 and b['ok']:B['Avmin'].append((round(Av/sp[2]/am,2),b['id'],b['stir'],f"{b['b']}x{b['h']}"))
                if sp[2]<5.1 and b['ok']:B['s'].append((b['id'],b['stir']))
        print('คาน',len(r['beam']),{k:(len(v),sorted(v,key=str)[-4:]) for k,v in B.items() if v})
        C=[];V=[];E=[];VN=[]
        seen={}
        for c in r['col']:
            if not c['pos']: continue
            globals()['_vn']=0;a,v=col_check(c,m);VN.append((round(_vn,2),c['id'],c['stir'],c['ok'])) if _vn>1.02 else 0;E.append((c['ratio'],a))
            if a>1.03 and c['ok']:C.append((round(a,2),round(c['ratio'],2),c['id'],f"{c['b']}x{c['h']}",f"{c['n']}DB{c['db']}",'sway' if c.get('sway') else ''))
            if v>.5:V.append((round(v,2),c['id'],f"{c['b']}x{c['h']}",c['stir'],c['ok']))
        q=[a/p for p,a in E if p>.3]
        print('เสา',len(E),'อิสระ/โปรแกรม เฉลี่ย %.3f ต่ำ %.3f สูง %.3f'%(sum(q)/max(1,len(q)),min(q or [0]),max(q or [0])),'ผ่านทั้งที่ควรไม่ผ่าน',len(C),sorted(C)[-5:],'| เฉือน >0.5φVc',len(V),sorted(V)[-4:],'| เกิน φVn',VN)
        T=[]
        for t in r['stair']:
            p=spac(t['all'].get('bar'));A=t['all']
            if p:
                fy=m.get('fys',2400) if p[0]=='RB' else m['fy'];As=AB(p[1])*100/p[2];h=t.get('t') or 15;d=h-2-p[1]/20;c=P['b']*As*fy*(d-As*fy/(.85*m['fc']*200))/100;mn=(.0025 if p[0]=='RB' else .0018)*100*h
                T.append((round(A['Mu']/c,2),round(As/mn,2),A['bar'],h,t['ok']))
        if T: print('บันได (แรง/กำลัง, เหล็ก/ขั้นต่ำ)',T)
        # แรงลม มยผ. 1311-50: p = Iw·q·Ce·Cg·Cp, q = ½ρ(T_F·V50)² · แรงเฉือนฐานจากหน้ารับลม
        W=m['wind']
        if W.get('on') and r['story']:
            V,T={'1':(25,1),'2':(27,1),'3':(29,1),'4A':(25,1.2),'4B':(25,1.08)}[str(W['zone'])];q=.5*1.25*(V*T)**2/9.81;ter='A' if W.get('coast') else W.get('terrain','A')
            Ce=lambda z:max(.7,.7*(max(z,.1)/12)**.3) if ter=='B' else max(.9,(max(z,.1)/10)**.2)
            Z=[x['z'] for x in r['story']];H=max(Z);e=r['ext'];dif=0
            for k,x in enumerate(r['story']):
                p=q*W['Cg']*W['Iw']*(Ce(x['z'])*W['Cpw']-Ce(H/2)*W['Cpl'])
                if x['z']>.5: dif=max(dif,abs(p-x['p'])/p)
            print('ลม: q = %.1f กก./ตร.ม. ต่างจากโปรแกรมมากสุด %.1f%%  Vx %.1f ตัน'%(q,dif*100,sum(x['WX'] for x in r['story'])/1000))
        E=r.get('eqP') or {}
        if m['eq'].get('on') and E.get('method')=='dpt':
            FA={'D':[1.6,1.4,1.2,1.1,1.0],'C':[1.2,1.2,1.1,1,1],'E':[2.5,1.7,1.2,.9,.9]};FV={'D':[2.4,2,1.8,1.6,1.5],'C':[1.7,1.6,1.5,1.4,1.3],'E':[3.5,3.2,2.8,2.4,2.4]}
            def ip(t,xs,x):
                if x<=xs[0]: return t[0]
                for i in range(4):
                    if x<=xs[i+1]: return t[i]+(t[i+1]-t[i])*(x-xs[i])/(xs[i+1]-xs[i])
                return t[4]
            S=E['site'];SDS=2/3*ip(FA[S],[.25,.5,.75,1,1.25],E['Ss'])*E['Ss'];SD1=2/3*ip(FV[S],[.1,.2,.3,.4,.5],E['S1'])*E['S1'];Tn=E['T']
            Sa=(SDS if Tn<=.2 else SDS+(SD1-SDS)*(Tn-.2)/.8 if Tn<1 else SD1/Tn) if SD1>SDS else (SDS if Tn<=SD1/SDS else SD1/Tn);Cs=max(.01,Sa*E['I']/E['R']);w=[x['W'] for x in r['story']];print('แผ่นดินไหว: SDS %.3f SD1 %.3f T %.2f Cs %.4f (โปรแกรม %.4f) R %s · V %.1f ตัน (โปรแกรม %.1f) · ผลรวมแรงชั้น %.1f'%(SDS,SD1,Tn,Cs,E['Cs'],E['R'],Cs*sum(w)/1000,r['Vb']/1000,sum(x['E'] for x in r['story'])/1000))
        # เหล็กรูปพรรณ: ขอบเขต λ และแรงอัดตรวจจาก det
        F=[]
        for f in r['foot']:
            if f['np'] or not f['c'] or f['wall'] or f['tie']: continue
            cx,cy=f['c'];B,L,h=f['Bx']*100,f['By']*100,f['h'];d=h-7.5-1.6
            Ps=max(q[2] for q in f['RS']);Pu=max(q[2] for q in f['RU']);qu=Pu/(B*L);b0=2*(cx+d)+2*(cy+d);be=max(cx,cy)/min(cx,cy);vc=min(1.06,.53*(1+2/be),.265*(40*d/b0+2))*math.sqrt(m['fc']);vu=qu*(B*L-(cx+d)*(cy+d))/(b0*d)
            q=lambda v:v['n']*AB(v['d']);As=q(f['bx']);Ay=q(f['by']);Mx=qu*L*((B-cx)/2)**2/2/100;My=qu*B*((L-cy)/2)**2/2/100
            cap=lambda As,w:.9*As*m['fy']*(d-As*m['fy']/(1.7*m['fc']*w))/100
            F.append((round(vu/(P['v']*vc),2),round(max(Mx/cap(As,L),My/cap(Ay,B)),2),f['i'],f"{cx:.0f}x{cy:.0f}",f"{B:.0f}x{L:.0f}x{h}",f['ok'],round(Ps/(B*L/1e4)/1000,1)))
        if F: print('ฐานแผ่ (ทะลุ, ดัด)',len(F),sorted(F)[-4:],'ดัดสูงสุด',max(x[1] or 0 for x in F))
        S=[]
        for s in r['slab']:
            if s['cant']: continue
            for bar,Ms in((s['barS'],s['Ms']),(s['barL'],s['Ml'])):
                p=spac(bar)
                if not p or Ms is None: continue
                Mu=max(abs(x) for x in (Ms if isinstance(Ms,list) else list(Ms.values()) if isinstance(Ms,dict) else [Ms]));fy=m.get('fys',2400) if p[0]=='RB' else m['fy'];As=AB(p[1])*100/p[2];d=s['t']-2-p[1]/20;a=As*fy/(.85*m['fc']*100);c=P['b']*As*fy*(d-a/2)/100;mn=.0025*100*s['t'] if p[0]=='RB' else .0018*100*s['t']*max(1,4200/fy if fy>=4200 else 1)
                if Mu/c>1.02 or As<mn*.98:S.append((round(Mu/c,2),round(As/mn,2),s['id'],bar,s['ok']))
        print('พื้น',len(r['slab']),'ไม่พอ',len(S),sorted(S)[-5:])
