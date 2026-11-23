# Auditoría de interfaz — Calorú v1.1.0

**Fecha:** 22 de noviembre de 2026
**Alcance:** onboarding, inicio, registro y búsqueda, Mi Día (macros y ánimo), racha, hidratación, Nutri IA, Stats, Perfil (Mi perfil / Metas / Ajustes), pantalla Pro, panel de nutricionista y modo oscuro.
**Cómo se verificó:** dev server y build de producción (`vite preview`) en el navegador, a 390×844 (celular) y a 1200×800 (computador), en modo claro y oscuro. Además se sacaron capturas reales de la app con Chrome sin ventana, para la imagen de TikTok, y en ellas aparecieron dos bugs más (el gráfico de Mi Día y el texto del Salud Score).
**Fuera de alcance:** no se tocó la lógica de pagos ni de suscripciones: ni `handleSubscribe` ni los planes, y tampoco las Edge Functions ni las migraciones.

---

## Bugs encontrados y arreglados

### Funcionales (afectaban datos o flujo)
| # | Sección | Problema | Arreglo |
|---|---|---|---|
| 1 | Historial | **"Copiar a hoy" reemplazaba el registro de hoy**: se borraba lo que ya habías anotado. | Ahora suma los alimentos a lo de hoy y el aviso dice cuántos copió. |
| 2 | Agregar | La comida seleccionada era siempre **Desayuno**, aunque abrieras la app a la hora de almuerzo o de once. | Al abrir, se elige la comida según la hora (`mealPorHora`). |
| 3 | Perfil → Metas | Había **dos registros de peso separados**: "Registrar" no actualizaba el gráfico "Evolución de peso" ni tu perfil. | Un solo registro alimenta los tres. Además valida el rango (20–400 kg), acepta coma decimal y Enter. |
| 4 | Inicio | Para usuarios sin cuenta, el "insight del día" **llamaba a la IA en cada cambio y recibía 401**: mostraba "Preparando…" y se perdían llamadas. | Solo se pide con sesión iniciada. |
| 5 | Panel nutricionista | Sin sesión aparecía "Inicia sesión para acceder", pero **no había ningún botón para hacerlo** (callejón sin salida). | Se agregaron los botones "Iniciar sesión" y "Crear cuenta". |
| 6 | Onboarding | Se podía seguir con peso, altura o edad vacíos o absurdos (por ejemplo 0 kg), y el plan calculado salía mal. | Se valida el rango (30–300 kg, 100–250 cm, 13–100 años) con un mensaje claro. |
| 7 | Navegación | Al cambiar de pestaña **no volvía arriba**: el scroll estaba en `mainRef`, pero la que hace scroll es la ventana. Perfil se abría a media página. | Se hace scroll de la ventana al cambiar de pestaña, y al tocar otra vez la pestaña actual vuelve arriba. |
| 8 | Onboarding | Al pasar de paso se mantenía el scroll del paso anterior. | Cada paso parte arriba. |
| 9 | Agregar | Se pintaban **más de 475 filas de una vez**, lo que hace lenta la pestaña en celulares de gama baja. | Se muestran 40 y hay un botón "Ver más". Además la búsqueda ordena por relevancia: primero lo que empieza con lo que escribiste. |

