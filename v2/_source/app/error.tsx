"use client";

import Link from "next/link";
import { Icon } from "./components/Icons";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="system-state-page">
      <span className="system-state-icon error"><Icon name="info" /></span>
      <small>SOMETHING WENT WRONG</small>
      <h1>หน้านี้เปิดไม่สำเร็จ</h1>
      <p>ลองเปิดใหม่อีกครั้ง หากยังไม่สำเร็จ คุณสามารถกลับหน้าแรกได้ทันที</p>
      <div>
        <button type="button" className="button button-gold" onClick={reset}>ลองอีกครั้ง</button>
        <Link className="button button-ghost" href="/v2/">กลับหน้าแรก</Link>
      </div>
    </section>
  );
}
