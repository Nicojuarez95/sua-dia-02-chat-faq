import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Footer from "./Footer";
import {
  LIMITES,
  cargarNegocio,
  cargarSinRespuesta,
  colorValido,
  estaConfigurado,
  guardarNegocio,
  guardarSinRespuesta,
  linkDeLanding,
  negocioEjemplo,
  nuevoId,
} from "../lib/config";
import { navegar } from "../lib/router";
import { soloDigitos } from "../lib/whatsapp";
import type { Faq, Negocio, PreguntaSinRespuesta } from "../lib/types";

type CampoTexto = Exclude<keyof Negocio, "faqs" | "color">;

const CAMPOS: Array<{ clave: CampoTexto; etiqueta: string; placeholder: string; largo?: boolean; max: number }> = [
  { clave: "nombre", etiqueta: "Nombre del negocio", placeholder: "Ej: Panadería La Espiga", max: LIMITES.campoCorto },
  { clave: "rubro", etiqueta: "Rubro", placeholder: "Ej: Panadería y pastelería", max: LIMITES.campoCorto },
  { clave: "frase", etiqueta: "Frase corta", placeholder: "Lo que te hace distinto, en una línea", max: LIMITES.campoLargo },
  { clave: "horarios", etiqueta: "Horarios", placeholder: "Ej: Lunes a viernes de 9 a 18 h", largo: true, max: LIMITES.campoLargo },
  { clave: "direccion", etiqueta: "Dirección", placeholder: "Calle, número y localidad", max: LIMITES.campoLargo },
  { clave: "whatsapp", etiqueta: "Número de WhatsApp", placeholder: "+54 9 11 0000-0000", max: 40 },
];

