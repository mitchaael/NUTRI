import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  plugins: [react()],
  // Versión visible en Perfil → Ajustes (sale de package.json)
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // NOTA: no usar manualChunks aquí — separar react/supabase en chunks
  // creó una dependencia circular entre chunks que crasheaba la app al
  // iniciar ("Cannot access 'X' before initialization"). Bundle único.
})
