
import { getStore } from "@netlify/blobs";

const headers = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const defaults = {
  labels: Array.from({ length: 16 }, (_, i) => String(i + 1)),
  announcedIndex: null,
};

function validConfig(body) {
  return (
    Array.isArray(body.labels) &&
    body.labels.length === 16 &&
    body.labels.every(
      x => typeof x === "string" && x.length <= 40
    ) &&
    (
      body.announcedIndex === null ||
      (
        Number.isInteger(body.announcedIndex) &&
        body.announcedIndex >= 0 &&
        body.announcedIndex < 16
      )
    )
  );
}

export default async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  const store = getStore("ruleta-premios");

  try {
    const saved = await store.get("config", { type: "json" });
    const config = saved || defaults;

    if (request.method === "GET") {
      return new Response(
        JSON.stringify(config),
        { status: 200, headers }
      );
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Método no permitido" }),
        { status: 405, headers }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "JSON inválido" }),
        { status: 400, headers }
      );
    }

    // La ruleta pública solicita consumir el siguiente resultado.
    if (body.action === "consume") {
      const selectedIndex = config.announcedIndex;

      if (
        selectedIndex !== null &&
        Number.isInteger(selectedIndex) &&
        selectedIndex >= 0 &&
        selectedIndex < 16
      ) {
        const updatedConfig = {
          labels: config.labels,
          announcedIndex: null,
        };

        await store.setJSON("config", updatedConfig);

        return new Response(
          JSON.stringify({
            labels: updatedConfig.labels,
            announcedIndex: null,
            consumedIndex: selectedIndex,
            programmed: true,
          }),
          { status: 200, headers }
        );
      }

      return new Response(
        JSON.stringify({
          labels: config.labels,
          announcedIndex: null,
          consumedIndex: null,
          programmed: false,
        }),
        { status: 200, headers }
      );
    }

    // Guardar premios y programar el siguiente giro.
    if (!validConfig(body)) {
      return new Response(
        JSON.stringify({ error: "Configuración inválida. Se requieren 16 premios." }),
        { status: 400, headers }
      );
    }

    const newConfig = {
      labels: body.labels,
      announcedIndex: body.announcedIndex,
    };

    await store.setJSON("config", newConfig);

    return new Response(
      JSON.stringify({ ok: true, config: newConfig }),
      { status: 200, headers }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Error interno del servidor",
        detail: error.message
      }),
      { status: 500, headers }
    );
  }
};