| 10b | Campos numéricos (gramos, cantidad, metas, minutos de ejercicio, alimento propio, porción de foto IA) | **No se podía dejar el campo vacío para escribir desde cero**: al borrar se reponía un 1 o un 0 al tiro. En Mi Día, borrar la **Cantidad eliminaba el alimento**. | Nuevo componente `NumInput`: deja el campo vacío mientras escribes, solo guarda números válidos, al salir del campo vuelve al último valor si quedó vacío, acepta coma decimal y Enter, y abre el teclado numérico. |
| 10c | Panel nutricionista → plan | Los campos de macros **perdían el foco con cada dígito** (el componente se re-creaba en cada render) y no se podían dejar sin meta. | Se llaman como función y el campo vacío queda "sin meta". |
| 10d | Fichas flotantes (detalle de alimento, ejercicio, alimento propio, avatar, etc.) | Tenían la barrita de arrastre pero **no se podían deslizar hacia abajo para cerrar**; en iPhone el gesto no hacía nada (reportado en video). | Gesto global deslizar-para-cerrar en las 20 fichas (`data-sheet` + `useSheetSwipe`): sigue al dedo, cierra si se arrastra >30% o rápido, vuelve si no; no interfiere con el scroll interno ni con inputs. |
| 10e | Banner rotativo del Inicio | Tenía puntitos de carrusel pero **no se podía deslizar** y los puntos medían 5px (imposibles de tocar). | Deslizar izquierda/derecha cambia de banner; los puntos son botones de ~22×26px con aria-label. |
| 10f | Altura de las fichas en iPhone | Las fichas usaban `maxHeight:90vh`; en Safari/Instagram `vh` es más alto que la pantalla visible, así que el borde superior de una ficha larga podía quedar escondido arriba. | Las 17 alturas en `vh` usan `--vh` (= `1dvh` donde existe, `1vh` si no). |
| 10g | Fondo detrás de las fichas | Al arrastrar sobre una ficha se movía la página de atrás. | `body:has([data-sheet]){overflow:hidden}` + `overscroll-behavior:contain`; la posición se mantiene al cerrar. |
| 10h | Stats → ¿Qué como? (sin cuenta) | El invitado veía "No se pudo generar sugerencia. Intenta de nuevo." (la IA responde 401 sin sesión): reintentar nunca funcionaba. | Si no hay sesión, invita a crear cuenta gratis, igual que el escáner de fotos. |

### Visuales / móvil
| # | Sección | Problema | Arreglo |
|---|---|---|---|
| 10 | Toda la app | Las **grillas se desbordaban a la derecha** con nombres largos. En el primer registro, la segunda columna quedaba cortada. | Las 37 grillas ahora usan `minmax(0,1fr)`. En el primer registro los nombres ocupan hasta 2 líneas. |
| 11 | Toasts | Los mensajes largos (por ejemplo el del salvavidas) **se salían de la pantalla** (`nowrap`) y quedaban detrás de los modales (z-index 40). | El ancho máximo es la pantalla menos márgenes, el texto hace salto de línea, quedan por encima de los modales y se anuncian a lectores de pantalla. |
| 12 | Inicio | El **robot flotante tapaba** el "+" de Snack y otras filas al final de la página. | Se agregó más espacio inferior en Inicio. |
| 13 | Mi Día | En el gráfico de dona, **"Total" se montaba sobre el número** cuando pasaba de 999 kcal. | Se reubicaron los textos. |
| 14 | Mi Día | Los botones "Compartir" y los estados de ánimo ("Estresado/a", "Cansado/a") **se cortaban** y se veían a 8 px. | Grilla de 3×2, con el emoji arriba y el texto a 11 px. |
| 15 | Bottom sheets | 10 hojas inferiores con padding fijo de 40 px, sin zona segura, y estiradas a todo el ancho en el computador. | Respetan `safe-area-inset-bottom` y tienen ancho máximo de 480 px, centradas. |
| 16 | Web en computador | La app se **estiraba a 1200 px** (navegación, tarjetas y robot). | Columna centrada de 560 px; la navegación y el robot se alinean con ella. |
| 17 | Nutri IA | La barra de texto tenía 28 px fijos abajo (sin zona segura), y las sugerencias rápidas aparecían también en la pestaña "Memoria". | Corregido. Las burbujas cortan palabras largas. |
| 18 | Ventana de logro | Usaba `nowrap` y no respetaba la zona segura superior. | Corregido. |
| 19 | Navegación inferior | El padding era 18 px + zona segura (≈52 px en iPhone). | Ahora es `max(18px, zona segura)`. |
| 20 | Onboarding (bienvenida) | `100vh` más un espaciador de 44 px empujaban "Inicia sesión" fuera de la pantalla. | La altura se ajustó a la pantalla. |

### Modo oscuro
- El botón **"Iniciar" del ayuno era invisible**: negro sobre negro. Ahora es rojo.
- La tarjeta del plan del nutricionista tenía **texto azul marino sobre fondo casi negro**: ahora es un azul claro legible.
- Los fondos `#F2F2F7` fijos (historial, "Vs ayer", modo vegano, resumen semanal, chips de "sin calorías") ahora usan el color del tema.
- El interruptor "Modo fin de semana", cuando está apagado, se veía rojo como si fuera un error. Ahora se ve gris.

