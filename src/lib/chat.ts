import { responderDemo } from "./demo";
import type { MensajeChat, Negocio, RespuestaApi } from "./types";

export interface ResultadoChat {
  respuesta: string;
  sinRespuesta: boolean;
  demo: boolean;
}

/**
 * Pregunta a /api/chat. Si la función no existe (npm run dev sin vercel), no hay
 * API key o la API falla, responde en modo demo con búsqueda por palabras clave.
 */
export async function preguntar(
  negocio: Negocio,
  historial: MensajeChat[],
  consulta: string,
): Promise<ResultadoChat> {
  const demo = (): ResultadoChat => ({
    ...responderDemo(consulta, negocio.faqs, negocio.nombre),
    demo: true,
  });

  try {
    const controlador = new AbortController();
    const timeout = setTimeout(() => controlador.abort(), 20000);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controlador.signal,
      body: JSON.stringify({
        negocio: {
          nombre: negocio.nombre,
          rubro: negocio.rubro,
          frase: negocio.frase,
          horarios: negocio.horarios,
          direccion: negocio.direccion,
          faqs: negocio.faqs.map(({ pregunta, respuesta }) => ({ pregunta, respuesta })),
        },
        mensajes: [
          ...historial
            .slice(-8)
            .map((m) => ({ rol: m.rol, texto: m.texto })),
          { rol: "user", texto: consulta },
        ],
      }),
    });
    clearTimeout(timeout);

    const tipo = res.headers.get("content-type") ?? "";
    if (!tipo.includes("application/json")) return demo();
    const datos = (await res.json()) as RespuestaApi;
    if (datos.demo || !res.ok || typeof datos.respuesta !== "string") return demo();
    return { respuesta: datos.respuesta, sinRespuesta: !!datos.sinRespuesta, demo: false };
  } catch {
    return demo();
  }
}
