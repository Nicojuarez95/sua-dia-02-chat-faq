import { useMemo } from "react";
import Landing from "./components/Landing";
import Editor from "./components/Editor";
import { cargarNegocio, negocioDesdeHash } from "./lib/config";
import { navegar, useRuta } from "./lib/router";

export default function App() {
  const ruta = useRuta();

  // El hash solo se lee al entrar: un link compartido manda sobre lo guardado.
  const compartido = useMemo(() => negocioDesdeHash(window.location.hash), []);

  if (ruta === "/editar") return <Editor />;
  if (ruta === "/") {
    return compartido ? (
      <Landing negocio={compartido} compartido />
    ) : (
      <Landing negocio={cargarNegocio()} compartido={false} />
    );
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">Esta página no existe</h1>
      <button
        type="button"
        onClick={() => navegar("/")}
        className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white"
      >
        Volver al inicio
      </button>
    </main>
  );
}
