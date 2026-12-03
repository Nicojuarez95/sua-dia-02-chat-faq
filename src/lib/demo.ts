import type { Faq } from "./types";

/** Minúsculas, sin tildes ni signos. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const VACIAS = new Set(
  (
    "a al algo alguna alguno algun ante bajo cada como con cual cuales cuando de del desde " +
    "el ella ellos en entre era es esa ese eso esta este esto estan hay la las le les lo los mas me mi " +
    "mis muy no nos o para pero por que quien se si sin sobre son su sus te tenes tengo tu tus un una " +
    "uno unos unas y ya yo hola buenas buen dia tardes noches quiero queria saber consulta pregunta " +
    "puedo podes pueden puede ustedes vos usted hacen hace tienen tiene"
  ).split(" "),
);

/** Agrupa palabras parecidas bajo una misma raíz temática. */
const SINONIMOS: Record<string, string> = {
  abren: "horario", abre: "horario", abierto: "horario", abiertos: "horario", cierran: "horario",
  cierra: "horario", hora: "horario", horas: "horario", horarios: "horario", atienden: "horario",
  domingo: "domingo", domingos: "domingo", feriado: "domingo", feriados: "domingo",
  envio: "envio", envios: "envio", envian: "envio", mandan: "envio", delivery: "envio", domicilio: "envio",
  llevan: "envio", entregan: "envio", entrega: "envio",
  pago: "pago", pagos: "pago", pagar: "pago", tarjeta: "pago", tarjetas: "pago",
  efectivo: "pago", debito: "pago", credito: "pago", transferencia: "pago", mercadopago: "pago", cuotas: "pago",
  precio: "precio", precios: "precio", cuesta: "precio", cuestan: "precio", sale: "precio", salen: "precio",
  valor: "precio", costo: "precio",
  donde: "direccion", direccion: "direccion", ubicados: "direccion", ubicacion: "direccion", quedan: "direccion",
  local: "direccion", llegar: "direccion",
  perro: "mascota", perros: "mascota", gato: "mascota", gatos: "mascota", mascotas: "mascota",
};

function raiz(palabra: string): string {
  if (SINONIMOS[palabra]) return SINONIMOS[palabra];
  // "Stemming" casero: plural y largo máximo para que "plantas" ≈ "planta" ≈ "plantar".
  let p = palabra;
  if (p.length > 4 && p.endsWith("es")) p = p.slice(0, -2);
  else if (p.length > 3 && p.endsWith("s")) p = p.slice(0, -1);
  return p.slice(0, 6);
}

export function palabrasClave(texto: string): string[] {
  return [
    ...new Set(
      normalizar(texto)
        .split(" ")
        .filter((p) => p.length > 1 && !VACIAS.has(p))
        .map(raiz),
    ),
  ];
}

export interface Coincidencia {
  faq: Faq;
  puntaje: number;
}

/**
 * Busca la pregunta frecuente más parecida.
 * Puntaje = proporción de palabras clave de la consulta que aparecen en la pregunta
 * (peso 1) o solo en la respuesta (peso 0.4, no alcanza el umbral por sí sola).
 */
export function mejorCoincidencia(consulta: string, faqs: Faq[]): Coincidencia | null {
  const claves = palabrasClave(consulta);
  if (claves.length === 0) return null;

  let mejor: Coincidencia | null = null;
  for (const faq of faqs) {
    const enPregunta = new Set(palabrasClave(faq.pregunta));
    const enRespuesta = new Set(palabrasClave(faq.respuesta));
    let puntos = 0;
    for (const c of claves) {
      if (enPregunta.has(c)) puntos += 1;
      else if (enRespuesta.has(c)) puntos += 0.4; // solo en la respuesta no alcanza por sí sola
    }
    const puntaje = puntos / claves.length;
    if (!mejor || puntaje > mejor.puntaje) mejor = { faq, puntaje };
  }
  return mejor;
}

export const UMBRAL_DEMO = 0.5;

const SALUDO = /^(hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que tal|hey)\b/;
const GRACIAS = /^(gracias|muchas gracias|genial|perfecto|dale|ok|joya|barbaro)\b/;

export interface RespuestaDemo {
  respuesta: string;
  sinRespuesta: boolean;
}

export function responderDemo(consulta: string, faqs: Faq[], nombreNegocio: string): RespuestaDemo {
  const n = normalizar(consulta);
  const claves = palabrasClave(consulta);
  if (claves.length === 0 && SALUDO.test(n)) {
    return {
      respuesta: `¡Hola! Soy el asistente de ${nombreNegocio || "este negocio"}. ¿En qué te puedo ayudar?`,
      sinRespuesta: false,
    };
  }
  if (claves.length === 0 && GRACIAS.test(n)) {
    return { respuesta: "¡De nada! Si tenés otra duda, acá estoy.", sinRespuesta: false };
  }
  const m = mejorCoincidencia(consulta, faqs);
  if (m && m.puntaje >= UMBRAL_DEMO) return { respuesta: m.faq.respuesta, sinRespuesta: false };
  return {
    respuesta:
      "Uy, ese dato no lo tengo. Si querés, te paso con una persona del equipo para que te responda.",
    sinRespuesta: true,
  };
}
