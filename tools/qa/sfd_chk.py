import json,sys,numpy as np,math
from Pynite import FEModel3D
def run(n):
    d=json.load(open(n+'.json'));m=FEModel3D()
    N=d['nodes'];T=lambda v:(v[0],v[2],-v[1])
    used=set(x for e in d['els'] for x in(e['a'],e['b']))
    for i in used: m.add_node(f'N{i}',*T(N[i]))
    for i in used:
        fx=N[i][3]
        if not fx: continue
        S=[False]*6
        if fx=='fixed':S=[True]*6
        elif fx=='pinned':S=[True]*3+[False]*3
        elif fx.startswith('rel'):S=[str(k) not in fx[3:] for k in range(6)]
        # DX DY DZ RX RY RZ (Y ขึ้น): x->X, y->-Z, z->Y
        m.def_support(f'N{i}',S[0],S[2],S[1],S[3],S[5],S[4])
    mats={};flip={}
    for q,e in enumerate(d['els']):
        p=e['p'];k=f"{p['E']:.6g}"
        if k not in mats: mats[k]=1;m.add_material(k,p['E'],p['G'],.2,0)
        m.add_section(f'S{q}',p['A'],p['Iy'],p['Iz'],p['J']);m.add_member(f'M{q}',f"N{e['a']}",f"N{e['b']}",k,f'S{q}')
        pm=m.members[f'M{q}'];
    nb=0;Ec=15100*math.sqrt(d['fc'])*1e4;m.add_material('br',Ec,Ec/2.4,.2,0);m.add_section('br',.5,1e-9,1e-9,1e-9)
    for a,b in d['br']:
        if a!=b: m.add_member(f'B{nb}',f'N{a}',f'N{b}','br','br');nb+=1
    # แกนท้องถิ่น: ใช้ rotation ให้ตรงกับของโปรแกรม
    def loc(e):
        X=np.array(T(e['R'][0]));dy=np.array(T(e['R'][1]));return X,dy
    for q,e in enumerate(d['els']):
        pm=m.members[f'M{q}'];Tm=pm.T()[:3,:3];X,dy=loc(e)
        assert np.dot(Tm[0],X)>.999999
        a=math.degrees(math.atan2(np.dot(dy,Tm[2]),np.dot(dy,Tm[1])));
        if abs(a)>1e-7:
            for sg in(1,-1):
                pm.rotation=sg*a
                if np.dot(pm.T()[1,:3],dy)>.999999: break
            else: raise Exception('rot')
        r=e['rel']
        if r:
            i=bool(r.get('i')) and e['t0']<1e-9;j=bool(r.get('j')) and e['t1']>1-1e-9
            m.def_releases(f'M{q}',Ryi=i,Rzi=i,Ryj=j,Rzj=j)
    for c,L in d['ld'].items():
        for q,segs in L['el'].items():
            R=np.array(d['els'][int(q)]['R']);ln=d['els'][int(q)]['L']
            for s in segs:
                w=R@np.array(s['dir'],float)
                if s['x2']-s['x1']<1e-9: continue
                for k,nm in enumerate(('Fx','Fy','Fz')):
                    if abs(w[k])>1e-12 and (s['w1'] or s['w2']): m.add_member_dist_load(f'M{q}',nm,s['w1']*w[k],s['w2']*w[k],max(0,s['x1']),min(ln,s['x2']),c)
                if s.get('tq'):
                    t=float(R[0]@np.array(s['tq'],float));K=40;h=(s['x2']-s['x1'])/K
                    if t:
                        for i in range(K): m.add_member_pt_load(f'M{q}','Mx',t*h,s['x1']+h*(i+.5),c)
        for i,f in L['nd'].items():
            if int(i) not in used: continue
            for nm,v in zip(('FX','FY','FZ','MX','MY','MZ'),(f[0],f[2],-f[1],f[3],f[5],-f[4])):
                if v: m.add_node_load(f'N{i}',nm,v,c)
    rc=set(x for e in d['els'] if e['kind']!='S' for x in(e['a'],e['b']))
    mass={}
    for q,segs in d['ld']['D']['el'].items():
        e=d['els'][int(q)];P=sum((g['w1']+g['w2'])/2*(g['x2']-g['x1']) for g in segs)
        for k in(e['a'],e['b']): mass[k]=mass.get(k,0)+P/2
    for i,f in d['ld']['D']['nd'].items(): mass[int(i)]=mass.get(int(i),0)-f[2]
    for st in d['story']:
        lv=[i for i in used if N[i][3]!='fixed' and abs(N[i][2]-st['z'])<6e-4];t=[i for i in lv if i in rc] or lv
        for i in t:
            for c,nm,v in(('WX','FX',st['WX']),('WY','FZ',-st['WY'])):
                if v: m.add_node_load(f'N{i}',nm,v/len(t),c)
        # v506: แผ่นดินไหวที่จุดศูนย์กลางมวล + บิดโดยบังเอิญ 5%
        if st['E'] and t:
            w=[max(0,mass.get(i,0)) for i in t];sw=sum(w);x=np.array([N[i][0] for i in t]);y=np.array([N[i][1] for i in t]);X0,Y0=x-x.mean(),y-y.mean();J=(X0**2+Y0**2).sum()
            for j,i in enumerate(t):
                f=st['E']*(w[j]/sw if sw else 1/len(t));m.add_node_load(f'N{i}','FX',f,'EX');m.add_node_load(f'N{i}','FZ',-f,'EY')
                if J>1e-6:
                    for c,Lg in(('TX',np.ptp(y)),('TY',np.ptp(x))):
                        Tt=st['E']*.05*Lg/J;m.add_node_load(f'N{i}','FX',-Tt*Y0[j],c);m.add_node_load(f'N{i}','FZ',-Tt*X0[j],c)
    for i,c in enumerate(d['cs']): m.add_load_combo(f'C{i}',c['f'])
    m.analyze(check_statics=False,sparse=True)
    mxM=mxV=mxP=0;D={'Mz':(0,),'Vy':(0,),'P':(0,)};cnt=0
    for ci,_ in enumerate(d['cs']):
        C=f'C{ci}'
        for q,e in enumerate(d['els']):
            pm=m.members[f'M{q}']
            for x,P,Vy,Vz,Tq,Mz,My in d['d'][ci][q]:
                xx=min(max(x,1e-6),e['L']-1e-6)
                sg=(1,1,1)
                a=(pm.moment('Mz',xx,C),pm.shear('Fy',xx,C),pm.axial(xx,C))
                yield ci,q,e,x,(Mz,Vy,P),a
for n in sys.argv[1:]:
    R=list(run(n));me=np.array([r[4] for r in R]);py=np.array([r[5] for r in R])
    print('==',n,'จุดเทียบ',len(R))
    for k,nm in enumerate(('M','V','P')):
        s=1 if np.abs(me[:,k]-py[:,k]).sum()<np.abs(me[:,k]+py[:,k]).sum() else -1
        dd=np.abs(me[:,k]-s*py[:,k]);i=dd.argmax();r=R[i];print(nm,'เครื่องหมาย',s,'ค่ามากสุด',round(np.abs(me[:,k]).max(),1),'ต่างมากสุด',round(dd[i],3),'ที่',r[2]['id'],r[2]['kind'],'x',round(r[3],2),'combo',r[0],me[i,k],py[i,k])