export default function Editor() {
  const [negocio, setNegocio] = useState<Negocio>(cargarNegocio);
  const [sinRespuesta, setSinRespuesta] = useState<PreguntaSinRespuesta[]>(cargarSinRespuesta);
  const [aviso, setAviso] = useState<string | null>(null);
  const [linkManual, setLinkManual] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Editar mi landing";
  }, []);

  // Autoguardado en localStorage.
  useEffect(() => {
    guardarNegocio(negocio);
  }, [negocio]);

  // Si el chat anota preguntas en otra pestaña, las traemos.
  useEffect(() => {
    const alEnfocar = () => setSinRespuesta(cargarSinRespuesta());
    window.addEventListener("focus", alEnfocar);
    return () => window.removeEventListener("focus", alEnfocar);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 2500);
    return () => clearTimeout(t);
  }, [aviso]);

  const cambiar = (clave: CampoTexto, valor: string) => setNegocio((n) => ({ ...n, [clave]: valor }));

  const cambiarFaq = (id: string, cambios: Partial<Faq>) =>
    setNegocio((n) => ({ ...n, faqs: n.faqs.map((f) => (f.id === id ? { ...f, ...cambios } : f)) }));

  const borrarFaq = (id: string) => setNegocio((n) => ({ ...n, faqs: n.faqs.filter((f) => f.id !== id) }));

  const moverFaq = (indice: number, delta: -1 | 1) =>
    setNegocio((n) => {
      const destino = indice + delta;
      if (destino < 0 || destino >= n.faqs.length) return n;
      const faqs = [...n.faqs];
      [faqs[indice], faqs[destino]] = [faqs[destino], faqs[indice]];
      return { ...n, faqs };
    });

  const agregarFaq = (pregunta = "", respuesta = "") => {
    if (negocio.faqs.length >= LIMITES.maxFaqs) {
      setAviso(`Llegaste al máximo de ${LIMITES.maxFaqs} preguntas.`);
      return false;
    }
    setNegocio((n) => ({ ...n, faqs: [...n.faqs, { id: nuevoId(), pregunta, respuesta }] }));
    return true;
  };

  const cargarEjemplo = () => {
    if (estaConfigurado(negocio) && !window.confirm("Esto reemplaza los datos que cargaste. ¿Seguimos?")) return;
    setNegocio(negocioEjemplo());
    setAviso("Cargamos el ejemplo de Vivero Los Aromos.");
  };

  const responder = (item: PreguntaSinRespuesta, respuesta: string) => {
    if (!agregarFaq(item.pregunta, respuesta)) return;
    descartar(item.id);
    setAviso("Listo: la sumamos a tus preguntas frecuentes.");
  };

  const descartar = (id: string) => {
    const lista = cargarSinRespuesta().filter((p) => p.id !== id);
    guardarSinRespuesta(lista);
    setSinRespuesta(lista);
  };

  const copiarLink = async () => {
    if (!estaConfigurado(negocio)) {
      setAviso("Primero poné el nombre del negocio.");
      return;
    }
    const link = linkDeLanding(negocio);
    try {
      await navigator.clipboard.writeText(link);
      setLinkManual(null);
      setAviso("¡Link copiado! Pegalo donde quieras compartirlo.");
    } catch {
      setLinkManual(link);
    }
  };

  const estilo = { "--marca": negocio.color } as CSSProperties;
  const digitosWa = soloDigitos(negocio.whatsapp);

  return (
    <div style={estilo} className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <h1 className="text-base font-bold whitespace-nowrap text-stone-900">Editar mi landing</h1>
          <div className="flex gap-2 whitespace-nowrap">
            <button
              type="button"
              onClick={() => navegar("/")}
              className="rounded-full border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              Ver landing
            </button>
            <button
              type="button"
              onClick={() => void copiarLink()}
              className="rounded-full bg-marca px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110"
            >
              Copiar link de mi landing
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
        {linkManual && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
            <p className="mb-2 font-medium text-amber-900">No pudimos copiar solo. Copialo a mano:</p>
            <input
              readOnly
              value={linkManual}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
            />
          </div>
        )}

        <Tarjeta
          titulo="Datos del negocio"
          accion={
            <button
              type="button"
              onClick={cargarEjemplo}
              className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              Cargar ejemplo
            </button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {CAMPOS.map((c) => (
              <label key={c.clave} className={`block ${c.largo || c.clave === "frase" ? "sm:col-span-2" : ""}`}>
                <span className="mb-1 block text-xs font-semibold text-stone-600">{c.etiqueta}</span>
                {c.largo ? (
                  <textarea
                    value={negocio[c.clave]}
                    maxLength={c.max}
                    rows={2}
                    placeholder={c.placeholder}
                    onChange={(e) => cambiar(c.clave, e.target.value)}
                    className={claseInput}
                  />
                ) : (
                  <input
                    type={c.clave === "whatsapp" ? "tel" : "text"}
                    value={negocio[c.clave]}
                    maxLength={c.max}
                    placeholder={c.placeholder}
                    onChange={(e) => cambiar(c.clave, e.target.value)}
                    className={claseInput}
                  />
                )}
                {c.clave === "whatsapp" && negocio.whatsapp && digitosWa.length < 8 && (
                  <span className="mt-1 block text-xs text-amber-700">
                    Revisá el número: incluí código de país y de área.
                  </span>
                )}
              </label>
            ))}
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-600">Color principal</span>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={negocio.color}
                  onChange={(e) => setNegocio((n) => ({ ...n, color: colorValido(e.target.value) }))}
                  className="h-11 w-16 cursor-pointer rounded-lg border border-stone-200 bg-white p-1"
                />
                <span className="font-mono text-xs text-stone-500">{negocio.color}</span>
              </div>
            </label>
          </div>
        </Tarjeta>

        <Tarjeta
          titulo={`Preguntas frecuentes (${negocio.faqs.length})`}
          accion={
            <button
              type="button"
              onClick={() => agregarFaq()}
              className="rounded-full bg-marca px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110"
            >
              + Agregar
            </button>
          }
        >
          {negocio.faqs.length === 0 ? (
            <p className="rounded-xl bg-stone-50 p-4 text-center text-sm text-stone-500">
              Todavía no cargaste preguntas. Sumá las que más te hacen por WhatsApp o tocá “Cargar ejemplo”.
            </p>
          ) : (
            <ol className="space-y-3">
              {negocio.faqs.map((f, i) => (
                <li key={f.id} className="rounded-2xl border border-stone-200 bg-stone-50/60 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-400">#{i + 1}</span>
                    <div className="flex gap-1">
                      <BotonIcono etiqueta="Subir" onClick={() => moverFaq(i, -1)} deshabilitado={i === 0}>
                        ↑
                      </BotonIcono>
                      <BotonIcono
                        etiqueta="Bajar"
                        onClick={() => moverFaq(i, 1)}
                        deshabilitado={i === negocio.faqs.length - 1}
                      >
                        ↓
                      </BotonIcono>
                      <BotonIcono etiqueta="Borrar" onClick={() => borrarFaq(f.id)} peligro>
                        ✕
                      </BotonIcono>
                    </div>
                  </div>
                  <input
                    value={f.pregunta}
                    maxLength={LIMITES.campoLargo}
                    placeholder="Pregunta"
                    aria-label={`Pregunta ${i + 1}`}
                    onChange={(e) => cambiarFaq(f.id, { pregunta: e.target.value })}
                    className={`${claseInput} font-medium`}
                  />
                  <textarea
                    value={f.respuesta}
                    maxLength={LIMITES.respuestaFaq}
                    rows={2}
                    placeholder="Respuesta"
                    aria-label={`Respuesta ${i + 1}`}
                    onChange={(e) => cambiarFaq(f.id, { respuesta: e.target.value })}
                    className={`${claseInput} mt-2`}
                  />
                </li>
              ))}
            </ol>
          )}
        </Tarjeta>

        <Tarjeta titulo={`Preguntas sin respuesta (${sinRespuesta.length})`}>
          <p className="mb-3 text-xs text-stone-500">
            Lo que el chat no supo contestar en este navegador. Respondelas y pasan a tus preguntas frecuentes.
          </p>
          {sinRespuesta.length === 0 ? (
            <p className="rounded-xl bg-stone-50 p-4 text-center text-sm text-stone-500">
              Por ahora nada. ¡El chat viene respondiendo todo!
            </p>
          ) : (
            <ul className="space-y-3">
              {sinRespuesta.map((p) => (
                <ItemSinRespuesta key={p.id} item={p} onResponder={responder} onDescartar={descartar} />
              ))}
            </ul>
          )}
        </Tarjeta>
      </main>

      {aviso && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm rounded-xl bg-stone-900 px-4 py-3 text-center text-sm text-white shadow-lg"
        >
          {aviso}
        </div>
      )}
      <Footer />
    </div>
  );
}

