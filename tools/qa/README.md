# เครื่องมือตรวจ KenCon ก่อนส่งงาน (Playwright)

ติดตั้งครั้งเดียว: `npm i playwright && npx playwright install chromium`

| สคริปต์ | ตรวจอะไร | คำสั่ง |
|---|---|---|
| sweep.js | กดทุกปุ่มบนริบบอนทุกแท็บ จับ error / ค้าง / ภาพค้าง / หน้าตัดเปลี่ยนเอง | `node sweep.js index.html model.kencon.json out.json` |
| pages.js | เปิดบาคัตทุกหมวด + รายการคำนวณทั้งเล่ม/พร้อมสมการ/รายงานดิน/แยกรายการทีละชิ้น ตรวจทุกแผ่น: ภาพค้าง ภาพเสีย canvas ว่าง ล้นกรอบ ข้อความ undefined/NaN | `node pages.js index.html model.kencon.json out.json` |
| smoke.js | เปิดโมเดลตัวอย่างทุกไฟล์ในโฟลเดอร์ กด Run ตรวจบาคัต/Rebar View/รายงาน | `node smoke.js /path/index.html /folder/of/models` |
| view.js | หน้าโมเดลทุกมุมมอง × ทุกแบบแสดงผล ภาพไม่ว่าง ไม่มี error · เหล็กคานส่งออกครบทุกชิ้น | `node view.js index.html model.kencon.json >> out/view.txt` (อย่างน้อย 4 โมเดล) |
| cdraw.js | แบบก่อสร้าง A3/A2/A1 ทุกแผ่น: ไม่ล้นกรอบ อยู่กลางกระดาษ รูปไม่ทับกัน มาตราส่วนตรง ไม่มี NaN/undefined ไม่ค้าง โมเดลและผลออกแบบไม่เปลี่ยน | `node cdraw.js ./index.html out/pcd.json ./a.kencon.json ./b.kencon.json …` |
| cdui.js | หน้าต่างแบบก่อสร้าง: เลือกกระดาษ/ขนาดรูปทุกหมวด ปุ่ม − + · 1 แผ่น 1 หมวด · พิมพ์จริง | `node cdui.js index.html a.kencon.json out` |
| gate.py | ตัดสินผลรวมทั้งหมด เจอ error ชนิดใดก็ไม่ผ่าน | `python3 gate.py out` (ในโฟลเดอร์มี sweep.json p*.json smoke.txt view.txt) |
| load.js | ตัวช่วยเปิดโปรแกรม ข้ามหน้า login แล้วโหลดโมเดล | ใช้ภายใน |

**ต้องให้ gate.py ขึ้น "ผ่าน" ก่อนส่งงานเสมอ** · ผ่าน = sweep ไม่มี errs/hang/pend · pages ทุกชุด `bad` ว่าง และ `errs` ว่าง · smoke ทุกบรรทัด `"rep":0`