### Textos y consistencia
- **Precio:** el banner Pro decía "desde $3.500", pero el precio real es **$3.900**. Se corrigió.
- **Prueba de 7 días:** el onboarding prometía "7 días gratis en el plan anual" también en la web, donde Mercado Pago no lo ofrece. Ahora en la web dice "Gratis para siempre · Pro desde $3.900/mes, 1 foto y 1 consulta con IA gratis cada día", y el mensaje de la prueba solo aparece en la app de Play.
- **Pantalla Pro:** ahora explica qué incluye el plan gratis, muestra "≈ $2.075 al mes" en el plan anual (en la web) y da feedback mientras abre el pago ("Abriendo el pago seguro…"). No cambió nada de la lógica de cobro.
- **Funciones con IA:** en el onboarding las marcaban solo como PRO. Ahora dicen "1 gratis al día", y el robot flotante muestra "IA" en vez de "PRO".
- **Cantidad de productos:** se usaba "300+" y "400+"; ahora es "475+" en todas partes.
- **Saludo:** sin nombre aparecía "Buenas tardes, 👋". Ahora dice "Buenas tardes 👋". Faltaba el "¡" en "¡Buenos días…!".
- **Tip de inicio:** decía "¡Empieza registrando tu desayuno!" a cualquier hora. Ahora cambia según la hora (almuerzo, once o cena).
- **Salud Score:** con comidas anotadas y puntaje bajo, decía "Empieza a registrar". Ahora dice "Vas sumando ⚡".
- **Proyección del onboarding:** mostraba "70 kg → 70.0 kg". Ahora el formato es el mismo a ambos lados.
- **Aviso "No vegano":** aparecía en rojo en todos los productos, incluso a quienes no son veganos. Ahora solo aparece con el modo vegano activo.
- **Formato de números:** "0.2k kcal" en el total semanal pasó a "230 kcal", con separador de miles chileno.
- **Ajustes:** el botón "Reiniciar configuración" pasó a llamarse "Borrar los datos de este celular", que es lo que realmente hace.
- **Perfil sin nombre:** el título quedaba en blanco. Ahora muestra "Tu nombre" y el botón dice "Agregar nombre".
- **Panel de nutricionista sin nombre:** el avatar quedaba vacío. Ahora tiene uno por defecto.

### Accesibilidad
- Se agregaron `aria-label` a los botones que solo tienen ícono: navegación, robot, tema, editar alimento, ±porción, ±meta de agua, cada vaso, avatar y foto, borrar búsqueda y enviar en el chat.
- Los interruptores (vegano, sin calorías, notificaciones, fin de semana) tienen `role="switch"` y `aria-checked`.
- Las filas de alimentos se pueden usar con teclado (Enter o Espacio).
- Se agregó un contorno visible para el foco de teclado (`:focus-visible`) y se respeta `prefers-reduced-motion`.
- Se subió el contraste de los textos grises más claros (`#C7C7CC` sobre blanco) en la navegación, los macros y el Salud Score.
- Los campos numéricos usan `inputMode` (teclado numérico en el celular) y el buscador usa `type="search"`.
- El efecto al tocar pasó de `scale(.91)` a `scale(.96)`: las tarjetas anchas ya no se encogen tanto.

---

## Release preparado (sin commit ni deploy)
- `package.json`: versión **1.0.0 → 1.1.0**.
- `vite.config.js`: expone `__APP_VERSION__`. Ahora se ve **"Calorú v1.1.0"** al final de Perfil → Ajustes.
- `public/sw.js`: la caché pasó de `caloru-v4` a **`caloru-v5`**.
- `npm run build` termina bien. `vite preview` renderiza sin errores en consola, tanto el onboarding completo como Inicio y Ajustes (se revisó por el riesgo de TDZ).
- Archivos modificados: `App.jsx`, `package.json`, `vite.config.js` y `public/sw.js`. Los cambios del webhook de Mercado Pago, `supabase/` y `.claude/launch.json` no son de esta tarea y no se tocaron.
- El AAB de Play no necesita cambios: es una TWA que solo carga caloru.cl, así que basta con desplegar en Vercel.

## Imagen para TikTok
- `marketing/tiktok-app-v1.1-marraqueta.png`: 1080×1920, con capturas reales de la v1.1 (Inicio, Mi Día y la búsqueda "marraqueta").
- Las capturas sueltas, en alta resolución (1170×2532), quedaron en `marketing/capturas-app-v1.1/`.

---

