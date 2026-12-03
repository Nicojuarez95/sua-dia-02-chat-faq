import { useEffect, useState, type CSSProperties } from "react";
import ChatWidget from "./ChatWidget";
import Footer from "./Footer";
import { estaConfigurado, guardarNegocio, negocioEjemplo } from "../lib/config";
import { navegar } from "../lib/router";
import { linkWhatsApp } from "../lib/whatsapp";
import type { Negocio } from "../lib/types";

interface Props {
  negocio: Negocio;
  compartido: boolean;
}

export default function Landing({ negocio, compartido }: Props) {
  const [chatAbierto, setChatAbierto] = useState(false);

  useEffect(() => {
    document.title = estaConfigurado(negocio) ? `${negocio.nombre} · Preguntas frecuentes` : "Tu landing con chat";
    // En pantallas grandes el chat arranca abierto.
    if (estaConfigurado(negocio) && window.matchMedia("(min-width: 1024px)").matches) setChatAbierto(true);
  }, [negocio]);

  if (!estaConfigurado(negocio)) return <SinConfigurar />;

  const wa = linkWhatsApp(negocio.whatsapp, `¡Hola ${negocio.nombre}! Quería hacerles una consulta.`);
  const estilo = { "--marca": negocio.color } as CSSProperties;

  return (
    <div style={estilo} className="flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28">
        <nav className="flex items-center justify-between py-4">
          <span className="text-sm font-semibold text-stone-500">{negocio.rubro}</span>
          {!compartido && (
            <button
              type="button"
              onClick={() => navegar("/editar")}
              className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
            >
              Editar mi landing
            </button>
          )}
        </nav>

        <section className="relative overflow-hidden rounded-3xl bg-marca px-6 py-12 text-white sm:px-10 sm:py-16">
          <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 size-40 rounded-full bg-white/5" />
          <h1 className="relative text-3xl leading-tight font-bold sm:text-5xl">{negocio.nombre}</h1>
          {negocio.frase && <p className="relative mt-3 max-w-xl text-base text-white/90 sm:text-lg">{negocio.frase}</p>}
          <div className="relative mt-8 flex flex-wrap gap-3">
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-stone-900 shadow-sm hover:bg-stone-100"
              >
                <IconoWhatsApp />
                Escribinos por WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => setChatAbierto(true)}
              className="inline-flex items-center rounded-full border border-white/50 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Preguntale al asistente
            </button>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          {negocio.horarios && <Dato titulo="Horarios" texto={negocio.horarios} icono="🕘" />}
          {negocio.direccion && <Dato titulo="Dirección" texto={negocio.direccion} icono="📍" />}
        </section>

        {negocio.faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold text-stone-900">Preguntas frecuentes</h2>
            <div className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
              {negocio.faqs
                .filter((f) => f.pregunta.trim() && f.respuesta.trim())
                .map((f) => (
                  <details key={f.id} className="group px-5 py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-stone-800">
                      {f.pregunta}
                      <span className="text-marca transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-stone-600">{f.respuesta}</p>
                  </details>
                ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
      <ChatWidget negocio={negocio} abierto={chatAbierto} onCambiarAbierto={setChatAbierto} />
    </div>
  );
}

function Dato({ titulo, texto, icono }: { titulo: string; texto: string; icono: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-stone-500 uppercase">
        <span aria-hidden="true">{icono}</span>
        {titulo}
      </p>
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-stone-800">{texto}</p>
    </div>
  );
}

function SinConfigurar() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-[#2f6b3f] text-2xl text-white">💬</div>
        <h1 className="text-2xl font-bold text-stone-900">Tu landing con chat de preguntas frecuentes</h1>
        <p className="text-sm leading-relaxed text-stone-600">
          Cargá los datos de tu negocio y las preguntas que más te hacen. El chat responde solo, las 24 horas, y lo que no
          sabe te lo deja anotado.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navegar("/editar")}
            className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700"
          >
            Configurar mi negocio
          </button>
          <button
            type="button"
            onClick={() => {
              guardarNegocio(negocioEjemplo());
              window.location.reload();
            }}
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            Ver un ejemplo
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function IconoWhatsApp() {
  return (
    // Ícono genérico de teléfono (sin logos de terceros).
    <svg viewBox="0 0 24 24" className="size-5 text-[#1f8f4e]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}
