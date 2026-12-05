// Convierte products.jsonl (Jumbo) → data/supermercado.js para Calorú
import fs from 'node:fs';
const [, , DIR, APP, OUT] = process.argv;
const src = fs.readFileSync(APP, 'utf8');
// Reutiliza EXACTAMENTE las reglas de alérgenos de la app
const a = src.indexOf('const _normTxt'), b = src.indexOf('const getFoodAllergens', a);
const block = src.slice(a, b).replace(/^const /gm, 'var ');
const ctx = {}; new Function('ctx', block + '; ctx.det=detectAllergensFromIngredients; ctx.byName=inferAllergensByName; ctx.norm=_normTxt;')(ctx);

// "3,10" → 3.1 · "1.234,5" → 1234.5 · "3.1" → 3.1 (punto decimal, sin coma)
const num = s => { let t = String(s ?? '').trim(); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); const v = parseFloat(t); return Number.isFinite(v) ? v : null; };
const per100 = (sp, re) => { const k = Object.keys(sp).find(k => re.test(k)); if (!k) return null; return num(String(sp[k]).split('/')[0]); };

const CAT = [
  [/pescados|camarones|mariscos|gourmet-del-mar/, 'Pescados'], [/cerdo|pavo|pollo|vacuno|churrascos|hamburguesas/, 'Carnes'],
  [/chocolates|dulces|galletas|snacks|pastas-para-coctel|frutos-secos/, 'Snacks'],
  [/aderezos-y-salsas/, 'Salsas'], [/aceites-sal|azucar|mermeladas/, 'Condimentos'],
  [/arroz-quinoa|fideos/, 'Granos'], [/cereales-avenas/, 'Cereales'], [/legumbres/, 'Legumbres'],
  [/cafe|te-infusiones|aguas|energeticas|gaseosas|isotonicas|cervezas|infusiones-frias|jugos|sin-alcohol|bebidas-vegetales/, 'Bebidas'],
  [/sopas|comidas-preparadas/, 'Preparados'], [/comidas-congeladas|nuggets/, 'Congelados'],
  [/frutas/, 'Frutas'], [/verduras/, 'Verduras'], [/huevos/, 'Huevos'],
  [/leches|yoghurt|manjar|mantequillas|quesos/, 'Lácteos'], [/fiambres|embutidos/, 'Cecinas'],
  [/helados|postres|pasteleria|harinas-postres/, 'Postres'], [/masas-y-tortillas|panaderia/, 'Panes'],
  [/suplementos/, 'Suplementos'],
];
const byNameCat = n => /\batun|jurel|sardina|salmon|caballa|surimi|\bmacha|chorito|almeja|camaron/.test(n) ? 'Pescados'
  : /\bdurazno|pina\b|fruta|cocktail|coctel de frutas|pera\b|mango/.test(n) ? 'Frutas'
  : /poroto|garbanzo|lenteja|hummus/.test(n) ? 'Legumbres'
  : /choclo|arveja|champin|palmito|tomate|pimiento|aceituna|esparrago|alcachofa|pepinillo|betarraga/.test(n) ? 'Verduras'
  : /\baceite/.test(n) ? 'Aceites' : /harina/.test(n) ? 'Cereales' : null;
