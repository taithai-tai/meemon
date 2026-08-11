"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchOrder } from "@/lib/commerce";
import { formatPrice } from "@/lib/data";
import { rememberPublicOrder } from "@/lib/pending-orders";
import type { PublicOrder } from "@/lib/types";
import { Icon } from "./Icons";

const confirmedStatuses = new Set(["paid", "packing", "shipped", "completed", "refunded"]);

export function PaymentSuccessClient() {
  const [token, setToken] = useState("");
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const publicToken = new URLSearchParams(window.location.search).get("token") ?? "";
    setToken(publicToken);
    if (!publicToken) {
      setError("ลิงก์ยืนยันการชำระเงินไม่ครบ");
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function refresh() {
      try {
        const { order: found } = await fetchOrder(publicToken);
        if (cancelled) return;
        rememberPublicOrder(found, publicToken);
        setOrder(found);
        setError("");
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "ตรวจสถานะการชำระเงินไม่สำเร็จ");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 2500);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);

  const confirmed = Boolean(order && confirmedStatuses.has(order.status));
  if (!order || !confirmed) {
    return <section className="prototype-success payment-success-page payment-confirming-page" aria-live="polite">
      <span className="payment-confirming-icon"><Icon name={error ? "info" : "sparkle"} /></span>
      <small>{error ? "PAYMENT STATUS" : "SECURE CONFIRMATION"}</small>
      <h1>{error ? "ยังเปิดผลการชำระเงินไม่ได้" : loading ? "กำลังเปิดออเดอร์" : "กำลังยืนยันการชำระเงิน"}</h1>
      <p>{error || "Stripe กำลังส่งผลยืนยันกลับมายัง Meemon ปกติใช้เวลาเพียงครู่เดียว หน้านี้จะอัปเดตอัตโนมัติและจะไม่ถือว่าจ่ายสำเร็จก่อนรับผลจาก Stripe"}</p>
      {order ? <div><strong>{order.orderNumber}</strong><span>ยอดชำระ {formatPrice(order.totalSatang / 100)}</span></div> : null}
      <div className="payment-success-actions">
        {token ? <Link className="button button-gold" href={`/v2/order/?token=${encodeURIComponent(token)}`}>ดูสถานะออเดอร์<Icon name="arrow-right" /></Link> : null}
        <Link className="button button-ghost" href="/v2/orders">เปิดออเดอร์ของฉัน</Link>
      </div>
    </section>;
  }

  const stripe = order.paymentMethod === "stripe_promptpay";
  return <section className="prototype-success live-success payment-success-page">
    <span><Icon name="check" /></span>
    <small>PAYMENT VERIFIED</small>
    <h1>ชำระเงินสำเร็จ</h1>
    <h2>{stripe ? "Stripe ยืนยันยอดพร้อมเพย์แล้ว" : "ระบบตรวจสอบสลิปสำเร็จแล้ว"}</h2>
    <p>ร้านค้าได้รับการชำระเงินและออเดอร์ของคุณแล้ว ขั้นตอนถัดไปคือการจัดเตรียมสินค้าเพื่อจัดส่ง</p>
    <div><strong>{order.orderNumber}</strong><span>ยอดชำระ {formatPrice(order.totalSatang / 100)}</span></div>
    <div className="payment-success-actions">
      <Link className="button button-gold" href={`/v2/order/?token=${encodeURIComponent(token)}`}>ดูสถานะออเดอร์นี้<Icon name="arrow-right" /></Link>
      <Link className="button button-ghost" href="/v2/orders">เปิดแอป “ออเดอร์ของฉัน”</Link>
      <Link className="continue-link" href="/v2/">กลับหน้าหลัก Meemon</Link>
    </div>
    <p className="payment-success-help">ครั้งถัดไปเปิด “ออเดอร์ของฉัน” จากหน้าหลัก แล้วใช้เบอร์โทรศัพท์ที่กรอกตอนสั่งซื้อเพื่อตรวจสอบรายการของคุณ</p>
  </section>;
}
