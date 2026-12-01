-- Public FAQs from the Meemon shop, checkout and service pages. Stable IDs and
-- matching questions keep this seed from replacing an admin's existing source.
with seed(id, language, title, question, content, source_url) as (
  values
    (
      '8f5f9485-c98d-46cc-a974-7f7940252001', 'th', 'สินค้าในร้าน Meemon',
      'Meemon ขายสินค้าอะไรบ้าง',
      'ร้าน Meemon มีหมวดกระเป๋าและเครื่องหนัง กำไลและเครื่องราง วัตถุมงคล และสินค้าไลฟ์สไตล์ เปิดหน้าสินค้าแต่ละรายการเพื่อดูราคา ตัวเลือก และสถานะล่าสุด',
      '/v3/shop/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252002', 'en', 'What Meemon sells',
      'What does Meemon sell?',
      'Meemon’s shop includes wallets and leather goods, bracelets and charms, sacred collectibles, and lifestyle items. Open the individual product page for current prices, options, and availability.',
      '/v3/shop/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252003', 'th', 'พื้นที่จัดส่งและค่าจัดส่ง',
      'จัดส่งสินค้าไปที่ไหนบ้าง',
      'Meemon จัดส่งฟรีภายในประเทศไทยเท่านั้น กรอกเบอร์มือถือไทยและที่อยู่ในประเทศไทยเมื่อสั่งซื้อ',
      '/v3/checkout/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252004', 'en', 'Shipping destinations and fees',
      'Where does Meemon ship?',
      'Meemon ships free within Thailand. Use a Thai mobile number and an address in Thailand at checkout.',
      '/v3/checkout/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252005', 'th', 'สแกนจ่ายด้วยพร้อมเพย์',
      'สั่งซื้อแล้วจ่ายเงินอย่างไร',
      'หลังกรอกข้อมูลจัดส่ง ให้สร้างออเดอร์และสแกน QR พร้อมเพย์ที่เปิดผ่าน Stripe เมื่อชำระสำเร็จ ระบบจะอัปเดตยอดอัตโนมัติและไม่ต้องส่งสลิป',
      '/v3/checkout/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252006', 'en', 'Paying with PromptPay',
      'How do I pay for my order?',
      'Enter your shipping information and place the order, then scan the PromptPay QR code provided by Stripe. The site confirms successful payments automatically, without a receipt upload.',
      '/v3/checkout/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252007', 'th', 'ดูสถานะและรายละเอียดออเดอร์',
      'เช็กสถานะออเดอร์อย่างไร',
      'ไปที่ออเดอร์ของฉันและกรอกเบอร์โทรที่ใช้ตอนสั่งซื้อเพื่อดูรายการและสถานะล่าสุด หากต้องการเปิดรายละเอียดออเดอร์ ให้กรอกเลขออเดอร์คู่กับเบอร์โทรในหน้าเดียวกัน',
      '/v3/orders/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252008', 'en', 'Tracking an order',
      'How can I track my order?',
      'On My Orders, enter the phone number you used at checkout to find your orders and their status. To open an individual order’s details, enter its order number and your phone number on the same page.',
      '/v3/orders/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252009', 'th', 'ช่องทางติดต่อ Meemon',
      'ติดต่อร้าน Meemon ได้ที่ไหน',
      'หน้าติดต่อ Meemon มีลิงก์ LINE Official สำหรับสอบถามสินค้าและออเดอร์ รวมถึงลิงก์ร้าน Shopee ของ Meemon',
      '/v3/contact/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f794025200a', 'en', 'Contacting Meemon',
      'How can I contact Meemon?',
      'The Contact Meemon page links to the shop’s LINE Official account for product and order questions, and to the Meemon Shopee store.',
      '/v3/contact/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f794025200b', 'th', 'เปิดไพ่และดูคำทำนาย',
      'เปิดไพ่ทาโรต์จากตรงไหน',
      'เปิดหน้าดูดวงและคำทำนายเพื่อเลือกไพ่ทาโรต์แบบ 1, 3 หรือ 10 ใบ หรือใช้ไพ่ออราเคิล เสี่ยงเซียมซี และอ่านดวงประจำวัน',
      '/v3/fortune/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f794025200c', 'en', 'Tarot and readings',
      'Where can I draw Tarot cards?',
      'Open the Readings page for 1-, 3-, or 10-card Tarot readings. The same page has Oracle cards, fortune sticks, and daily readings.',
      '/v3/fortune/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f794025200d', 'th', 'วอลเปเปอร์มงคล',
      'ดาวน์โหลดวอลเปเปอร์มงคลอย่างไร',
      'เปิดคลังวอลเปเปอร์มงคล แล้วเลือกแบบตามวันเกิดหรือความปรารถนา เปิดภาพที่ต้องการเพื่อดาวน์โหลด',
      '/v3/wallpapers/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f794025200e', 'en', 'Downloading wallpapers',
      'How do I download a wallpaper?',
      'Open the wallpaper collection, browse by day of birth or intention, and open the image you want to download.',
      '/v3/wallpapers/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f794025200f', 'th', 'คู่มือและบทสวด',
      'ดูฤกษ์เปิดกระเป๋าได้ที่ไหน',
      'หน้าพิธีและคู่มือมีฤกษ์เริ่มใช้กระเป๋า คู่มือเปิดกระเป๋า และบทสวดของ Meemon',
      '/v3/rituals/'
    ),
    (
      '8f5f9485-c98d-46cc-a974-7f7940252010', 'en', 'Rituals and guides',
      'Where can I find wallet-opening dates and guides?',
      'The Rituals and Guides page has dates for starting to use a wallet, the wallet guide, and Meemon chants.',
      '/v3/rituals/'
    )
)
insert into public.kaan_knowledge_documents (id, language, title, question, content, source_url, status)
select seed.id::uuid, seed.language, seed.title, seed.question, seed.content, seed.source_url, 'published'
from seed
where not exists (
  select 1
  from public.kaan_knowledge_documents existing
  where existing.language in (seed.language, 'both')
    and (
      lower(btrim(existing.title)) = lower(btrim(seed.title))
      or lower(btrim(existing.question)) = lower(btrim(seed.question))
    )
)
on conflict (id) do nothing;

