const STRIPE_CHECKOUT_ENDPOINT = "https://api.stripe.com/v1/checkout/sessions";

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function safeEqualHex(left, right) {
  if (left.length !== right.length || !/^[0-9a-f]+$/i.test(left) || !/^[0-9a-f]+$/i.test(right)) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

export async function verifyStripeSignature(rawBody, signatureHeader, webhookSecret, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!rawBody || !signatureHeader || !webhookSecret) return false;
  const values = signatureHeader.split(",").map((part) => part.trim());
  const timestamp = Number(values.find((part) => part.startsWith("t="))?.slice(2));
  const signatures = values.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  if (!Number.isFinite(timestamp) || signatures.length === 0 || Math.abs(nowSeconds - timestamp) > 300) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${rawBody}`),
  );
  const expected = bytesToHex(new Uint8Array(signature));
  return signatures.some((candidate) => safeEqualHex(candidate, expected));
}

export function stripeCheckoutForm({ order, token, baseUrl }) {
  const successUrl = new URL("/v2/payment-success/", baseUrl);
  successUrl.searchParams.set("token", token);
  successUrl.searchParams.set("stripe_session_id", "{CHECKOUT_SESSION_ID}");
  const cancelUrl = new URL("/v2/order/", baseUrl);
  cancelUrl.searchParams.set("token", token);
  cancelUrl.searchParams.set("payment", "cancelled");

  return new URLSearchParams({
    mode: "payment",
    "payment_method_types[0]": "promptpay",
    "line_items[0][price_data][currency]": "thb",
    "line_items[0][price_data][unit_amount]": String(order.total_satang),
    "line_items[0][price_data][product_data][name]": `Meemon · ${order.order_number}`,
    "line_items[0][price_data][product_data][description]": "ชำระออเดอร์ด้วยพร้อมเพย์",
    "line_items[0][quantity]": "1",
    client_reference_id: order.id,
    "metadata[order_id]": order.id,
    "metadata[order_number]": order.order_number,
    "payment_intent_data[metadata][order_id]": order.id,
    "payment_intent_data[metadata][order_number]": order.order_number,
    locale: "th",
    submit_type: "pay",
    success_url: successUrl.toString(),
    cancel_url: cancelUrl.toString(),
  });
}

export async function createStripeCheckoutSession({ secretKey, idempotencyKey, order, token, baseUrl }) {
  const response = await fetch(STRIPE_CHECKOUT_ENDPOINT, {
    method: "POST",
    headers: {
      authorization: `Bearer ${secretKey}`,
      "content-type": "application/x-www-form-urlencoded",
      "idempotency-key": idempotencyKey,
    },
    body: stripeCheckoutForm({ order, token, baseUrl }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.id || !payload.url) {
    const message = payload?.error?.message || `Stripe returned HTTP ${response.status}`;
    throw new Error(message);
  }
  return payload;
}

export function stripePaymentEvent(event) {
  const session = event?.data?.object;
  if (!session || session.object !== "checkout.session") return null;
  const paidEvent = event.type === "checkout.session.completed"
    || event.type === "checkout.session.async_payment_succeeded";
  if (!paidEvent || session.payment_status !== "paid") return null;
  const paymentIntent = typeof session.payment_intent === "string"
    ? session.payment_intent
    : session.payment_intent?.id;
  return {
    eventId: String(event.id ?? ""),
    eventType: String(event.type ?? ""),
    orderId: String(session.metadata?.order_id ?? session.client_reference_id ?? ""),
    sessionId: String(session.id ?? ""),
    paymentIntentId: String(paymentIntent ?? ""),
    amountSatang: Number(session.amount_total),
    currency: String(session.currency ?? "").toLowerCase(),
    transactionAt: new Date(Number(event.created ?? 0) * 1000).toISOString(),
  };
}
