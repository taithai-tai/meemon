import Link from "next/link";
import { Icon } from "./components/Icons";

export default function NotFound() {
  return (
    <section className="system-state-page">
      <span className="system-state-icon"><Icon name="search" /></span>
      <small>404 · PAGE NOT FOUND</small>
      <h1>ไม่พบหน้าที่คุณกำลังหา</h1>
      <p>ลิงก์นี้อาจถูกพิมพ์ไม่ครบ หรือหน้านั้นไม่มีอยู่ใน Meemon V2</p>
      <div>
        <Link className="button button-gold" href="/v2/">กลับหน้าแรก</Link>
        <Link className="button button-ghost" href="/v2/shop">เปิดร้านค้า</Link>
      </div>
    </section>
  );
}
