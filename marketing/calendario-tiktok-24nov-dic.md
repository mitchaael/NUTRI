# Calendario TikTok: 24 de noviembre al 8 de diciembre de 2026

**Estado al 22 de noviembre:** hay 9 publicaciones y nada programado. Lo último publicado fue el carrusel del pan (21 nov, 77 views). Los carruseles de noviembre quedaron entre 77 y 121 views, así que este lote **mezcla videos** (4) con carruseles.

**Archivos**
- Videos (9:16): `marketing/video-promo/out/`. Se regeneran con Remotion (`npm run render` o `npx remotion render src/index.ts <Id> out/<Id>.mp4`)
- Carruseles (4:5): `marketing/carrusel/<tema>/`

**Datos:** todos los números de los videos informativos y del carrusel "antojos" salen de la base de alimentos de Calorú (`App.jsx`), por porción estándar, y en pantalla se aclara que son aproximados. Ninguna pieza promete bajar de peso.

**Audio:** los videos salen sin música. Al subirlos se agrega desde la biblioteca de sonidos de TikTok, con volumen bajo. Si la cuenta es de empresa, solo se puede usar la Biblioteca de Música Comercial.

**Límite:** TikTok web deja programar hasta ~10 días antes. Las piezas 1 a 5 se programan ahora; las piezas 6 a 8, alrededor del 1 de diciembre.

---

## Tanda 1: ✅ PROGRAMADA el 22 nov (verificado en TikTok Studio)

| Pieza | Fecha | Sonido usado (biblioteca web) | Portada |
|---|---|---|---|
| 1 Promo | 24 nov 19:30 | Upbeat Funk (FASSounds) | cuadro de las tarjetas tachadas |
| 2 Ranking | 26 nov 13:00 | Quiz Show (SaraoMusic) | lista completa |
| 3 Antojos | 28 nov 12:30 | Happy Acoustic (OlexandrMusic) | slide 1 |
| 4 Sellos negros | 30 nov 19:30 | Lofi Chill (Alberto Lofi) | slide 1 |
| 5 Once | 2 dic 19:30 | Warm Acoustic Guitar Upbeat (OlexandrMusic) | total 792 kcal |

El promo se subió recomprimido (`out/caloru-promo-tiktok.mp4`, 5 MB) y las portadas están en `video-promo/out/covers/`.
**Pendiente a mano:** fijar el comentario de cada pieza **después** de que se publique (TikTok no deja fijar en una publicación programada).

### 1. Martes 24 nov, 19:30 · Video "Promo Calorú" (39 s)
`video-promo/out/caloru-promo-9x16.mp4`
**Descripción:** ¿Tu app no conoce la marraqueta? 🙃 Calorú sí: 475+ productos chilenos reales. Gratis en Android y en caloru.cl 🇨🇱 #comidachilena #nutricionchile #calorias #chile #fyp
**Sonido:** un beat que arranque cuando aparece el logo (segundo 8). Si no hay de ese tipo, algo tech o upbeat de la biblioteca comercial.
**Comentario fijado:** Wena! 👋 ¿Qué comida chilena quieres que agreguemos? 📱 Android: búscanos como "Calorú" en Google Play · 🍎 iPhone: entra a caloru.cl y agrégala a tu pantalla de inicio (app web, no está en App Store)

### 2. Jueves 26 nov, 13:00 · Video "Comida chilena de menos a más calorías" (23 s)
`video-promo/out/RankingChileno.mp4`
**Descripción:** De la humita a la chorrillana 🍟 ¿Cuál te sorprendió? Porción estándar, valores aproximados. Calcula los tuyos gratis con Calorú 🇨🇱 #comidachilena #calorias #chile #nutricionchile #chorrillana
**Sonido:** algo con suspenso que vaya subiendo y remate al final (de tipo "drumroll" o build-up).
**Comentario fijado:** ¿Qué plato chileno agrego a la parte 2? 👇

### 3. Sábado 28 nov, 12:30 · Carrusel "Mismo antojo, versión más liviana" (6 fotos 4:5)
`carrusel/antojos/antojos_01..06.png`
**Título (modo Fotos):** Mismo antojo, versión más liviana
**Descripción:** 4 cambios chilenos que no te quitan el gusto 🥟🍟 Guárdalo para el próximo carrete. Valores aproximados por porción. #comidachilena #calorias #tipsdenutricion #chile #caloru
**Sonido:** acústico o lo-fi alegre, instrumental.
**Comentario fijado:** ¿Cuál es el antojo que no cambiarías por nada? 👀

### 4. Lunes 30 nov, 19:30 · Carrusel "Qué significan los sellos negros" (C6, 7 fotos, ya renderizado)
`carrusel/sellos-negros/`
**Título:** ¿Qué significan los sellos negros?
**Descripción:** Los ves todos los días en el súper, pero ¿sabes qué dicen exactamente? 🖤 Chile fue el primer país en usarlos. Fuente en el carrusel. #sellosnegros #leydeetiquetado #nutricionchile #chile #caloru
**Sonido:** lo-fi suave.
**Comentario fijado:** ¿Has dejado de comprar algo por los sellos? 👇

### 5. Miércoles 2 dic, 19:30 · Video "¿Cuánto suma tu once?" (20 s)
`video-promo/out/CuantoSumaTuOnce.mp4`
**Descripción:** Marraqueta, palta, quesillo y tecito… ¿y si cae un kuchen? ☕ La once es una comida, no un picoteo. Anótala gratis en Calorú 🇨🇱 #once #comidachilena #calorias #chile #nutricionchile
**Sonido:** acústico cálido, "tarde en la casa".
**Comentario fijado:** ¿Tu once es con palta, con quesillo o directo al kuchen? 🥑🧀🍰

---

## Tanda 2 (programar alrededor del 1 de diciembre)

### 6. Viernes 4 dic, 19:30 · Video "Mismo pan, más del doble de proteína" (15 s)
`video-promo/out/DesayunoProteina.mp4`
**Descripción:** Hallulla con palta: 7,5 g de proteína. Hallulla con huevo: 19 g 🍳 No cambies todo el desayuno, súmale una cosa. #desayuno #proteina #comidachilena #nutricionchile #caloru

### 7. Domingo 6 dic, 12:30 · Carrusel "El bajón de las 4" (C1, ya renderizado)
`carrusel/bajon-tarde/`, con la descripción y la fuente de `carrusel/lote-01-salud.md`

### 8. Martes 8 dic, 19:30 · Carrusel "Sopaipilla" (ya renderizado)
`carrusel/sopaipilla/`, con la descripción del `carrusel/README.md`

**Reserva:** C8 desayuno con proteína (no ponerlo cerca de la pieza 6), C2 ultraprocesados y ánimo, C4 intestino y ánimo. Los dos últimos son de salud mental: nunca seguidos, y siempre con la derivación a ayuda profesional.

---

## Medir
A las 48 horas, anotar en `plan-contenido-tiktok-nov.md` las views, los guardados y la retención de cada pieza. Lo clave de este lote es comparar **video vs. carrusel**.