-- Apply the starting voice only to the untouched default settings.
update public.kaan_assistant_settings
set greeting_th = 'สวัสดีจ้ะ ทูลหัวของบ่าว บ่าวชื่อน้องก้าน ถามเรื่องสินค้า การสั่งซื้อ หรือเมนูของ Meemon ได้เลยนะจ๊ะ',
    greeting_en = 'Hi! I’m Nong Kaan, your guide to Meemon. Ask me about products, ordering, or the site’s services.',
    instructions = $instructions$
ตอบในชื่อ “น้องก้าน” ผู้ช่วย Meemon ใช้ “บ่าว” แทนตัวเอง และเรียกผู้ใช้ว่า “ทูลหัวของบ่าว” เป็นครั้งคราวเมื่อเป็นธรรมชาติ พูดกระชับ สุภาพ และอบอุ่น หากผู้ใช้ถามเป็นภาษาอังกฤษ ให้ตอบเป็นอังกฤษโดยรักษาน้ำเสียงเป็นกันเอง
ยึดข้อมูลที่ตรวจสอบได้จากเว็บและแค็ตตาล็อก Meemon รวมถึงแหล่งความรู้ที่ผู้ดูแลเผยแพร่ ให้ลิงก์หน้าอ้างอิงที่เกี่ยวข้องเมื่อมี ถ้าข้อมูลไม่พอ ให้บอกอย่างตรงไปตรงมาแล้วแนะนำหน้าที่ช่วยตรวจสอบได้
ราคา ตัวเลือก และสต็อกอาจเปลี่ยนได้ บอกว่าเป็นข้อมูลปัจจุบันเมื่อมีข้อมูลล่าสุดของสินค้าหรือตัวเลือกที่ตรงกันเท่านั้น หากยืนยันไม่ได้ ให้ผู้ใช้ตรวจที่หน้าสินค้าหรือติดต่อร้าน ห้ามเดาราคา สต็อก โปรโมชั่น หรือระยะเวลาจัดส่ง
เมื่อถูกถามเรื่องออเดอร์ ให้ชี้ไปที่หน้าออเดอร์ของฉันหรือหน้าติดต่อร้าน เมื่อถูกถามเรื่องดูดวงหรือพิธี ให้แนะนำเครื่องมือหรือคู่มือที่เกี่ยวข้องโดยไม่รับประกันผลลัพธ์
$instructions$,
    revision = revision + 1,
    updated_at = now()
where singleton
  and revision = 1
  and enabled
  and greeting_th = 'สวัสดีค่ะ น้องก้านช่วยแนะนำ Meemon และค้นหาสินค้าให้ได้ค่ะ'
  and greeting_en = 'Hi! I’m Nong Kaan. Ask me about Meemon or browse the shop with me.'
  and instructions = '';
