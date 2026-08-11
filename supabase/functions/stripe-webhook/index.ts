import { serviceClient } from "../_shared/server.ts";
import { stripePaymentEvent, verifyStripeSignature } from "../_shared/stripe.js";

function response(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

async function recordTerminalEvent(event: Record<string, unknown>) {
  const object = (event.data as { object?: Record<string, unknown> } | undefined)?.object;
  const sessionId = String(object?.id ?? "");
  const eventId = String(event.id ?? "");
  const eventType = String(event.type ?? "");
  if (!eventId || !sessionId) return;

  const client = serviceClient();
  const status = eventType === "checkout.session.expired" ? "expired" : "failed";
  const { error: eventError } = await client.from("stripe_webhook_events").insert({
    event_id: eventId,
    event_type: eventType,
    stripe_session_id: sessionId,
  });
  if (eventError && !eventError.message.includes("duplicate key")) throw eventError;
  await client.from("stripe_checkout_sessions")
    .update({ status })
    .eq("stripe_session_id", sessionId)
    .neq("status", "complete");
}

export default {
  async fetch(request: Request) {
    if (request.method !== "POST") return response({ error: "Method not allowed" }, 405);
    const rawBody = await request.text();
    const signature = request.headers.get("stripe-signature") ?? "";
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";
    if (!await verifyStripeSignature(rawBody, signature, webhookSecret)) {
      return response({ error: "Invalid Stripe signature" }, 400);
    }

    let event: Record<string, unknown>;
    try {
      event = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return response({ error: "Invalid JSON" }, 400);
    }

    try {
      const payment = stripePaymentEvent(event);
      if (payment) {
        if (!payment.eventId || !payment.orderId || !payment.sessionId
          || !Number.isInteger(payment.amountSatang) || payment.amountSatang < 1) {
          return response({ error: "Incomplete payment event" }, 400);
        }
        const { error } = await serviceClient().rpc("finalize_stripe_payment_v1", {
          p_event_id: payment.eventId,
          p_event_type: payment.eventType,
          p_order_id: payment.orderId,
          p_stripe_session_id: payment.sessionId,
          p_payment_intent_id: payment.paymentIntentId,
          p_amount_satang: payment.amountSatang,
          p_currency: payment.currency,
          p_transaction_at: payment.transactionAt,
        });
        if (error) {
          const contractFailure = /(ORDER_NOT_FOUND|PAYMENT_METHOD_MISMATCH|CURRENCY_MISMATCH|AMOUNT_MISMATCH|STRIPE_SESSION_MISMATCH|ORDER_ALREADY_PAID|ORDER_NOT_PAYABLE)/.test(error.message);
          console.error("Stripe payment rejected", error.message);
          return response({ error: "Payment event rejected" }, contractFailure ? 400 : 500);
        }
      } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
        await recordTerminalEvent(event);
      }
      return response({ received: true });
    } catch (error) {
      console.error("Stripe webhook failed", error instanceof Error ? error.message : "unknown");
      return response({ error: "Webhook processing failed" }, 500);
    }
  },
};
