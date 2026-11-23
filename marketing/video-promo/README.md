# Video promo de Calorú (Remotion)

Promo vertical 9:16 (1080x1920, 30 fps, 39 s), hecha con código React usando [Remotion](https://remotion.dev).

- `npm run studio`: abre el editor en el navegador para ver y ajustar en vivo
- `npm run render`: genera `out/caloru-promo-9x16.mp4`

Los textos, tiempos y escenas están en `src/Promo.tsx`; el estilo, en `src/ui.tsx`.

## Capturas de la app
`public/screens/*.png` son capturas reales de la app (modo invitado, datos de prueba).
Para sacarlas de nuevo después de cambiar la UI:
1. `npm run dev` en la raíz del repo (puerto 5173)
2. `node scripts/seed.mjs` (genera `seed.json` con un día de comidas chilenas)
3. `node scripts/explore.mjs public/screens/dia.png "Ahora no" "📋Mi Día"`
   (requiere `npm i puppeteer-core` y Chrome instalado)

El video sale sin música a propósito: agrega un sonido en tendencia desde TikTok o CapCut al subirlo.

## Video "Cocina" (Pro) con voz y subtítulos
- `python scripts/voz-cocina.py`: genera la voz chilena (edge-tts, `es-CL-CatalinaNeural`) por escena → `public/cocina/voz-*.mp3` + `src/cocina-voz.json` con el tiempo de cada palabra. Requiere `pip install edge-tts`. El guion está arriba en ese script.
- `node scripts/shoot-cocina.mjs`: capturas reales de la pestaña Cocina (`public/screens/cocina-*.png`). Necesita el dev server y, **solo mientras captura**, Cocina con `isPro` forzado en App.jsx (revertir después).
- `npm run render:cocina` → `out/cocina-pro-tiktok.mp4` (31 s). Escenas y subtítulos en `src/Cocina.tsx`; si cambias el guion, las escenas se ajustan solas al largo de la voz.
