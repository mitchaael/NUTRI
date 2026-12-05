// Extrae productos de alimentos de jumbo.cl con su tabla nutricional.
// Lento a propósito (concurrencia baja) para no cargar el sitio.
import fs from 'node:fs';
const DIR = process.argv[2];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
const CATS = `carnes-y-pescados/camarones carnes-y-pescados/cerdo-y-cordero carnes-y-pescados/gourmet-del-mar carnes-y-pescados/mariscos carnes-y-pescados/pavo carnes-y-pescados/pescados carnes-y-pescados/pollo carnes-y-pescados/vacuno
chocolates-galletas-y-snacks/chocolates chocolates-galletas-y-snacks/dulces chocolates-galletas-y-snacks/galletas-dulces chocolates-galletas-y-snacks/galletas-saladas chocolates-galletas-y-snacks/pastas-para-coctel-y-untables chocolates-galletas-y-snacks/snacks
despensa/aceites-sal-y-condimentos despensa/aderezos-y-salsas despensa/arroz-quinoa-cuscus despensa/azucar-y-endulzantes despensa/cafe-y-cafeteras despensa/cereales-avenas-y-barras despensa/conservas despensa/fideos-pastas-y-salsas despensa/harinas-postres-y-reposteria despensa/legumbres despensa/mermeladas-miel-y-otros despensa/sopas-cremas-e-instantaneos despensa/te-infusiones-y-mate
experiencias-jumbo/comidas-preparadas experiencias-jumbo/mundo-bio-natura
frutas-y-verduras/frutas frutas-y-verduras/frutos-secos-y-semillas frutas-y-verduras/verduras
lacteos-huevos-y-congelados/bebidas-vegetales lacteos-huevos-y-congelados/churrascos-lomitos-y-otros lacteos-huevos-y-congelados/comidas-congeladas lacteos-huevos-y-congelados/frutas-y-pulpas-congeladas lacteos-huevos-y-congelados/hamburguesas lacteos-huevos-y-congelados/helados-y-postres lacteos-huevos-y-congelados/huevos lacteos-huevos-y-congelados/leches lacteos-huevos-y-congelados/leches-cultivadas-y-bebidas-lacteas lacteos-huevos-y-congelados/manjar-y-dulce-de-leche lacteos-huevos-y-congelados/mantequillas-y-margarinas lacteos-huevos-y-congelados/nuggets-apanados-y-embutidos lacteos-huevos-y-congelados/postres-refrigerados lacteos-huevos-y-congelados/verduras-congeladas lacteos-huevos-y-congelados/yoghurt lacteos-huevos-y-congelados/quesos lacteos-huevos-y-congelados/fiambres-y-embutidos
licores-bebidas-y-aguas/aguas licores-bebidas-y-aguas/bebidas-energeticas licores-bebidas-y-aguas/bebidas-gaseosas licores-bebidas-y-aguas/bebidas-isotonicas-y-sueros licores-bebidas-y-aguas/cervezas licores-bebidas-y-aguas/infusiones-frias licores-bebidas-y-aguas/jugos licores-bebidas-y-aguas/sin-alcohol
panaderia-y-pasteleria/masas-y-tortillas panaderia-y-pasteleria/panaderia-envasada panaderia-y-pasteleria/panaderia-granel panaderia-y-pasteleria/pasteleria
belleza-y-cuidado-personal/suplementos-y-vitaminas
quesos-y-fiambres/quesos quesos-y-fiambres/fiambres quesos-y-fiambres/embutidos quesos-y-fiambres/quesos-gourmet`.split(/\s+/).filter(Boolean);

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es-CL' } });
      if (r.status === 404) return null;
      if (r.ok) return await r.text();
      await sleep(3000 * (i + 1));
    } catch { await sleep(3000 * (i + 1)); }
  }
  return null;
}

const listFile = `${DIR}/links.json`;
let links = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile)) : {};
if (!Object.keys(links).length) {
  for (const cat of CATS) {
    let page = 1, nuevos = 0;
    for (; page <= 80; page++) {
      const html = await get(`https://www.jumbo.cl/${cat}?page=${page}`);
      if (!html) break;
      const found = [...new Set([...html.matchAll(/href="\/([a-z0-9-]+)\/p"/g)].map(m => m[1]))];
      const fresh = found.filter(s => !links[s]);
      if (!fresh.length) break;
      fresh.forEach(s => links[s] = cat); nuevos += fresh.length;
      await sleep(400);
    }
    console.log(`[cat] ${cat}: +${nuevos} (pág ${page - 1}) total ${Object.keys(links).length}`);
  }
  fs.writeFileSync(listFile, JSON.stringify(links));
}

const outFile = `${DIR}/products.jsonl`;
const done = new Set(fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8').split('\n').filter(Boolean).map(l => { try { const o = JSON.parse(l); return ('crumb' in o || o.err) ? o.slug : null } catch { return null } }).filter(Boolean) : []);
const todo = Object.keys(links).filter(s => !done.has(s));
console.log(`[prod] por bajar: ${todo.length} (ya: ${done.size})`);

const unesc = s => s.replace(/\\u0026/g, '&').replace(/\\"/g, '"');
function parse(slug, html) {
  const ld = html.match(/"@type":"Product","name":"((?:[^"\\]|\\.)*)".*?"gtin":"(\d*)".*?"brand":\{"@type":"Brand","name":"((?:[^"\\]|\\.)*)"/s);
  const specs = {};
  for (const m of html.matchAll(/\\"key\\":\\"((?:[^\\]|\\u[0-9a-f]{4})+)\\",\\"value\\":\[\\"((?:[^"\\]|\\\\.|\\u[0-9a-f]{4})*)\\"/g)) {
    const k = JSON.parse('"' + m[1] + '"'); if (!(k in specs)) specs[k] = JSON.parse('"' + m[2].replace(/\\\\/g, '\\') + '"');
  }
  // Categoría real desde el breadcrumb (la de la página de listado no sirve: trae carruseles de otras secciones)
  const bc = html.match(/"@type":"BreadcrumbList","itemListElement":\[(.*?)\]\}/s);
  const crumbs = bc ? [...bc[1].matchAll(/"item":"https:\/\/www\.jumbo\.cl\/([^"]+)"/g)].map(m => m[1]) : [];
  const crumb = crumbs.at(-1) || '';
  return { slug, cat: links[slug], crumb, name: ld ? JSON.parse('"' + ld[1] + '"') : null, gtin: ld?.[2] || null, brand: ld ? JSON.parse('"' + ld[3] + '"') : null, specs };
}

let n = 0, withNut = 0;
const CONC = 6;
async function worker() {
  while (todo.length) {
    const slug = todo.shift();
    const html = await get(`https://www.jumbo.cl/${slug}/p`);
    if (html) {
      let p; try { p = parse(slug, html); } catch (e) { p = { slug, cat: links[slug], err: String(e) }; }
      if (p.specs && p.specs['Energía (kCal)']) withNut++;
      fs.appendFileSync(outFile, JSON.stringify(p) + '\n');
    } else fs.appendFileSync(outFile, JSON.stringify({ slug, cat: links[slug], err: 'fetch' }) + '\n');
    if (++n % 100 === 0) console.log(`[prod] ${n} listos, ${withNut} con tabla, quedan ${todo.length}`);
    await sleep(150);
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
console.log(`[fin] ${n} productos, ${withNut} con tabla nutricional`);
