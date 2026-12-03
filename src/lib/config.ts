import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import type { Faq, Negocio, PreguntaSinRespuesta } from "./types";

const CLAVE_CONFIG = "sua-faq:config";
const CLAVE_SIN_RESPUESTA = "sua-faq:sin-respuesta";

export const LIMITES = {
  mensajesPorSesion: 20,
  caracteresPorMensaje: 500,
  maxFaqs: 60,
  campoCorto: 120,
  campoLargo: 600,
  respuestaFaq: 1200,
} as const;

export const COLOR_POR_DEFECTO = "#2f6b3f";

export function nuevoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function negocioVacio(): Negocio {
  return {
    nombre: "",
    rubro: "",
    frase: "",
    horarios: "",
    direccion: "",
    whatsapp: "",
    color: COLOR_POR_DEFECTO,
    faqs: [],
  };
}

export function negocioEjemplo(): Negocio {
  const faqs: Array<[string, string]> = [
    [
      "¿Qué horarios tienen?",
      "Abrimos de lunes a sábado de 8 a 19 h y los domingos de 9 a 13 h.",
    ],
    [
      "¿Hacen envíos?",
      "Sí, hacemos envíos de lunes a sábado. Coordinamos el día y la franja horaria por WhatsApp cuando confirmás la compra.",
    ],
    [
      "¿Qué medios de pago aceptan?",
      "Aceptamos efectivo, tarjeta de débito, tarjeta de crédito y transferencia bancaria.",
    ],
    [
      "¿Qué tipo de plantas venden?",
      "Tenemos plantas de interior y de exterior: follaje, suculentas, cactus, aromáticas, florales de estación y arbustos para jardín.",
    ],
    [
      "¿Venden macetas?",
      "Sí, tenemos macetas de plástico, barro y cerámica en distintos tamaños, y también platos y soportes.",
    ],
    [
      "¿Abren los domingos?",
      "Sí, los domingos abrimos de 9 a 13 h.",
    ],
    [
      "¿Me ayudan a elegir una planta para mi casa?",
      "¡Claro! Contanos cuánta luz tiene el lugar y si tenés mascotas, y te recomendamos las plantas que mejor se adapten.",
    ],
    [
      "¿Puedo reservar una planta?",
      "Sí, podés reservarla por WhatsApp y te la guardamos hasta 48 horas.",
    ],
    [
      "¿Hacen trasplantes?",
      "Sí, si comprás la maceta acá te trasplantamos la planta en el momento, con tierra incluida.",
    ],
    [
      "¿Tienen plantas aptas para mascotas?",
      "Sí, tenemos una selección de plantas no tóxicas para perros y gatos, como la calathea, el helecho de Boston y la peperomia.",
    ],
  ];
  return {
    nombre: "Vivero Los Aromos",
    rubro: "Vivero · Plantas de interior y exterior",
    frase: "Plantas sanas, macetas lindas y alguien que te asesora de verdad.",
    horarios: "Lunes a sábado de 8 a 19 h · Domingos de 9 a 13 h",
    direccion: "Av. de los Aromos 1234, Buenos Aires (dirección de ejemplo)",
    whatsapp: "+54 9 11 0000-0000",
    color: COLOR_POR_DEFECTO,
    faqs: faqs.map(([pregunta, respuesta]) => ({ id: nuevoId(), pregunta, respuesta })),
  };
}

/* ---------- Saneado ---------- */

function texto(valor: unknown, max: number): string {
  if (typeof valor !== "string") return "";
  // Saca caracteres de control (deja saltos de línea) y recorta largo.
  return valor.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").slice(0, max);
}

export function colorValido(valor: unknown): string {
  return typeof valor === "string" && /^#[0-9a-fA-F]{6}$/.test(valor) ? valor : COLOR_POR_DEFECTO;
}

