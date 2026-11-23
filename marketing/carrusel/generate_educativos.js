/**
 * Calorú — Carruseles educativos (lote 1: salud mental, nutrición chilena, energía)
 *
 * Plantilla distinta a la de producto: portada oscura, etiqueta de pilar, datos
 * grandes y una línea de fuente al pie del último slide de contenido. La idea es
 * que el feed no se vea como una pared de slides iguales.
 *
 * El contenido vive como DATOS (objeto CARRUSELES), no como HTML, para que la
 * cola de publicación pueda leerlo y para escribir lotes nuevos sin tocar diseño.
 *
 * Uso:  node marketing/carrusel/generate_educativos.js [slug ...]
 *       sin argumentos renderiza todos.
 *
 * Texto y fuentes de cada carrusel: ver lote-01-salud.md
 */
const path = require('path');
const { C, EMOJI, kicker, marca, pie, slideCTA, render } = require('./_base');

const OUTDIR = __dirname;

// ─── Tipos de slide ───────────────────────────────────────────────────────────

/** Portada oscura: es lo que frena el scroll. */
const portada = (s) => ({
  bg: C.charcoal,
  html: `
    <div style="position:relative;height:100%;overflow:hidden;">
      <div style="position:absolute;width:620px;height:620px;border-radius:50%;
        background:rgba(226,49,39,.10);top:-240px;right:-200px;"></div>
      <div style="position:relative;height:100%;display:flex;flex-direction:column;
        padding:86px 76px 70px;box-sizing:border-box;">
        ${kicker(s.kicker, C.red)}
        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
          <div style="font-size:92px;font-weight:800;line-height:1.02;letter-spacing:-3px;color:${C.white};">${s.l1}</div>
          ${s.l2 ? `<div style="font-size:92px;font-weight:800;line-height:1.02;letter-spacing:-3px;color:${C.red};">${s.l2}</div>` : ''}
          ${s.sub ? `<div style="font-size:36px;font-weight:600;color:rgba(255,255,255,.62);margin-top:34px;line-height:1.35;">${s.sub}</div>` : ''}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:22px;">
            ${marca(84)}
            <div>
              <div style="font-size:38px;font-weight:800;color:${C.white};line-height:1.1;">Calorú</div>
              <div style="font-size:26px;color:rgba(255,255,255,.5);margin-top:2px;">caloru.cl</div>
            </div>
          </div>
          <div style="font-size:28px;font-weight:700;color:rgba(255,255,255,.45);">desliza →</div>
        </div>
      </div>
    </div>`,
});

/** Slide de texto: titular medio + cuerpo. */
const texto = (s) => ({
  bg: C.cream,
  html: `
    <div style="height:100%;display:flex;flex-direction:column;padding:86px 76px 70px;box-sizing:border-box;">
      ${s.kicker ? kicker(s.kicker, C.red) : ''}
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
        <div style="font-size:66px;font-weight:800;line-height:1.12;letter-spacing:-2px;color:${C.dark};">${s.titulo}</div>
        ${s.cuerpo ? `<div style="font-size:40px;font-weight:500;color:${C.body};margin-top:34px;line-height:1.4;">${s.cuerpo}</div>` : ''}
        ${s.fuente ? `<div style="font-size:24px;color:${C.muted};margin-top:44px;line-height:1.4;border-left:5px solid ${C.line};padding-left:22px;">${s.fuente}</div>` : ''}
      </div>
      ${pie(s.pill || 'GRATIS')}
    </div>`,
});

/** Slide de dato: el número es el protagonista. */
const dato = (s) => ({
  bg: C.cream,
  html: `
    <div style="height:100%;display:flex;flex-direction:column;padding:86px 76px 70px;box-sizing:border-box;">
      ${s.kicker ? kicker(s.kicker, C.red) : ''}
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
        ${s.antes ? `<div style="font-size:38px;font-weight:600;color:${C.body};margin-bottom:20px;line-height:1.3;">${s.antes}</div>` : ''}
        <div style="display:flex;align-items:baseline;gap:20px;flex-wrap:wrap;">
          <span style="font-size:230px;font-weight:800;color:${C.red};letter-spacing:-12px;line-height:.9;">${s.numero}</span>
          ${s.unidad ? `<span style="font-size:56px;font-weight:800;color:${C.red};">${s.unidad}</span>` : ''}
        </div>
        <div style="font-size:44px;font-weight:700;color:${C.dark};margin-top:36px;line-height:1.3;">${s.texto}</div>
        ${s.fuente ? `<div style="font-size:24px;color:${C.muted};margin-top:36px;line-height:1.4;border-left:5px solid ${C.line};padding-left:22px;">${s.fuente}</div>` : ''}
      </div>
      ${pie(s.pill || 'GRATIS')}
    </div>`,
});

