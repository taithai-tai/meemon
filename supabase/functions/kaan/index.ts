import { requestIp, sha256 } from "../_shared/http.ts";
import { env, serviceClient } from "../_shared/server.ts";
import { createKaanHandler, requestKaanCompletion } from "./handler.ts";

const siteSubject = sha256("kaan-chat-site");

export default {
  fetch(request: Request) {
    let client: ReturnType<typeof serviceClient> | undefined;
    const database = () => client ??= serviceClient();

    async function consume(bucket: string, subject: string, limit: number, signal: AbortSignal) {
      const { data, error } = await database().rpc("consume_rate_limit_v1", {
        p_bucket: bucket,
        p_subject_hash: subject,
        p_limit: limit,
        p_window_seconds: 900,
      }).abortSignal(signal);
      if (error) throw error;
      return data === true;
    }

    return createKaanHandler({
      async rateLimit(incoming, signal) {
        const subject = await sha256(`${env("RATE_LIMIT_SALT")}:${requestIp(incoming)}`);
        return await consume("kaan-chat-ip", subject, 12, signal)
          && await consume("kaan-chat-site", await siteSubject, 120, signal);
      },
      async readContext(signal) {
        const { data, error } = await database().rpc("kaan_model_context_v1").abortSignal(signal);
        if (error) throw error;
        return data;
      },
      async readProducts(ids, signal) {
        const { data, error } = await database().from("products")
          .select("id,name,description,category,status,price_min_satang,price_max_satang")
          .in("id", ids).neq("status", "inactive").abortSignal(signal);
        if (error) throw error;
        return data;
      },
      complete: (messages, signal) => requestKaanCompletion(env("KAAN_API_KEY"), messages, signal),
    })(request);
  },
};
