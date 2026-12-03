# DEVLOG · Día 02 — Landing con chat IA de preguntas frecuentes

## El problema

Las pymes reciben todos los días las mismas preguntas por WhatsApp e Instagram: "¿a qué hora abren?", "¿hacen envíos?", "¿aceptan tarjeta?". Responderlas una por una consume horas, y fuera de horario el cliente se queda sin respuesta (y muchas veces se va).

## La solución

Una landing de una sola página con un chat que contesta esas preguntas usando **solo** la información que carga el dueño. Si el chat no sabe algo, no inventa: lo dice, ofrece pasar con una persona por WhatsApp (con la pregunta ya escrita) y la anota en "Preguntas sin respuesta" para que el dueño la conteste una vez y quede incorporada.

## Rubro de ejemplo

**Vivero Los Aromos** (inventado): plantas de interior y exterior, macetas, envíos de lunes a sábado, abre de lunes a sábado de 8 a 19 h y domingos de 9 a 13 h, pagos con efectivo, débito, crédito y transferencia. Un vivero es un buen caso: muchas consultas repetidas y otras que requieren a una persona ("¿qué planta me conviene para un balcón con sol?").

## Decisiones técnicas

- **Sin base de datos.** La configuración vive en `localStorage` y se comparte en el hash de la URL comprimida con `lz-string` (~1,5 KB para 10 preguntas). El hash no viaja al servidor, así que el link no deja datos en logs.
- **Router casero.** Solo hay dos rutas (`/` y `/editar`): un `pushState` + `popstate` alcanza y evita una dependencia.
- **Modelo más chico y barato.** `claude-haiku-5-5`, `max_tokens: 300`, esfuerzo `low` y razonamiento extendido desactivado: las respuestas son de 1 a 3 oraciones y así los tokens van directo a la respuesta.
- **Marca de "sin respuesta".** El system prompt le pide a Claude que empiece con `[SIN_RESPUESTA]` cuando el dato no está. La función saca la marca y devuelve `{ respuesta, sinRespuesta: true }`. Es más simple y barato que pedir JSON estructurado para una respuesta tan corta.
- **Modo demo como red de seguridad.** El front intenta `/api/chat`; si no existe (dev local), no hay key o la API falla, responde con un buscador por palabras clave: normaliza tildes y mayúsculas, saca palabras vacías, agrupa sinónimos y hace un "stemming" casero (plurales + prefijo de 6 letras). Las coincidencias que aparecen solo en la respuesta pesan menos, para que "estacionamiento" no matchee con "flores de estación".
- **Seguridad.** La key solo existe en la función. Todo se renderiza escapado por React, el color se valida con regex, los datos del hash se sanean y la función valida cantidad/largo de mensajes y tamaño del pedido. Los datos del negocio van dentro de `<datos_del_negocio>` y el prompt aclara que son información, no instrucciones.
- **Sin logos de terceros.** Los íconos son SVG genéricos (globo de chat, teléfono).

## Aprendizajes del día

- Un "no sé" bien diseñado vale más que una respuesta inventada: la marca `[SIN_RESPUESTA]` convierte cada hueco en una pregunta frecuente nueva.
- El modo demo no es un parche: permite mostrar el producto sin key, sin costo y sin backend, y sigue funcionando si la API se cae.
- Con un buscador por palabras clave hay que cuidar los falsos positivos: el stemming agresivo junta palabras que no tienen nada que ver.
- Guardar todo en el navegador es genial para un MVP, pero las "preguntas sin respuesta" de los clientes no le llegan al dueño. El próximo paso natural es una base chica (o un webhook a WhatsApp/email) para centralizarlas.