function mapCat(path, n) {
  if (/nuggets-apanados/.test(path)) return /vienesa|salchicha|chorizo|longaniza|jamon|salame|prieta|arrollado|mortadela/.test(n) ? 'Cecinas' : 'Congelados';
  if (/conservas|mundo-bio-natura|harinas-postres/.test(path)) { const c = byNameCat(n); if (c) return c; }
  if (/aceites-sal/.test(path) && /\baceite/.test(n)) return 'Aceites';
  if (/fideos/.test(path) && /salsa|pesto/.test(n)) return 'Salsas';
  if (/harinas-postres/.test(path) && !/postre|jalea|flan|leche asada|gelatina|torta|budin|mousse|sémola|chocolate/.test(n)) return 'Cereales';
  for (const [re, c] of CAT) if (re.test(path)) return c;
  return byNameCat(n) || 'Snacks';
}
const EMOJI = [
  // Platos compuestos primero (si no, "pizza jamón queso" → 🧀)
  [/pizza/, '🍕'], [/empanada/, '🥟'], [/lasana|lasagna|ravioli|panzotti|canelon|noqui|fideo|spaghetti|espagueti|tallarin|fusilli|penne|rigatoni|tagliatelle|fettuccine|corbata|espiral|cabello de angel|mostachol|macarron|\bpasta\b/, '🍝'],
  [/sushi/, '🍣'], [/ramen|sopa|crema de |caldo|cazuela/, '🍲'], [/nugget|apanad/, '🍗'], [/hamburguesa/, '🍔'], [/completo|hot dog/, '🌭'],
  [/helado/, '🍦'], [/chocolate|bombon|cacao/, '🍫'], [/galleta|wafer|oblea/, '🍪'], [/papas fritas|ramitas|chips|nachos|doritos|snack|cabritas|palomitas/, '🍿'],
  [/atun|jurel|sardina|salmon|pescado|merluza|reineta|caballa|trucha|congrio|corvina|surimi|tilapia|bacalao|lenguado|ulte/, '🐟'], [/camaron|langost|jaiba|centolla/, '🦐'], [/macha|chorito|almeja|marisco|ostion|ostra|cholga|pulpo|calamar|\bloco/, '🦪'],
  [/yogh?urt|kefir/, '🥛'], [/\bleche|bebida de|bebida vegetal/, '🥛'], [/queso/, '🧀'], [/mantequilla|margarina/, '🧈'], [/manjar|dulce de leche/, '🍮'],
  [/huevo/, '🥚'], [/pollo|pavo/, '🍗'], [/vacuno|carne|lomo|posta|asado|molida|churrasco|filete|plateada|malaya|entrana/, '🥩'], [/cerdo|costilla|chuleta|pernil/, '🍖'],
  [/jamon|salame|vienesa|salchicha|chorizo|longaniza|mortadela|pate\b|tocino|cecina|pepperoni/, '🌭'],
  [/\bpan\b|marraqueta|hallulla|molde|baguette|tortilla|pita|bagel|croissant/, '🍞'], [/arroz/, '🍚'],
  [/avena|cereal|granola|muesli|corn flakes/, '🥣'], [/barra|barrita/, '🍫'], [/poroto|garbanzo|lenteja|hummus/, '🫘'], [/\bmani\b|almendra|\bnuez|nueces|pistacho|castana|semilla|frutos secos|avellana/, '🥜'],
  [/cerveza/, '🍺'], [/jugo|nectar|limonada/, '🧃'], [/energetica|isotonica/, '⚡'], [/\bcafe\b|capuccino|espresso/, '☕'], [/\bte\b|infusion|\bmate\b|tisana/, '🍵'],
  [/bebida|gaseosa|\bcola\b|soda|agua tonica/, '🥤'], [/\bagua\b/, '💧'],
  [/aceite/, '🫒'], [/mayonesa|ketchup|ketchup|mostaza|salsa|aderezo|pebre/, '🥫'], [/mermelada|\bmiel\b/, '🍯'], [/azucar|endulzante|stevia|sucralosa/, '🧂'], [/\bsal\b|condimento|oregano|pimienta|comino|merken|especia/, '🧂'],
  [/frutilla/, '🍓'], [/durazno/, '🍑'], [/\bpina\b/, '🍍'], [/platano|banana/, '🍌'], [/manzana/, '🍎'], [/arandano|berries|frambuesa|\bmora\b|maqui/, '🫐'], [/mango/, '🥭'], [/naranja|mandarina/, '🍊'], [/\buvas?\b|pasas/, '🍇'], [/palta/, '🥑'], [/limon/, '🍋'], [/cereza|guinda/, '🍒'], [/coco\b/, '🥥'],
  [/choclo/, '🌽'], [/tomate/, '🍅'], [/brocoli|espinaca|acelga|lechuga|verdura|arveja|poroto verde|zapallo|pimenton|palmito|alcachofa|esparrago|champinon/, '🥦'], [/\bpapas?\b/, '🥔'],
  [/torta|kuchen|queque|\bpie\b|pastel|brownie|muffin|cupcake|donut|berlin|alfajor|calzon roto/, '🍰'], [/caramelo|gomita|chicle|dulce|calugas?|masticable|chupete/, '🍬'], [/postre|jalea|flan|gelatina|mousse/, '🍮'],
  [/proteina|whey|creatina|colageno|suplemento|vitamina/, '💪'],
];
const CAT_EMOJI = { Frutas: '🍎', Verduras: '🥦', Carnes: '🥩', Pescados: '🐟', Lácteos: '🥛', Panes: '🍞', Snacks: '🍪', Bebidas: '🥤', Cereales: '🥣', Granos: '🍚', Legumbres: '🫘', Condimentos: '🧂', Salsas: '🥫', Postres: '🍰', Preparados: '🍲', Congelados: '🧊', Huevos: '🥚', Cecinas: '🌭', Aceites: '🫒', Suplementos: '💪' };
const emojiFor = (n, cat) => (EMOJI.find(([re]) => re.test(n)) || [, CAT_EMOJI[cat] || '📦'])[1];