const claseInput =
  "w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20";

function Tarjeta({ titulo, accion, children }: { titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-stone-900">{titulo}</h2>
        {accion}
      </div>
      {children}
    </section>
  );
}

function BotonIcono({
  etiqueta,
  onClick,
  deshabilitado,
  peligro,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  deshabilitado?: boolean;
  peligro?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deshabilitado}
      aria-label={etiqueta}
      title={etiqueta}
      className={`flex size-8 items-center justify-center rounded-lg border text-sm disabled:opacity-30 ${
        peligro
          ? "border-red-200 text-red-600 hover:bg-red-50"
          : "border-stone-200 text-stone-600 hover:bg-stone-100"
      }`}
    >
      {children}
    </button>
  );
}

function ItemSinRespuesta({
  item,
  onResponder,
  onDescartar,
}: {
  item: PreguntaSinRespuesta;
  onResponder: (item: PreguntaSinRespuesta, respuesta: string) => void;
  onDescartar: (id: string) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [respuesta, setRespuesta] = useState("");
  const fecha = new Date(item.fecha).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });

  return (
    <li className="rounded-2xl border border-stone-200 p-3">
      <p className="text-sm font-medium text-stone-800">“{item.pregunta}”</p>
      <p className="mt-0.5 text-[11px] text-stone-400">{fecha}</p>
      {abierto ? (
        <div className="mt-3">
          <textarea
            value={respuesta}
            maxLength={LIMITES.respuestaFaq}
            rows={2}
            autoFocus
            placeholder="Escribí la respuesta"
            onChange={(e) => setRespuesta(e.target.value)}
            className={claseInput}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={!respuesta.trim()}
              onClick={() => onResponder(item, respuesta.trim())}
              className="rounded-full bg-marca px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              Guardar como pregunta frecuente
            </button>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="rounded-full bg-marca px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-110"
          >
            Responder
          </button>
          <button
            type="button"
            onClick={() => onDescartar(item.id)}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100"
          >
            Descartar
          </button>
        </div>
      )}
    </li>
  );
}