/** Slide de advertencia / derivación profesional. Obligatorio en salud mental. */
const nota = (s) => ({
  bg: C.redSoft,
  html: `
    <div style="height:100%;display:flex;flex-direction:column;padding:86px 76px 70px;box-sizing:border-box;">
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
        <div style="font-family:${EMOJI};font-size:88px;margin-bottom:36px;">💬</div>
        <div style="font-size:58px;font-weight:800;line-height:1.15;letter-spacing:-1.5px;color:${C.dark};">${s.titulo}</div>
        <div style="font-size:38px;font-weight:500;color:${C.body};margin-top:30px;line-height:1.4;">${s.cuerpo}</div>
      </div>
      ${pie('GRATIS')}
    </div>`,
});

const BUILDERS = { portada, texto, dato, nota, cta: s => slideCTA(s.titulo, s.bajada) };

// ─── Contenido — ver lote-01-salud.md para copy completo y fuentes ────────────

const PILAR = { mente: 'Salud mental', chile: 'Nutrición chilena', energia: 'Energía' };

const FUENTE = {
  dip:     'Monk TH, <i>Clinics in Sports Medicine</i> · scoping review glicemia y somnolencia postprandial, <i>Nutrients</i> 2025',
  upf:     'Lane MM et al., <i>Nutrients</i> 2022 · metaanálisis prospectivo HR 1,22 (IC95% 1,16–1,28)',
  smiles:  'Jacka FN et al., ensayo SMILES, <i>BMC Medicine</i> 2017',
  alcohol: 'Metaanálisis, <i>Sleep Medicine Reviews</i> 2024',
  gut:     '<i>Current Psychiatry Reports</i> 2025 · <i>Proceedings of the Nutrition Society</i>',
  vitd:    'Estatus de vitamina D en niños chilenos 4–14 años · <i>Nutrients</i> 2024 (evidencia de suplementación mixta)',
  sellos:  'INTA U. de Chile · informe FAO / U. de Chile sobre Ley de Etiquetado',
  pan:     'Gremio panadero de Chile vía BioBioChile, 2024',
};