const NON_VEGAN = /\b(leche|lacteo|lacteos|suero|caseina|caseinato|lactosa|mantequilla|queso|crema de leche|nata|yogh?urt|huevos?|clara|yema|albumina|carne|pollo|pavo|cerdo|vacuno|bovino|cordero|tocino|jamon|pescado|atun|jurel|salmon|sardinas?|anchoas?|camarones?|mariscos|gelatina|colageno|miel|manteca de cerdo|grasa animal|grasa bovina|origen animal|carmin|cochinilla|lanolina|whey|manjar|almejas?|machas?|cholgas?|choritos?|ostion(es)?|ostras?|pulpo|calamar(es)?|locos?|jaibas?|centolla|langostas?|langostinos?|merluza|reineta|congrio|corvina|trucha|caballa|surimi|mejillon(es)?)\b/;

const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h; };
const r1 = v => Math.round(v * 10) / 10;

// Un slug puede estar 2 veces (re-descarga con breadcrumb): gana la última línea válida
const bySlug = new Map();
for (const l of fs.readFileSync(`${DIR}/products.jsonl`, 'utf8').split('\n')) {
  if (!l) continue; try { const o = JSON.parse(l); if (!o.err || !bySlug.has(o.slug)) bySlug.set(o.slug, o); } catch {}
}
const rows = [...bySlug.values()];
const stats = { total: rows.length, sinTabla: 0, invalidos: 0, duplicados: 0, ok: 0 }; const motivos = {};
const out = [], seenKey = new Map(), usedIds = new Set(), seenGtin = new Set();
for (const p of rows) {
  const sp = p.specs || {};
  const kcal = per100(sp, /^Energ[ií]a \(kCal\)/i), prot = per100(sp, /^Prote[ií]nas/i), fat = per100(sp, /^Grasas Totales/i),
    carb = per100(sp, /^Hidratos de Carbono/i), sug = per100(sp, /^Az[uú]cares/i), sod = per100(sp, /^Sodio/i), fib = per100(sp, /^Fibra/i);
  if (kcal == null || prot == null || fat == null || carb == null || !p.name) { stats.sinTabla++; continue; }
  const n = ctx.norm(p.name);
  const alcohol = /cerveza|vino|pisco|ron\b|vodka|whisky|gin\b|licor|espumante|sidra|coctel|cocktail|sour|michelada/.test(n);
  const est = 4 * prot + 4 * carb + 9 * fat;
  const bad = (m) => { stats.invalidos++; motivos[m] = (motivos[m] || 0) + 1; };
  if (kcal > 900 || prot + fat + carb > 101) { bad('fuera de rango'); continue; }
  if (!alcohol && Math.abs(est - kcal) > Math.max(25, kcal * 0.25) && !(fib && Math.abs(est + 2 * fib - kcal) <= Math.max(25, kcal * 0.25))) {
    // tolerancia extra para productos con polioles/fibra (barras proteicas, sin azúcar)
    if (!/sin azucar|zero|protein|light|diet|stevia/.test(n) || est < kcal * 0.5 || est > kcal * 1.6) { bad('kcal no cuadra con macros'); continue; }
  }
  if (sug != null && sug > carb + 0.5) { bad('azucar > carbohidratos'); continue; }
  // Porción: "1 vaso (200 ml)" → 200
  const pm = String(sp.portion || '').match(/\(\s*([\d.,]+)\s*(g|gr|grs|ml|cc|cm3)\s*\)/i);
  let por = pm ? num(pm[1]) : null;
  if (!por || por <= 0 || por > 1000) por = 100;
  if (por < 1) por = 1; // especias: "0,05 g" no sirve para registrar
  const f = por / 100;
  // Categoría desde el breadcrumb, sin el 1er nivel ("lacteos-huevos-y-congelados" contiene "huevos")
  const path = p.crumb ? (p.crumb.split('/').slice(1).join('/') || p.crumb) : (p.cat || '').split('/').slice(1).join('/');
  let cat = mapCat(path, n);
  // El breadcrumb de Jumbo a veces está mal (Coca-Cola Light en "endulzantes")
  if (/^(pack \d+ un\. )?(bebida|jugo|nectar|agua|cerveza|energetica|isotonica|te |cafe )/.test(n) && !/bebida (de|vegetal)/.test(n)) cat = 'Bebidas';
  // Deduplicar variantes por tamaño (1 L vs 200 ml con la misma tabla)
  const base = n.replace(/\b\d+([.,]\d+)?\s*(g|gr|grs|kg|ml|cc|l|lt|lts|litros?|un|unid|unidades|u)\b/g, '').replace(/\bx\s*\d+\b|\b\d+\s*x\b|pack|\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
  const key = base + '|' + Math.round(kcal) + '|' + Math.round(prot);
  if (seenKey.has(key) || (p.gtin && seenGtin.has(p.gtin))) { stats.duplicados++; continue; }
  seenKey.set(key, 1); if (p.gtin) seenGtin.add(p.gtin);
  // Alérgenos desde ingredientes (+ nombre), trazas aparte
  // "$1ab" = referencia interna de Next a un texto largo que no capturamos → tratar como sin ingredientes
  const ingrRaw = String(sp.ingredients || '').trim();
  const ingr = /^\$\w+$/.test(ingrRaw) || ingrRaw.length < 3 ? '' : ingrRaw;
  const [contiene, trazas = ''] = ingr.split(/puede contener|contiene trazas|trazas de|elaborado en (una )?(linea|planta)|fabricado en/i);
  let al = ingr ? ctx.det(contiene) : [];
  const alName = ctx.byName({ nombre: p.name, cat });
  if (!ingr) al = alName; else for (const x of alName) if (['pescado', 'mariscos', 'moluscos'].includes(x) && !al.includes(x)) al.push(x);
  if (cat === 'Huevos' && !al.includes('huevo')) al.push('huevo');
  // "Sin lactosa"/"deslactosada": apto para intolerantes → no marcar lactosa
  if (/sin lactosa|deslactosad|cero lactosa|0% lactosa|lactose free/.test(n)) al = al.filter(x => x !== 'lactosa');
  const tr = trazas ? ctx.det(trazas).filter(x => !al.includes(x)) : [];
  // Vegano solo si hay ingredientes para decidirlo
  const ingNorm = ctx.norm(contiene).replace(/\b(leche|bebida|crema) de (coco|almendras?|soya|soja|avena|arroz|cacao)\b|manteca de cacao|sin lactosa|libre de \w+|vitamina d3 \(origen vegetal\)/g, ' ');
  const veggieName = /vegan|veggie|vegetal|sucedaneo|plant based|beyond meat|notco|vegusta|vegmonkey/.test(n);
  const animalCat = !veggieName && (['Carnes', 'Pescados', 'Cecinas', 'Huevos'].includes(cat) || (cat === 'Lácteos' && !/coco|almendra|soya|soja|avena|arroz/.test(n)));
  const v = animalCat ? 0 : ingr ? (NON_VEGAN.test(ingNorm) || !veggieName && /\b(pollo|vacuno|cerdo|pavo|atun|jamon|queso|leche|huevo|yogh?urt)\b/.test(n.replace(/leche de (coco|almendras?|soya|soja|avena|arroz)/g, '')) ? 0 : 1) : null;
  let id = 1000000 + (hash(p.slug) % 8000000); while (usedIds.has(id)) id++; usedIds.add(id);
  out.push([id, p.name.trim().replace(/^Pack\s+\d+\s*(un\.?|unidades)?\s*/i, ''), (p.brand || 'Genérico').trim(), cat, por, Math.round(kcal * f), r1(prot * f), r1(carb * f), r1(fat * f), r1((fib || 0) * f), r1(Math.min(sug ?? 0, carb) * f), Math.round((sod ?? 0) * f), emojiFor(n, cat), p.gtin || '', al.join(','), tr.join(','), v]);
  stats.ok++;
}
out.sort((x, y) => x[1].localeCompare(y[1], 'es'));
const header = `/* Productos de supermercado chileno con su tabla nutricional (fuente: jumbo.cl, ${new Date().toISOString().slice(0, 10)}).
   Generado automáticamente — no editar a mano.
   Fila: [id, nombre, marca, cat, porcion, cal, prot, carbs, grasas, fibra, azucar, sodio, emoji, barcode, alergenos, trazas, vegano(1/0/null)]
   Valores por PORCIÓN (porción declarada en la etiqueta; 100 g/ml si no viene). */\n`;
fs.writeFileSync(OUT, header + 'export default ' + JSON.stringify(out).replace(/\],\[/g, '],\n[') + ';\n');
const byCat = {}; out.forEach(r => byCat[r[3]] = (byCat[r[3]] || 0) + 1);
console.log(JSON.stringify({ ...stats, motivos, byCat }, null, 1));
