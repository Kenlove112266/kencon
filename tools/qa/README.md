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
| lag.js | จับเวลาทุกปุ่มบนริบบอน: ช่วงที่จอไม่ตอบสนองนานสุด (เกณฑ์ ≤ 300 ms) ใส่เลข 4 ท้ายคำสั่ง = จำลองเครื่องช้า 4 เท่า | `node lag.js index.html a.kencon.json out.json [4]` |
| lagk.js | เหมือน lag.js เฉพาะคำสั่งหนัก พร้อมเวลาจนเสร็จ ใช้เทียบสองรุ่น | `node lagk.js index.html a.kencon.json 1 out.json` |
| flow.js | กดปุ่ม/แป้นซ้ำ ยกเลิก ปิด เปลี่ยนหมวด ระหว่างที่โปรแกรมยังคำนวณ งานต้องไม่เสีย | `node flow.js index.html a.kencon.json` |
| exact.js | แรงและผลออกแบบของสองรุ่นตรงกันทุกบิต | `node exact.js เก่า.html ใหม่.html a.kencon.json …` |
| doc.js | บาคัตและรายการคำนวณทุกแผ่นของสองรุ่นเหมือนกันทุกตัวอักษร | `node doc.js เก่า.html ใหม่.html a.kencon.json …` |
| pix.js | ภาพหน้าโมเดลทุกมุมมองของสองรุ่นเหมือนกันทุกพิกเซล | `node pix.js เก่า.html ใหม่.html a.kencon.json …` |
| cmdres.js | ผลของคำสั่งหนัก (แก้ให้ผ่าน ลดต้นทุน จำนวนเบอร์ พังทลาย ฯลฯ) ของสองรุ่นเท่ากัน | `node cmdres.js เก่า.html ใหม่.html a.kencon.json …` |
| truss.js | ค้ำยันโครงถัก: เตือนเองเมื่อไม่มี กดครั้งเดียวใส่ให้และผ่านทุกชิ้น P-Delta เสถียร แรงที่ฐานเท่าน้ำหนัก ย้อนกลับครั้งเดียว หน้าต่างบันทึกแล้วหน้าตัดไม่เปลี่ยน แบบขยายขึ้นครบ (โมเดลต้องมีโครงถัก) | `node truss.js index.html a.kencon.json …` |
| trbr.js | ทุกแบบโครงถัก × 4 ขนาดช่วง × 2 ทิศ: Run ได้ ค้ำยันสมมาตร ไม่ซ้ำ ไม่มีปลายลอย เสถียรที่ P-Delta | `node trbr.js index.html` |
| cad.js + cadchk.py | กดปุ่มส่งออก CAD จริงทุกกระดาษ: ข้อความครบทุกคำ ไม่มี NaN ไม่ค้าง โมเดลไม่เปลี่ยน แล้วเปิดไฟล์ .dxf ด้วย ezdxf ตรวจโครงสร้าง Layout เลเยอร์ และทุกเส้นอยู่ในกรอบแผ่น (`pip install ezdxf`) | `node cad.js index.html out/cad a.kencon.json … && python3 cadchk.py out/cad/*.dxf` |
| dots.js | หาจุดกลมปลายเส้นชี้ที่ยังเหลือ (เส้นชี้ต้องเป็นลูกศรทั้งหมด) | `node dots.js index.html a.kencon.json …` |
| sfd_dump.js + sfd_chk.py | แรงภายในทุกชิ้นทุกชุดน้ำหนักเทียบกับโปรแกรมอิสระ PyNite (`pip install PyNiteFEA`) | `node sfd_dump.js index.html a.kencon.json && python3 sfd_chk.py a` |
| gate.py | ตัดสินผลรวมทั้งหมด เจอ error ชนิดใดก็ไม่ผ่าน | `python3 gate.py out` (ในโฟลเดอร์มี sweep.json p*.json smoke.txt view.txt) |
| load.js | ตัวช่วยเปิดโปรแกรม ข้ามหน้า login แล้วโหลดโมเดล | ใช้ภายใน |

**ต้องให้ gate.py ขึ้น "ผ่าน" ก่อนส่งงานเสมอ** · ผ่าน = sweep ไม่มี errs/hang/pend · pages ทุกชุด `bad` ว่าง และ `errs` ว่าง · smoke ทุกบรรทัด `"rep":0`
- v506 ตรวจวิศวกรรมแบบอิสระ: `node eng_dump.js <html> out.json <โมเดล>` แล้ว `python3 eng_chk.py out.json` (คาน เสา พื้น บันได ฐาน ลม แผ่นดินไหว) · `footchk.js` ฐานราก · `curt.js` จุดหยุดเหล็กเสริม (nbad ต้อง 0) · `tabl.js` กราฟ P–M และ BOQ เทียบตารางตัดเหล็ก
