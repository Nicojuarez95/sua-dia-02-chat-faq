/** Deja solo dígitos (wa.me no acepta +, espacios ni guiones). */
export function soloDigitos(numero: string): string {
  return numero.replace(/\D/g, "");
}

export function linkWhatsApp(numero: string, mensaje?: string): string | null {
  const digitos = soloDigitos(numero);
  if (digitos.length < 8) return null;
  const texto = mensaje ? `?text=${encodeURIComponent(mensaje)}` : "";
  return `https://wa.me/${digitos}${texto}`;
}
