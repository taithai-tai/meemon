import { json, publicError } from "../_shared/http.ts";
import type { serviceClient } from "../_shared/server.ts";

type KaanAdmin = {
  client: ReturnType<typeof serviceClient>;
  user: { id: string };
};

const MEEMON_ORIGIN = "https://www.meemon.net";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function field(value: unknown, maximum: number) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return Array.from(text).length <= maximum ? text : null;
}

function sourceUrl(value: unknown) {
  if (value === undefined || value === null || value === "") return null;
  const text = field(value, 500);
  if (!text || /[\s\\\u0000-\u001f\u007f]/u.test(text)) return undefined;
  try {
    if (text.startsWith("/")) {
      const url = new URL(text, MEEMON_ORIGIN);
      if (url.origin !== MEEMON_ORIGIN || (url.pathname !== "/v3" && !url.pathname.startsWith("/v3/"))) {
        return undefined;
      }
      const path = url.pathname + url.search + url.hash;
      return path.length <= 500 ? path : undefined;
    }

    if (!text.startsWith("https://")) return undefined;
    const url = new URL(text);
    return url.protocol === "https:" && !url.username && !url.password && url.href.length <= 500
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

function isRevision(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 2147483647;
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? body as Record<string, unknown>
    : null;
}

function invalid(request: Request) {
  return publicError(request, "กรุณาตรวจสอบข้อมูลน้องก้านแล้วลองอีกครั้ง", 400, "KAAN_INVALID_INPUT");
}

function rpcError(request: Request, error: { code: string; message: string }) {
  if (error.message === "KAAN_STALE_REVISION") {
    return publicError(request, "ข้อมูลถูกแก้ไขจากอีกหน้าหนึ่ง กรุณาโหลดข้อมูลล่าสุดก่อนบันทึก", 409, "KAAN_STALE_REVISION");
  }
  if (error.message === "KAAN_DOCUMENT_NOT_FOUND") {
    return publicError(request, "ไม่พบรายการความรู้นี้", 404, "KAAN_DOCUMENT_NOT_FOUND");
  }
  if (error.code === "42501") {
    return publicError(request, "กรุณาเข้าสู่ระบบผู้ดูแล", 403, "KAAN_ADMIN_REQUIRED");
  }
  if (error.code === "PGRST202" || error.code === "42883") {
    return publicError(request, "ยังไม่ได้เปิดใช้งานฐานความรู้น้องก้าน", 503, "KAAN_NOT_CONFIGURED");
  }
  if (error.code === "23514" || error.code === "22001") return invalid(request);
  console.error("Kaan knowledge storage error", error.code);
  return publicError(request, "ฐานความรู้น้องก้านขัดข้อง กรุณาลองใหม่", 500, "KAAN_STORAGE_ERROR");
}

function answer(request: Request, value: unknown, status = 200) {
  const response = json(request, value, status);
  response.headers.set("cache-control", "no-store");
  return response;
}

export async function handleKaanAdmin(request: Request, auth: KaanAdmin, action: string) {
  const { client, user } = auth;
  const method = request.method;
  if (action === "kaan-knowledge" && method === "GET") {
    const { data, error } = await client.rpc("kaan_admin_state_v1", { p_actor_id: user.id });
    return error ? rpcError(request, error) : answer(request, data);
  }

  const allowed = action === "kaan-knowledge"
    ? method === "POST" || method === "PATCH" || method === "DELETE"
    : action === "kaan-settings" && method === "PATCH";
  if (!allowed) return publicError(request, "ไม่รองรับวิธีนี้", 405, "METHOD_NOT_ALLOWED");

  const body = await readBody(request);
  if (!body) return invalid(request);

  if (action === "kaan-settings") {
    const greetingTh = field(body.greetingTh, 300);
    const greetingEn = field(body.greetingEn, 300);
    const instructions = field(body.instructions, 8000);
    if (typeof body.enabled !== "boolean" || !isRevision(body.revision)
      || greetingTh === null || greetingEn === null || instructions === null) return invalid(request);

    const { data, error } = await client.rpc("kaan_save_settings_v1", {
      p_actor_id: user.id,
      p_revision: body.revision,
      p_enabled: body.enabled,
      p_greeting_th: greetingTh,
      p_greeting_en: greetingEn,
      p_instructions: instructions,
    });
    return error ? rpcError(request, error) : answer(request, { settings: data });
  }

  let id: string | null = null;
  let revision: number | null = null;
  if (method !== "POST") {
    if (typeof body.id !== "string" || !UUID.test(body.id) || !isRevision(body.revision)) return invalid(request);
    id = body.id;
    revision = body.revision;
  } else if (body.id != null || body.revision != null) {
    return invalid(request);
  }

  if (method === "DELETE") {
    const { error } = await client.rpc("kaan_delete_document_v1", {
      p_actor_id: user.id, p_id: id, p_revision: revision,
    });
    return error ? rpcError(request, error) : answer(request, { deleted: true });
  }

  const title = field(body.title, 120);
  const question = field(body.question ?? "", 300);
  const content = field(body.content, 8000);
  const url = sourceUrl(body.sourceUrl);
  const { language, status } = body;
  if (!title || question === null || !content || url === undefined
    || (language !== "th" && language !== "en" && language !== "both")
    || (status !== "draft" && status !== "published")) {
    return invalid(request);
  }

  const { data, error } = await client.rpc("kaan_save_document_v1", {
    p_actor_id: user.id,
    p_id: id,
    p_revision: revision,
    p_title: title,
    p_question: question,
    p_content: content,
    p_language: language,
    p_source_url: url,
    p_status: status,
  });
  return error ? rpcError(request, error) : answer(request, { document: data }, method === "POST" ? 201 : 200);
}