## Pendiente (no se hizo en esta pasada)
1. **Bundle único de 1,08 MB** (272 KB comprimido). Se podrían cargar aparte con `import()` dinámico los modales pesados (panel profesional, planes, Modo Feria), pero hay que hacerlo con cuidado por el problema de TDZ y chunks que ya está documentado en `vite.config.js`.
2. **`user-scalable=no` en el viewport** impide hacer zoom con los dedos. Es una barrera de accesibilidad, pero quitarlo cambia la sensación de app nativa; queda a tu criterio.
3. **`theme-color` verde (`#1A2C22`)** en `index.html` y en `manifest.json` es el color de marca antiguo. En la PWA tiñe la barra de estado de verde sobre el header blanco. Habría que decidir el color nuevo y, si cambia, actualizarlo también en el proyecto TWA.
4. **Borrar un alimento no se puede deshacer:** el "−" con cantidad 1 lo elimina al tiro. Convendría un toast con "Deshacer".
5. **Panel de nutricionista con sesión y suscripción:** solo se pudo revisar el código y la pantalla de acceso. Para probar la gestión de pacientes de punta a punta hace falta una cuenta profesional.
6. **Hay muchos `window.confirm` y `prompt` nativos** (reiniciar día, cerrar sesión, eliminar cuenta). Funcionan, pero desentonan con el diseño, y en algunas TWA los `prompt` se bloquean.
7. **Flujos con IA (foto, texto, Nutri IA) y pagos:** no se probaron llamando a los servicios reales, porque requieren cuenta y gastan cupo o dinero.
8. La bandera 🇨🇱 se ve como "CL" en Windows. En Android e iOS se ve bien, así que no requiere cambios.

## Nueva función: 🍳 Cocina (pestaña propia, Pro)

Las recetas IA y la lista de compras IA existían, pero estaban escondidas en Stats → Herramientas Pro y la lista solo miraba lo comido *hoy*. Ahora tienen su propia pestaña, **Cocina**, entre Mi Día y Stats (id interno 5, para no mover los índices existentes).

| Parte | Qué hace |
|---|---|
| **Tus gustos** | Muestra lo que más come la persona (últimos 14 días, por días y cantidad). Chips editables de *Me gusta* / *Evitar*, sembrados con la memoria de Nutri IA, lo más comido y favoritos. |
| **Recetas para ti** | 3 recetas IA según gustos, lo que come, lo que evita, alergias, vegano, objetivo y kcal que quedan hoy. Filtros por comida y estilo (rápida, proteína, económica, para la semana, liviana) + "¿Qué tienes en el refri?". Cada receta: 🛒 a la lista, ✓ registrar en el día, ☆ guardar. |
| **Lista de compras** | Persistente en el celular. ✨ *Armar mi semana* (IA, con lo que come + gustos + recetas guardadas, presupuesto y tip), 🔁 *Lo que más como* (sin IA), agregar a mano, marcar comprado, quitar comprados, compartir. No duplica ("Pechuga de pollo" = "Pechuga de pollo (400 g)"). |
| **Más para planificar** | Plan semanal y Recetas de temporada (Pro) y Modo Feria (sigue gratis). |

**Pro / no Pro** (sin tocar la lógica de pagos):
- Todo Cocina es Pro. Quien no es Pro ve un banner grande **"✨ Novedad Pro"** arriba en Cocina **y en el Inicio**, personalizado con lo que más come ("Ya sabemos que te gusta marraqueta, palta…"), y cada acción abre el paywall.
- La pestaña muestra la etiqueta **NUEVO** para quien no es Pro.
- Para Pro, el Inicio muestra una tarjeta "Tu cocina" con lo pendiente por comprar.
- En Herramientas Pro, "Recetas IA" y "Lista Compras" ahora llevan a Cocina. En el paywall, Cocina queda primera en la lista de beneficios.
- Eventos: `cocina_paywall` (desde inicio/cocina), `cocina_recetas`, `cocina_lista_ia`.

**Probado**: vista gratis (banner en Inicio y Cocina, candados → paywall, Feria abre), vista Pro forzada temporalmente en dev (lista, dedup, recetas → lista/registrar/guardar, error amable sin sesión), claro/oscuro, 390px, build de producción en `vite preview` sin errores. **No probado**: la respuesta real de la IA con una cuenta Pro (requiere sesión Pro).
