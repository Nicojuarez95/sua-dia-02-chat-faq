import { useEffect, useState } from "react";

export function navegar(ruta: string): void {
  if (window.location.pathname === ruta) return;
  window.history.pushState(null, "", ruta);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}

export function useRuta(): string {
  const [ruta, setRuta] = useState(window.location.pathname);
  useEffect(() => {
    const alCambiar = () => setRuta(window.location.pathname);
    window.addEventListener("popstate", alCambiar);
    return () => window.removeEventListener("popstate", alCambiar);
  }, []);
  return ruta.replace(/\/+$/, "") || "/";
}
