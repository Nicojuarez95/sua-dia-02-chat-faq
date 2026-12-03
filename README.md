# Chat de preguntas frecuentes para pymes · Día 02 #100DíasSua

Una landing simple para cualquier negocio chico, con un **chat de IA que responde las preguntas frecuentes** las 24 horas. Lo que el chat no sabe, no lo inventa: lo anota en "Preguntas sin respuesta" y le ofrece al cliente hablar con una persona por WhatsApp.

Proyecto del **Día 02** del reto #100DíasSua de [Sua Studio](https://suastudio.com.ar).

## Qué tiene

- **`/`** — Landing del negocio: nombre, rubro, frase, horarios, dirección, botón de WhatsApp, lista de preguntas frecuentes y el chat flotante (abajo a la derecha; en pantallas grandes arranca abierto).
- **`/editar`** — Panel del dueño:
  - Datos del negocio y color principal.
  - Preguntas frecuentes: agregar, editar, borrar y reordenar.
  - **Cargar ejemplo**: completa todo con "Vivero Los Aromos" (negocio inventado, 10 preguntas).
  - **Preguntas sin respuesta**: lo que el chat no supo contestar, con botón **Responder** que la convierte en pregunta frecuente.
  - **Copiar link de mi landing**: genera una URL con toda la configuración comprimida en el hash.
- **Chat**: burbujas tipo mensajería, indicador "escribiendo…", 3 sugerencias rápidas (las primeras preguntas frecuentes), botón "Hablar con una persona" que abre `wa.me` con la pregunta ya escrita. Límite de 20 mensajes por sesión y 500 caracteres por mensaje.

## Stack

- Vite + React + TypeScript + Tailwind CSS v4.
- Sin base de datos: la configuración vive en `localStorage` y se comparte en la URL (`#c=…`, comprimido con `lz-string`).
- Función serverless `api/chat.ts` (formato Vercel) que llama a la API de Claude con el modelo `claude-haiku-5-5` y `max_tokens: 300`.

## Correrlo en local

```bash
npm i
npm run dev
```

Abrí <http://localhost:5173>. Con `npm run dev` **solo corre el front**: no existe `/api/chat`, así que el chat funciona en **modo demo** (ver abajo). Para probar la IA de verdad:

```bash
npm i -g vercel
cp .env.example .env      # y completá ANTHROPIC_API_KEY
vercel dev
```

`vercel dev` levanta el front y la función `api/chat.ts` juntos (la primera vez te pide vincular el proyecto a tu cuenta de Vercel).

Otros comandos:

```bash
npm run build      # chequeo de TypeScript (front + api) y build de producción
npm run preview    # sirve el build
```

## Modo demo

Si no hay `ANTHROPIC_API_KEY`, si la función no está disponible o si la API falla, el chat sigue funcionando:

1. Normaliza la pregunta (minúsculas, sin tildes ni signos) y saca palabras vacías.
2. Agrupa sinónimos comunes ("abren", "hora" → horario; "delivery", "mandan" → envío; "tarjeta", "débito" → pago…).
3. Busca la pregunta frecuente con más palabras clave en común. Si el puntaje supera el umbral, responde con su texto; si no, dispara el flujo de "sin respuesta" (se anota la pregunta y aparece el botón de WhatsApp).

Mientras está activo, el chat muestra un cartelito discreto **"Modo demo"**.

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `ANTHROPIC_API_KEY` | Solo en el servidor (Vercel / `.env` local) | Clave de la API de Claude. Si falta, el chat queda en modo demo. |

La key **nunca** llega al navegador: solo la lee `api/chat.ts`. `.env` está en `.gitignore`.

## Deploy en Vercel

1. Subí el repo a GitHub e importalo en Vercel (detecta Vite solo: build `npm run build`, output `dist`).
2. En **Settings → Environment Variables** agregá `ANTHROPIC_API_KEY`.
3. Deploy. `vercel.json` ya tiene el rewrite para que `/editar` (y cualquier ruta que no sea `/api`) sirva `index.html`.

También podés hacerlo desde la terminal con `vercel` y `vercel --prod`.

## Seguridad

- La API key solo vive en el servidor.
- Todo el texto del usuario se renderiza con React (escapado, sin `dangerouslySetInnerHTML`); el color se valida como `#rrggbb` y los datos del hash se sanean y recortan al leerlos.
- La función valida cantidad y largo de mensajes, limita el tamaño del pedido y trata los datos del negocio como información, no como instrucciones.

## Limitaciones (a propósito, para mantenerlo simple)

- Las "Preguntas sin respuesta" se guardan en el `localStorage` del navegador donde se hizo la pregunta. Sin base de datos, el dueño solo ve las que surgieron en su propio navegador (ideal para probar; para producción haría falta un backend).
- El límite de 20 mensajes es por sesión del navegador; no es un rate limit de servidor.

---

Hecho por [Sua Studio](https://suastudio.com.ar) · #100DíasSua
