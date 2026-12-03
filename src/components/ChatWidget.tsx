import { useEffect, useRef, useState, type FormEvent } from "react";
import { LIMITES, nuevoId, registrarSinRespuesta } from "../lib/config";
import { preguntar } from "../lib/chat";
import { linkWhatsApp } from "../lib/whatsapp";
import type { MensajeChat, Negocio } from "../lib/types";

const CLAVE_CONTADOR = "sua-faq:mensajes-sesion";

function leerContador(): number {
  try {
    return Number(sessionStorage.getItem(CLAVE_CONTADOR)) || 0;
  } catch {
    return 0;
  }
}

function guardarContador(n: number): void {
  try {
    sessionStorage.setItem(CLAVE_CONTADOR, String(n));
  } catch {
    /* sin sessionStorage: el límite vive solo en memoria */
  }
}

interface Props {
  negocio: Negocio;
  abierto: boolean;
  onCambiarAbierto: (abierto: boolean) => void;
}

export default function ChatWidget({ negocio, abierto, onCambiarAbierto }: Props) {
  const [mensajes, setMensajes] = useState<MensajeChat[]>(() => [
    {
      id: "bienvenida",
      rol: "assistant",
      texto: `¡Hola! Soy el asistente de ${negocio.nombre}. Preguntame lo que necesites sobre horarios, envíos, pagos y más.`,
    },
  ]);
  const [entrada, setEntrada] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [modoDemo, setModoDemo] = useState(false);
  const [enviados, setEnviados] = useState(leerContador);
  const listaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const agotado = enviados >= LIMITES.mensajesPorSesion;
  const sugerencias = negocio.faqs
    .map((f) => f.pregunta.trim())
    .filter(Boolean)
    .slice(0, 3);
  const mostrarSugerencias = !mensajes.some((m) => m.rol === "user") && sugerencias.length > 0;

  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, escribiendo]);

  useEffect(() => {
    if (abierto) inputRef.current?.focus({ preventScroll: true });
  }, [abierto]);

  async function enviar(textoCrudo: string) {
    const texto = textoCrudo.trim().slice(0, LIMITES.caracteresPorMensaje);
    if (!texto || escribiendo || agotado) return;

    const historial = mensajes.filter((m) => m.id !== "bienvenida");
    const mensajeUsuario: MensajeChat = { id: nuevoId(), rol: "user", texto };
    setMensajes((prev) => [...prev, mensajeUsuario]);
    setEntrada("");
    setEscribiendo(true);
    const total = enviados + 1;
    setEnviados(total);
    guardarContador(total);

    const r = await preguntar(negocio, historial, texto);
    setModoDemo(r.demo);
    if (r.sinRespuesta) registrarSinRespuesta(texto);
    setMensajes((prev) => [
      ...prev,
      {
        id: nuevoId(),
        rol: "assistant",
        texto: r.respuesta,
        sinRespuesta: r.sinRespuesta,
        preguntaOriginal: texto,
      },
    ]);
    setEscribiendo(false);
  }

  function alEnviar(e: FormEvent) {
    e.preventDefault();
    void enviar(entrada);
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => onCambiarAbierto(true)}
        className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-marca px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/15 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
        aria-label="Abrir chat de preguntas frecuentes"
      >
        <IconoChat />
        ¿Tenés una consulta?
      </button>
    );
  }

  return (
    <section
      aria-label={`Chat con ${negocio.nombre}`}
      className="fixed inset-x-0 bottom-0 z-40 flex h-[85dvh] flex-col overflow-hidden rounded-t-3xl border border-stone-200 bg-white shadow-2xl shadow-black/20 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:h-[600px] sm:max-h-[calc(100dvh-2rem)] sm:w-[380px] sm:rounded-3xl"
    >
      <header className="flex items-center gap-3 bg-marca px-4 py-3 text-white">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
          {negocio.nombre.trim().charAt(0).toUpperCase() || "?"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{negocio.nombre}</p>
          <p className="text-xs text-white/80">Responde al toque</p>
        </div>
        {modoDemo && (
          <span
            className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase"
            title="Sin conexión con la IA: respondo buscando en las preguntas frecuentes."
          >
            Modo demo
          </span>
        )}
        <button
          type="button"
          onClick={() => onCambiarAbierto(false)}
          className="rounded-full p-1.5 hover:bg-white/15"
          aria-label="Cerrar chat"
        >
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div ref={listaRef} className="flex-1 space-y-3 overflow-y-auto bg-stone-50 px-3 py-4" aria-live="polite">
        {mensajes.map((m) => (
          <Burbuja key={m.id} mensaje={m} whatsapp={negocio.whatsapp} nombreNegocio={negocio.nombre} />
        ))}
        {escribiendo && (
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-3.5 py-3 shadow-sm">
              <span className="punto-escribiendo size-1.5 rounded-full bg-stone-400" />
              <span className="punto-escribiendo size-1.5 rounded-full bg-stone-400 [animation-delay:150ms]" />
              <span className="punto-escribiendo size-1.5 rounded-full bg-stone-400 [animation-delay:300ms]" />
            </div>
            escribiendo…
          </div>
        )}
      </div>

      {mostrarSugerencias && (
        <div className="flex flex-wrap gap-2 border-t border-stone-100 px-3 pt-3 pb-1">
          {sugerencias.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void enviar(s)}
              disabled={escribiendo}
              className="rounded-full border border-marca/40 bg-marca/5 px-3 py-1.5 text-xs font-medium text-marca transition hover:bg-marca/10 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={alEnviar} className="border-t border-stone-100 p-3">
        {agotado ? (
          <p className="rounded-xl bg-stone-100 px-3 py-2.5 text-center text-xs text-stone-600">
            Llegaste al límite de {LIMITES.mensajesPorSesion} mensajes de esta sesión. Para seguir, escribinos por WhatsApp.
          </p>
        ) : (
          <div className="flex items-end gap-2">
            <label htmlFor="chat-entrada" className="sr-only">
              Tu pregunta
            </label>
            <textarea
              id="chat-entrada"
              ref={inputRef}
              rows={1}
              value={entrada}
              maxLength={LIMITES.caracteresPorMensaje}
              onChange={(e) => setEntrada(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void enviar(entrada);
                }
              }}
              placeholder="Escribí tu pregunta…"
              className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20"
            />
            <button
              type="submit"
              disabled={!entrada.trim() || escribiendo}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-marca text-white transition hover:brightness-110 disabled:opacity-40"
              aria-label="Enviar"
            >
              <svg viewBox="0 0 20 20" className="size-5" fill="currentColor">
                <path d="M3.4 2.6a.75.75 0 0 0-1 .9l1.9 6.5-1.9 6.5a.75.75 0 0 0 1 .9l14-7a.75.75 0 0 0 0-1.4l-14-7Z" />
              </svg>
            </button>
          </div>
        )}
        {!agotado && entrada.length > LIMITES.caracteresPorMensaje * 0.8 && (
          <p className="mt-1 text-right text-[11px] text-stone-400">
            {entrada.length}/{LIMITES.caracteresPorMensaje}
          </p>
        )}
      </form>
    </section>
  );
}

function Burbuja({
  mensaje,
  whatsapp,
  nombreNegocio,
}: {
  mensaje: MensajeChat;
  whatsapp: string;
  nombreNegocio: string;
}) {
  const esUsuario = mensaje.rol === "user";
  const link =
    mensaje.sinRespuesta && mensaje.preguntaOriginal
      ? linkWhatsApp(whatsapp, `¡Hola ${nombreNegocio}! Tengo una consulta: ${mensaje.preguntaOriginal}`)
      : null;

  return (
    <div className={`flex flex-col ${esUsuario ? "items-end" : "items-start"}`}>
      {/* React escapa el texto: nunca se interpreta como HTML. */}
      <p
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap shadow-sm ${
          esUsuario ? "rounded-br-md bg-marca text-white" : "rounded-bl-md bg-white text-stone-800"
        }`}
      >
        {mensaje.texto}
      </p>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#1f8f4e] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
        >
          <IconoChat className="size-4" />
          Hablar con una persona
        </a>
      )}
    </div>
  );
}

function IconoChat({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}