const CARRUSELES = {
  // ── C1 ──────────────────────────────────────────────────────────────────────
  'bajon-tarde': [
    { t:'portada', kicker:PILAR.energia, l1:'El bajón de las 4', l2:'no es flojera.', sub:'Pero tampoco es lo que te dijeron.' },
    { t:'texto',  titulo:'Lo que todos repiten', cuerpo:'"Te dio sueño por lo que almorzaste."' },
    { t:'texto',  titulo:'Lo que muestra la evidencia', cuerpo:'El bajón de la tarde es <b>principalmente circadiano</b>. Tu reloj interno tiene una caída ahí, comas o no comas.', fuente:FUENTE.dip },
    { t:'texto',  titulo:'Y empeora si dormiste mal', cuerpo:'La noche anterior pesa más que el plato.' },
    { t:'texto',  titulo:'¿La comida no influye?', cuerpo:'Sí, pero menos de lo que crees. Las comidas altas en carbohidratos refinados y bajas en proteína se asocian a mayores alzas de glicemia después de comer.', fuente:FUENTE.dip },
    { t:'texto',  titulo:'Qué hacer, en concreto', cuerpo:'Proteína en el almuerzo. Luz natural después de comer. Y dormir mejor anoche que hoy.' },
    { t:'cta',    titulo:'Registra tu almuerzo.', bajada:'Y mira qué pasa con tu tarde. Gratis para partir.' },
  ],

  // ── C2 ──────────────────────────────────────────────────────────────────────
  'ultraprocesados-animo': [
    { t:'portada', kicker:PILAR.mente, l1:'¿Comer mal', l2:'te deprime?', sub:'La respuesta honesta es más interesante que un sí o un no.' },
    { t:'dato',   kicker:PILAR.mente, antes:'En estudios que siguen personas en el tiempo, quienes más ultraprocesados consumen tienen', numero:'22', unidad:'%', texto:'más riesgo de desarrollar depresión.', fuente:FUENTE.upf },
    { t:'texto',  titulo:'Ojo con lo que eso significa', cuerpo:'Es una <b>asociación</b>, no una causa comprobada. Quien come más ultraprocesados suele dormir, moverse y ganar distinto.' },
    { t:'texto',  titulo:'Lo que sí se probó en un ensayo', cuerpo:'En el estudio SMILES, personas con depresión moderada a severa cambiaron su dieta a comida real y mejoraron más que el grupo control.', fuente:FUENTE.smiles },
    { t:'dato',   kicker:PILAR.mente, numero:'1/3', texto:'entró en remisión en el grupo de dieta, contra 8% del control. Un solo ensayo, muestra chica — pero apunta al mismo lado.', fuente:FUENTE.smiles },
    { t:'texto',  titulo:'La conclusión razonable', cuerpo:'Comer mejor no es tratamiento. Pero tampoco es irrelevante para cómo te sientes.' },
    { t:'nota',   titulo:'Si te sientes mal hace tiempo, busca ayuda profesional.', cuerpo:'Esto la acompaña. No la reemplaza.' },
    { t:'cta',    titulo:'Empieza por saber qué comes.', bajada:'App chilena, gratis para partir.' },
  ],

  // ── C3 ──────────────────────────────────────────────────────────────────────
  'alcohol-sueno': [
    { t:'portada', kicker:PILAR.mente, l1:'El copete no te', l2:'ayuda a dormir.', sub:'Te apaga. No es lo mismo.' },
    { t:'texto',  titulo:'"Me tomo una copa y duermo como guagua"', cuerpo:'Media verdad. Te duermes más rápido, sí — ese efecto es real y por eso la creencia dura.' },
    { t:'texto',  titulo:'Pero te quita sueño REM', cuerpo:'La fase que más tiene que ver con memoria y estado de ánimo.' },
    { t:'dato',   kicker:PILAR.mente, antes:'En promedio, con alcohol duermes', numero:'11', unidad:'min', texto:'menos de sueño REM por noche. Y más mientras más tomas.', fuente:FUENTE.alcohol },
    { t:'texto',  titulo:'Y en la segunda mitad de la noche', cuerpo:'El cuerpo ya lo metabolizó. Ahí aparecen el sueño liviano y los despertares.' },
    { t:'texto',  titulo:'Por eso despiertas cansado', cuerpo:'Aunque hayas estado ocho horas en la cama. El copete no es somnífero.' },
    { t:'cta',    titulo:'Tu nutrición, a tu ritmo.', bajada:'App chilena, gratis para partir.' },
  ],

  // ── C4 ──────────────────────────────────────────────────────────────────────
  'intestino-animo': [
    { t:'portada', kicker:PILAR.mente, l1:'Tu guata y tu', l2:'cabeza se hablan.', sub:'Y no es misticismo.' },
    { t:'texto',  titulo:'Se llama eje intestino-cerebro', cuerpo:'Es una vía de comunicación estudiada, no una metáfora.' },
    { t:'texto',  titulo:'Las bacterias de tu intestino', cuerpo:'Producen sustancias que influyen en el sistema nervioso.', fuente:FUENTE.gut },
    { t:'texto',  titulo:'Qué se asocia a mejor ánimo', cuerpo:'Dietas altas en fibra y con alimentos fermentados.', fuente:FUENTE.gut },
    { t:'texto',  titulo:'En Chile eso es barato', cuerpo:'Legumbres, verduras, yogur natural, chucrut. No necesitas nada importado.' },
    { t:'texto',  titulo:'Lo que no te voy a decir', cuerpo:'Que un yogur te va a arreglar la ansiedad. La evidencia es prometedora, no mágica.' },
    { t:'cta',    titulo:'Come mejor, sabiendo.', bajada:'400+ productos chilenos reales. Gratis para partir.' },
  ],

  // ── C5 — estacional: publicar entre mayo y agosto ──────────────────────────
  'invierno-vitamina-d': [
    { t:'portada', kicker:PILAR.mente, l1:'Junio en Chile:', l2:'poca luz, poco ánimo.', sub:'Oscurece a las seis y andai como zombi.' },
    { t:'texto',  titulo:'No es solo la sensación', cuerpo:'Tu piel fabrica vitamina D con luz solar. En invierno chileno hay poca.' },
    { t:'dato',   kicker:PILAR.mente, antes:'Un estudio en niños chilenos encontró', numero:'80', unidad:'%', texto:'de deficiencia de vitamina D entre mayo y septiembre.', fuente:FUENTE.vitd },
    { t:'texto',  titulo:'Y el déficit se asocia a ánimo bajo', cuerpo:'Sobre todo en patrones estacionales.', fuente:FUENTE.vitd },
    { t:'texto',  titulo:'Ojo acá', cuerpo:'Los ensayos de suplementación dan resultados <b>mixtos</b>. Tomar cápsulas por tu cuenta no es garantía de nada.' },
    { t:'texto',  titulo:'Lo sensato', cuerpo:'Sal a la luz cuando la haya. Y revisa tus niveles con un profesional antes de suplementar.' },
    { t:'cta',    titulo:'Cuídate con datos.', bajada:'App chilena, gratis para partir.' },
  ],

  // ── C6 ──────────────────────────────────────────────────────────────────────
  'sellos-negros': [
    { t:'portada', kicker:PILAR.chile, l1:'Los sellos negros:', l2:'qué dicen en realidad.', sub:'Los ves todos los días. ¿Sabís qué significan?' },
    { t:'texto',  titulo:'Chile fue el primer país del mundo', cuerpo:'En poner sellos de advertencia frontales. Año 2016.' },
    { t:'texto',  titulo:'Un sello no dice "es malo"', cuerpo:'Dice que ese producto <b>supera un límite</b> de calorías, azúcar, grasas saturadas o sodio por porción.' },
    { t:'dato',   kicker:PILAR.chile, antes:'Los productos "alto en" bajaron de 70,8% a', numero:'52,5', unidad:'%', texto:'Las marcas reformularon para sacarse los sellos de encima.', fuente:FUENTE.sellos },
    { t:'dato',   kicker:PILAR.chile, antes:'Y entre 2016 y 2022 la compra per cápita de alimentos altos en calorías cayó', numero:'23,8', unidad:'%', texto:'según la FAO.', fuente:FUENTE.sellos },
    { t:'texto',  titulo:'Lo que el sello no te dice', cuerpo:'Cuánto comiste tú. Cuatro sellos una vez al mes pesan menos que cero sellos todos los días.' },
    { t:'cta',    titulo:'Lo que importa es tu patrón.', bajada:'No el envase suelto. Gratis para partir.' },
  ],

  // ── C7 ──────────────────────────────────────────────────────────────────────
  'pan-chile': [
    { t:'portada', kicker:PILAR.chile, l1:'Chile come 90 kilos', l2:'de pan al año.', sub:'Por persona. Somos de los que más pan comen del mundo.' },
    { t:'dato',   kicker:PILAR.chile, numero:'90', unidad:'kg', texto:'de pan al año por chileno. Primeros de América Latina, lejos.', fuente:FUENTE.pan },
    { t:'texto',  titulo:'¿Es un problema?', cuerpo:'El pan en sí, no. La cantidad y lo que le echai encima, a veces sí.' },
    { t:'texto',  titulo:'Una marraqueta', cuerpo:'Ya te ocupa una parte real de tu día. Dos con mantequilla y es otra conversación.' },
    { t:'texto',  titulo:'No se trata de dejar el pan', cuerpo:'Se trata de saber cuánto estás comiendo. Que es distinto.' },
    { t:'texto',  titulo:'Y ahí está el punto', cuerpo:'Casi nadie sabe cuánto pan come al día. Lo come sin contarlo.' },
    { t:'cta',    titulo:'Acá la marraqueta se llama marraqueta.', bajada:'400+ productos chilenos reales. Gratis para partir.' },
  ],

  // ── C8 ──────────────────────────────────────────────────────────────────────
  'desayuno-proteina': [
    { t:'portada', kicker:PILAR.energia, l1:'A las 11 andai', l2:'buscando algo dulce.', sub:'No es falta de voluntad. Es tu desayuno.' },
    { t:'texto',  titulo:'El desayuno chileno típico', cuerpo:'Pan, mermelada, té. Puro carbohidrato.' },
    { t:'texto',  titulo:'Qué se ha observado', cuerpo:'Las comidas bajas en proteína y altas en carbohidratos refinados se asocian a mayores alzas de glicemia después de comer.', fuente:FUENTE.dip },
    { t:'texto',  titulo:'Sumar proteína al desayuno', cuerpo:'Es de los cambios más simples que podís hacer.' },
    { t:'texto',  titulo:'En chileno y barato', cuerpo:'Huevo, quesillo, yogur natural, atún, las legumbres de ayer.' },
    { t:'texto',  titulo:'No cambies el desayuno entero', cuerpo:'Agrega una cosa. Con eso basta para empezar.' },
    { t:'cta',    titulo:'Mira tu desayuno con datos.', bajada:'App chilena, gratis para partir.' },
  ],
};

// ─── Render ───────────────────────────────────────────────────────────────────
const pedidos = process.argv.slice(2);
const slugs   = pedidos.length ? pedidos : Object.keys(CARRUSELES);

const desconocidos = slugs.filter(s => !CARRUSELES[s]);
if (desconocidos.length) {
  console.error(`Slug desconocido: ${desconocidos.join(', ')}`);
  console.error(`Disponibles: ${Object.keys(CARRUSELES).join(', ')}`);
  process.exit(1);
}

console.log('Generando carruseles educativos Calorú — lote 1');
slugs.forEach(slug => {
  const slides = CARRUSELES[slug].map(s => BUILDERS[s.t](s));
  render(OUTDIR, slug, slides, 2);
});
console.log(`\n🎉 Listo. ${slugs.length} carrusel(es) en marketing/carrusel/`);

module.exports = { CARRUSELES };
