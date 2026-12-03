export interface Faq {
  id: string;
  pregunta: string;
  respuesta: string;
}

export interface Negocio {
  nombre: string;
  rubro: string;
  frase: string;
  horarios: string;
  direccion: string;
  whatsapp: string;
  color: string;
  faqs: Faq[];
}

export interface PreguntaSinRespuesta {
  id: string;
  pregunta: string;
  fecha: string;
}

export interface MensajeChat {
  id: string;
  rol: "user" | "assistant";
  texto: string;
  sinRespuesta?: boolean;
  preguntaOriginal?: string;
}

/** Lo que devuelve /api/chat */
export interface RespuestaApi {
  respuesta?: string;
  sinRespuesta?: boolean;
  demo?: boolean;
  error?: string;
}
