# เซิร์ฟเวอร์ลงทะเบียนเครื่อง (1 ID ใช้ได้ 1 เครื่อง)

Cloudflare Worker ตัวเดียว ใช้ได้ทั้ง KenCon (`/kencon/...`) และ KenPlan (`/...`)

## ตั้งค่าครั้งเดียว
1. สมัคร/เข้า https://dash.cloudflare.com (ฟรี)
2. Storage & Databases → KV → Create namespace ชื่อ `kencon-reg`
3. Compute (Workers) → Create → Hello World → ตั้งชื่อ เช่น `kencon-reg` → Deploy
4. Edit code → ลบโค้ดเดิม วางไฟล์ `worker.js` นี้ทั้งไฟล์ → Deploy
5. Settings → Bindings → Add → KV namespace → Variable name `REG` → เลือก `kencon-reg` → Save
6. Settings → Variables and Secrets → Add → Type **Secret** → Name `ADMIN_KEY` → ใส่รหัสผู้ดูแลที่ตั้งเอง (ยาว 12 ตัวขึ้นไป) → Save · **ห้ามใส่รหัสนี้ใน GitHub**
7. คัดลอกลิงก์ Worker (เช่น `https://kencon-reg.<ชื่อบัญชี>.workers.dev`)

## เปิดใช้ใน KenCon
- เจ้าของโปรแกรม: FILE → สร้างผู้ใช้ → เปิด "เซิร์ฟเวอร์ลงทะเบียนเครื่อง" → ใส่ลิงก์ + ADMIN_KEY → บันทึก / เชื่อมต่อ (ID เดิมทั้งหมดจะถูกส่งขึ้นเซิร์ฟเวอร์ให้อัตโนมัติ)
- ให้ลูกค้าทุกคนใช้: ใส่ลิงก์ใน `reg.json` บนเว็บโปรแกรม `{"url":"https://kencon-reg.xxx.workers.dev"}`
- ยังไม่ใส่ลิงก์ใน reg.json = ID ใช้ได้ทุกเครื่องแบบเดิม
