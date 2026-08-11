import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  stripeCheckoutForm,
  stripePaymentEvent,
  verifyStripeSignature,
} from "../../../supabase/functions/_shared/stripe.js";

test("Stripe Checkout is restricted to PromptPay, THB, and the server-calculated amount", () => {
  const form = stripeCheckoutForm({
    order: { id: "4a763617-77f6-449a-9134-e8dc593774c8", order_number: "MM20260811-001001", total_satang: 12900 },
    token: "secret-order-access-token",
    baseUrl: "https://www.meemon.net",
  });
  assert.equal(form.get("payment_method_types[0]"), "promptpay");
  assert.equal(form.get("line_items[0][price_data][currency]"), "thb");
  assert.equal(form.get("line_items[0][price_data][unit_amount]"), "12900");
  assert.equal(form.get("metadata[order_id]"), "4a763617-77f6-449a-9134-e8dc593774c8");
  assert.match(form.get("success_url"), /\/v2\/payment-success\/\?token=secret-order-access-token/);
  assert.match(form.get("cancel_url"), /\/v2\/order\/\?token=secret-order-access-token/);
  assert.doesNotMatch(form.toString(), /STRIPE_SECRET|sk_live|sk_test/);
});

test("Stripe webhook signature requires the exact raw payload and a fresh timestamp", async () => {
  const payload = JSON.stringify({ id: "evt_123", type: "checkout.session.completed" });
  const secret = "whsec_test_only";
  const timestamp = 1_786_400_000;
  const digest = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const header = `t=${timestamp},v1=${digest}`;
  assert.equal(await verifyStripeSignature(payload, header, secret, timestamp), true);
  assert.equal(await verifyStripeSignature(`${payload} `, header, secret, timestamp), false);
  assert.equal(await verifyStripeSignature(payload, header, secret, timestamp + 301), false);
});

test("only a paid Checkout Session becomes a Stripe payment candidate", () => {
  const event = {
    id: "evt_paid",
    type: "checkout.session.completed",
    created: 1_786_400_000,
    data: { object: {
      object: "checkout.session",
      id: "cs_test_123",
      client_reference_id: "4a763617-77f6-449a-9134-e8dc593774c8",
      metadata: { order_id: "4a763617-77f6-449a-9134-e8dc593774c8" },
      payment_status: "paid",
      payment_intent: "pi_123",
      amount_total: 12900,
      currency: "thb",
    } },
  };
  assert.deepEqual(stripePaymentEvent(event), {
    eventId: "evt_paid",
    eventType: "checkout.session.completed",
    orderId: "4a763617-77f6-449a-9134-e8dc593774c8",
    sessionId: "cs_test_123",
    paymentIntentId: "pi_123",
    amountSatang: 12900,
    currency: "thb",
    transactionAt: new Date(1_786_400_000 * 1000).toISOString(),
  });
  assert.equal(stripePaymentEvent({ ...event, data: { object: { ...event.data.object, payment_status: "unpaid" } } }), null);
});

test("PromptPay payment state is webhook-only and keeps bank transfer compatible", async () => {
  const migration = await readFile("../../supabase/migrations/20260801001000_stripe_promptpay.sql", "utf8");
  const checkout = await readFile("../../supabase/functions/checkout/index.ts", "utf8");
  const webhook = await readFile("../../supabase/functions/stripe-webhook/index.ts", "utf8");
  const paymentUi = await readFile("app/components/OrderPaymentPanel.tsx", "utf8");
  assert.match(migration, /default 'bank_transfer'/);
  assert.match(migration, /create or replace function public\.finalize_stripe_payment_v1/);
  assert.match(migration, /p_amount_satang <> v_order\.total_satang/);
  assert.match(checkout, /create_order_v2/);
  assert.match(checkout, /ออเดอร์พร้อมเพย์ผ่าน Stripe ไม่ต้องอัปโหลดสลิป/);
  assert.match(webhook, /verifyStripeSignature\(rawBody/);
  assert.match(webhook, /finalize_stripe_payment_v1/);
  assert.match(paymentUi, /ไม่ต้องดาวน์โหลดหรืออัปโหลดสลิป/);
});
