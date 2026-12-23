# python3 gate.py <โฟลเดอร์ผลตรวจ> — ตัดสินผล QA: เจอ error ชนิดใดก็ตาม = ไม่ผ่าน (v482: สคริปต์สรุปเดิมไม่นับ errs ทำให้บั๊กหลุดไป 4 รุ่น)
import json,sys,os,glob
D=sys.argv[1];F=[]
s=json.load(open(D+'/sweep.json'))
for x in s:
    for k in('ex','hang','errs','pend','secChanged'):
        # หน้าตัดเปลี่ยนได้เฉพาะ: ปุ่มที่มีหน้าที่นั้น หรือ Run ครั้งแรกที่ขยายเสาล่างเท่าเสาบน (evenCols469 แจ้งเตือนแล้ว)
        if k=='secChanged' and (x['k'] in('new','demo','undo','optim') or 'แบ่งที่จุดต่อ' in x['label'] or 'ปรับเสาล่าง' in str(x.get('toast'))):continue
        if x.get(k):F.append(('ปุ่ม',x['tab'],x['label'],k,str(x[k])[:140]))
if len(s)<190:F.append(('ปุ่ม','กดไม่ครบ',len(s)))
n=0
for f in sorted(glob.glob(D+'/p*.json')):
    d=json.load(open(f))
    for sec in d:
        for k,r in d[sec].items():
            n+=r.get('pages') or 0
            if r.get('bad') or r.get('errs'):F.append(('หน้า',os.path.basename(f),sec,k,str(r.get('bad') or r.get('errs'))[:160]))
            if sec=='report' and not r.get('pages') and k!='soil':F.append(('หน้า',f,sec,k,'ไม่มีหน้า'))
m=open(D+'/smoke.txt',encoding='utf8').read()
if 'ALL OK' not in m:F.append(('smoke',m[-300:]))
v=open(D+'/view.txt',encoding='utf8').read();nv=v.count(' PASS ')
if 'FAIL' in v or nv<4 or 'Error' in v:F.append(('view',v[-400:]))
print('ปุ่ม',len(s),'· หน้า',n,'· โมเดล smoke',m.count('"bbs"'),'· มุมมองหน้าโมเดล',nv*32)
print('ผ่าน' if not F else 'ไม่ผ่าน %d'%len(F));[print(' ',*x) for x in F[:25]];sys.exit(bool(F))
