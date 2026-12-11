import { getStore } from "@netlify/blobs";

const headers = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-password",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const defaults = {
  labels: Array.from({ length: 14 }, (_, i) => String(i + 1)),
  announcedIndex: null,
};

export default async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  const store = getStore("ruleta-premios");
  if (request.method === "GET") {
    const data = await store.get("config", { type: "json" }) || defaults;
    return new Response(JSON.stringify(data), { status: 200, headers });
  }
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), { status: 405, headers });
  }
  const expected = process.env.ADMIN_PASSWORD;
  const supplied = request.headers.get("x-admin-password");
  if (!expected || !supplied || supplied !== expected) {
    return new Response(JSON.stringify({ error: "No autorizado" }), { status: 401, headers });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: "JSON inválido" }), { status: 400, headers });
  }
  if (!Array.isArray(body.labels) || body.labels.length !== 14 ||
      !body.labels.every(x => typeof x === "string" && x.length <= 40) ||
      !(body.announcedIndex === null ||
        (Number.isInteger(body.announcedIndex) && body.announcedIndex >= 0 && body.announcedIndex < 14))) {
    return new Response(JSON.stringify({ error: "Configuración inválida" }), { status: 400, headers });
  }
  const config = { labels: body.labels, announcedIndex: body.announcedIndex };
  await store.setJSON("config", config);
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
};