/** Valida y recorta cualquier objeto que venga de localStorage o del hash. */
export function sanearNegocio(entrada: unknown): Negocio {
  const base = negocioVacio();
  if (!entrada || typeof entrada !== "object") return base;
  const o = entrada as Record<string, unknown>;
  const faqsCrudas = Array.isArray(o.faqs) ? o.faqs.slice(0, LIMITES.maxFaqs) : [];
  const faqs: Faq[] = faqsCrudas
    .filter((f): f is Record<string, unknown> => !!f && typeof f === "object")
    .map((f) => ({
      id: typeof f.id === "string" && f.id.length <= 64 ? f.id : nuevoId(),
      pregunta: texto(f.pregunta, LIMITES.campoLargo),
      respuesta: texto(f.respuesta, LIMITES.respuestaFaq),
    }));
  return {
    nombre: texto(o.nombre, LIMITES.campoCorto),
    rubro: texto(o.rubro, LIMITES.campoCorto),
    frase: texto(o.frase, LIMITES.campoLargo),
    horarios: texto(o.horarios, LIMITES.campoLargo),
    direccion: texto(o.direccion, LIMITES.campoLargo),
    whatsapp: texto(o.whatsapp, 40),
    color: colorValido(o.color),
    faqs,
  };
}

export function estaConfigurado(n: Negocio): boolean {
  return n.nombre.trim().length > 0;
}

/* ---------- localStorage ---------- */

function leerJson(clave: string): unknown {
  try {
    const crudo = localStorage.getItem(clave);
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

function escribirJson(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento lleno o bloqueado: seguimos sin guardar */
  }
}

export function cargarNegocio(): Negocio {
  return sanearNegocio(leerJson(CLAVE_CONFIG));
}

export function guardarNegocio(n: Negocio): void {
  escribirJson(CLAVE_CONFIG, n);
}

export function cargarSinRespuesta(): PreguntaSinRespuesta[] {
  const crudo = leerJson(CLAVE_SIN_RESPUESTA);
  if (!Array.isArray(crudo)) return [];
  return crudo
    .filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
    .map((p) => ({
      id: typeof p.id === "string" ? p.id : nuevoId(),
      pregunta: texto(p.pregunta, LIMITES.caracteresPorMensaje),
      fecha: typeof p.fecha === "string" ? p.fecha : new Date().toISOString(),
    }))
    .filter((p) => p.pregunta.trim().length > 0);
}

export function guardarSinRespuesta(lista: PreguntaSinRespuesta[]): void {
  escribirJson(CLAVE_SIN_RESPUESTA, lista.slice(0, 100));
}

export function registrarSinRespuesta(pregunta: string): void {
  const lista = cargarSinRespuesta();
  const normal = pregunta.trim().toLowerCase();
  if (lista.some((p) => p.pregunta.trim().toLowerCase() === normal)) return;
  lista.unshift({ id: nuevoId(), pregunta: pregunta.trim(), fecha: new Date().toISOString() });
  guardarSinRespuesta(lista);
}

/* ---------- Link compartible (hash comprimido) ---------- */

export function negocioAHash(n: Negocio): string {
  // Sacamos los ids para que el link sea más corto.
  const liviano = { ...n, faqs: n.faqs.map(({ pregunta, respuesta }) => ({ pregunta, respuesta })) };
  return "c=" + compressToEncodedURIComponent(JSON.stringify(liviano));
}

export function negocioDesdeHash(hash: string): Negocio | null {
  const limpio = hash.replace(/^#/, "");
  if (!limpio.startsWith("c=")) return null;
  try {
    const json = decompressFromEncodedURIComponent(limpio.slice(2));
    if (!json) return null;
    const n = sanearNegocio(JSON.parse(json));
    return estaConfigurado(n) ? n : null;
  } catch {
    return null;
  }
}

export function linkDeLanding(n: Negocio): string {
  return `${window.location.origin}/#${negocioAHash(n)}`;
}
