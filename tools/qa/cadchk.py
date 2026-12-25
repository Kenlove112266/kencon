# python3 cadchk.py *.dxf — เปิดไฟล์ด้วย ezdxf ตรวจโครงสร้าง DXF (audit) · Layout ครบทุกแผ่น · ทุกเส้นอยู่ในกรอบแผ่น · เลเยอร์มีจริง
import sys,ezdxf,collections
bad=0
for f in sys.argv[1:]:
    d=ezdxf.readfile(f);a=d.audit();m=d.modelspace();L=[l for l in d.layouts if l.name!='Model'];B=[]
    for l in L:
        v=[v for v in l.query('VIEWPORT') if v.dxf.id==2][0];h=v.dxf.view_height;w=h*v.dxf.width/v.dxf.height;c=v.dxf.view_center_point;B.append((c.x-w/2,c.y-h/2,c.x+w/2,c.y+h/2,h/297,l.name))
    out=collections.Counter();ly={x.dxf.name for x in d.layers};lost=set()
    for e in m:
        if e.dxf.layer not in ly: lost.add(e.dxf.layer)
        if e.dxf.layer=='S-NOPLOT': continue
        t=e.dxftype();P=[e.dxf.start,e.dxf.end] if t=='LINE' else [e.dxf.center] if t=='CIRCLE' else [e.dxf.insert] if t=='TEXT' else [q[:2] for q in e] if t=='LWPOLYLINE' else [q for p in e.paths for q in p.vertices]
        for p in P:
            if not any(b[0]-b[4]<=p[0]<=b[2]+b[4] and b[1]-b[4]<=p[1]<=b[3]+b[4] for b in B): out[t+':'+e.dxf.layer]+=1;break
    ok=not a.errors and not a.fixes and not out and not lost;bad+=not ok
    print('✓' if ok else '✗',f.split('/')[-1],'audit',len(a.errors),'/',len(a.fixes),'· Layout',len(L),'· ชิ้น',len(m),'· เลเยอร์',len({e.dxf.layer for e in m}),dict(out) or '',lost or '')
print('ไม่ผ่าน' if bad else 'ผ่าน')
