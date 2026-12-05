# Productos de supermercado (Jumbo)

Genera `data/supermercado.js` (~8.400 productos con tabla nutricional, código de barras y alérgenos desde ingredientes).

```bash
mkdir -p /tmp/jumbo
node scripts/jumbo/scrape.mjs /tmp/jumbo      # ~1 h, concurrencia baja; se puede cortar y retomar
node scripts/jumbo/convert.mjs /tmp/jumbo App.jsx data/supermercado.js
```

`convert.mjs` reutiliza las reglas de alérgenos de `App.jsx`, descarta tablas imposibles
(kcal que no cuadran con los macros, azúcar > carbohidratos) y junta formatos repetidos.
Lider no se puede usar: bloquea accesos automatizados con CAPTCHA.
