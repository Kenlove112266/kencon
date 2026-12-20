# เซิร์ฟเวอร์ AI ของ KenCon (น้องเตี้ย)

ให้ลูกค้าทุกคนใช้โหมด AI ของน้องเตี้ยได้โดยไม่ต้องมี API key เจ้าของโปรแกรมเป็นผู้จ่ายค่า API ตามการใช้งานจริง

## ตั้งค่าครั้งเดียว
1. **Anthropic Console** (console.anthropic.com) → API Keys → สร้าง key ใหม่ → Billing ตั้ง **Spend limit ต่อเดือน** ไว้ก่อน (เช่น 20 USD)
2. **Cloudflare** (dash.cloudflare.com) สมัครฟรี → Workers & Pages → Create → Worker → ตั้งชื่อ `kencon-ai` → Deploy
3. กด **Edit code** → ลบโค้ดเดิม → วางโค้ดจาก `worker.js` → Deploy
4. Storage & Databases → **KV** → Create namespace ชื่อ `kencon_ai`
5. กลับไปที่ Worker → Settings → **Bindings** → Add → KV namespace → Variable name `KV` → เลือก `kencon_ai`
6. Settings → **Variables and Secrets** → Add → Type **Secret** → ชื่อ `ANTHROPIC_API_KEY` → วาง key
7. (ไม่บังคับ) เพิ่มตัวแปรธรรมดา `DAILY_PER_ID` (ครั้ง/ID/วัน ค่าเริ่ม 30), `DAILY_PER_IP` (60), `DAILY_GLOBAL` (รวมทุกคน/วัน 500)
8. คัดลอกลิงก์ Worker เช่น `https://kencon-ai.xxx.workers.dev`

## ทดสอบและเปิดใช้
- ทดสอบ: เปิด KenCon ด้วยบัญชีเจ้าของ → น้องเตี้ย → 🔑 → ช่อง "เซิร์ฟเวอร์ AI ของ KenCon" วางลิงก์ → บันทึก → ลองถาม
- เปิดให้ลูกค้าทุกคน: ใส่ลิงก์ใน `ai.json` ช่อง `proxy` แล้ว push ขึ้นเว็บ

## ความปลอดภัย
- key อยู่ใน Cloudflare เท่านั้น ไม่อยู่ในโปรแกรมหรือ repo
- รับคำขอเฉพาะจากเว็บ kenlove112266.github.io · ต้องเข้าสู่ระบบ KenCon · ID ใน revoked.json ใช้ไม่ได้
- จำกัดจำนวนครั้งต่อ ID ต่อ IP และรวมต่อวัน · ตั้ง Spend limit ใน Anthropic Console ไว้เสมอ (ID ลูกค้าคำนวณได้จากไฟล์โปรแกรม จึงต้องพึ่งการจำกัดจำนวนครั้งและวงเงิน)
