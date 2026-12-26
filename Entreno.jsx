/* ═══════════════════════════════════════════════════════
   ENTRENO — pesas, rutinas propias y progreso
   - Las sesiones se guardan como un ejercicio más del día, con `sets`
     (viajan con daily_logs.exercises, sin tabla nueva).
   - Las rutinas y ejercicios propios viven en perfil.entreno
     (se sincronizan con el perfil).
   - La sesión a medio hacer queda en localStorage (entrenoActivo).
═══════════════════════════════════════════════════════ */
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  MUSCULOS, EQUIPOS, EJERCICIOS, PLANTILLAS, INTENSIDADES, REFERENCIAS, buscarEj, itemDePlantilla, kcalSesion, fmt,
  filtrarEj, leerRutina, ordenarHist, ultimaVez, marcas, nuevasMarcas, progresoEj, volumen, numSeries, seriesPorMusculo,
  sugerirSubida, seriesIniciales, textoSerie, textoObjetivo,
} from './data/ejercicios.js';

const ROJO = '#D42020', VERDE = '#1F9D3F';
const nuevoId = (p) => p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const reloj = (s) => { const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=String(Math.floor(s%60)).padStart(2,'0'); return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`; };
const plural = (n, uno, varios) => `${fmt(n)} ${n===1?uno:varios}`;
const fechaCorta = (key, hoy) => {
  if(key===hoy) return 'hoy';
  const [y,m,d]=key.split('-').map(Number), [a,b,c]=hoy.split('-').map(Number);
  const dias=Math.round((new Date(a,b-1,c)-new Date(y,m-1,d))/864e5);
  if(dias===1) return 'ayer';
  if(dias>1&&dias<7) return `hace ${dias} días`;
  return new Date(y,m-1,d).toLocaleDateString('es-CL',{day:'numeric',month:'short',...(y!==a?{year:'numeric'}:{})});
};
const videoUrl = (n) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${n} técnica correcta`)}`;

/* ── Piezas chicas ── */
function Hoja({C, F, titulo, onClose, children, alto=88}) {
  return (
    <div onClick={onClose} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:95,display:'flex',alignItems:'flex-end'}}>
      <div data-sheet="parent" role="dialog" aria-label={titulo} onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:480,margin:'0 auto',boxSizing:'border-box',background:C.surface,color:C.text,fontFamily:F,borderRadius:'26px 26px 0 0',padding:'14px 18px calc(24px + env(safe-area-inset-bottom, 0px))',animation:'slideUp .25s ease',maxHeight:`calc(var(--vh, 1vh) * ${alto})`,overflowY:'auto'}}>
        <div style={{width:40,height:4,borderRadius:2,background:C.border,margin:'0 auto 10px'}}/>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:10}}>
          <div style={{fontSize:18,fontWeight:800}}>{titulo}</div>
          <button aria-label="Cerrar" onClick={onClose} style={{width:44,height:44,marginRight:-10,border:'none',background:'none',color:C.textSec,fontSize:18,cursor:'pointer'}}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
const Boton = ({C, F, tipo='lleno', style, ...p}) => (
  <button className="tap" {...p} style={{minHeight:46,padding:'11px 14px',borderRadius:14,fontSize:14,fontWeight:700,fontFamily:F,cursor:p.disabled?'default':'pointer',opacity:p.disabled?0.45:1,boxSizing:'border-box',
    border:tipo==='borde'?`1.5px solid ${C.border}`:'none', background:tipo==='lleno'?ROJO:tipo==='verde'?VERDE:tipo==='suave'?ROJO+'16':C.surface, color:tipo==='lleno'||tipo==='verde'?'white':tipo==='suave'?C.accent:C.text,...style}}/>
);
const Chip = ({C, F, on, ...p}) => (
  <button className="tap" aria-pressed={on} {...p} style={{flexShrink:0,minHeight:36,padding:'7px 13px',borderRadius:20,border:`1.5px solid ${on?ROJO:C.border}`,background:on?ROJO:C.surface,color:on?'white':C.text,fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:F}}/>
);
const Tarjeta = ({C, style, children, ...p}) => <div {...p} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:18,padding:14,marginBottom:10,...style}}>{children}</div>;
const Titulo = ({C, children, style}) => <h3 style={{fontSize:15,fontWeight:800,color:C.text,margin:'18px 0 8px',...style}}>{children}</h3>;

/* Número que puede quedar vacío (peso o repeticiones) */
function Campo({value, onCommit, decimales, max=999, style, ...p}) {
  const aTexto = (v) => v===''||v==null ? '' : String(v).replace('.',',');
  const [txt,setTxt] = useState(aTexto(value));
  const editando = useRef(false);
  useEffect(()=>{ if(!editando.current) setTxt(aTexto(value)); },[value]);
  return <input type="text" inputMode={decimales?'decimal':'numeric'} autoComplete="off" size={1} value={txt} {...p}
    onFocus={e=>{editando.current=true;e.target.select();}}
    onBlur={()=>{editando.current=false;setTxt(aTexto(value));}}
    onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}
    onChange={e=>{
      const t=e.target.value.replace(decimales?/[^0-9.,]/g:/[^0-9]/g,''); setTxt(t);
      const n=parseFloat(t.replace(',','.'));
      onCommit(isNaN(n)?'':Math.min(max,Math.round(n*100)/100));
    }} style={{minWidth:0,width:'100%',boxSizing:'border-box',minHeight:42,borderRadius:11,textAlign:'center',fontSize:16,fontWeight:700,outline:'none',...style}}/>;
}

/* Mapa del cuerpo: rojo = músculo principal, rosado = los que ayudan */
function Cuerpo({C, m, sec=[], alto=150}) {
  const f = (k) => k===m ? ROJO : sec.includes(k) ? '#F2A0A0' : C.border;
  const base = {stroke:C.surface,strokeWidth:1.2};
  const par = (k,x,y,rx,ry,g=0) => [[60-x,-g],[60+x,g]].map(([cx,r],i)=><ellipse key={k+x+y+i} cx={cx} cy={y} rx={rx} ry={ry} transform={`rotate(${r} ${cx} ${y})`} fill={f(k)} {...base}/>);
  const silueta = <g fill="none" stroke={C.surfaceAlt} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="60" cy="14" r="10" fill={C.surfaceAlt} stroke="none"/>
    <path d="M60 22V34" strokeWidth="9"/><path d="M42 40H78L72 92H48Z" fill={C.surfaceAlt} strokeWidth="10"/>
    <path d="M37 44L29 72L23 100M83 44L91 72L97 100" strokeWidth="12"/><path d="M50 98L48 138L47 178M70 98L72 138L73 178" strokeWidth="17"/>
  </g>;
  return (
    <div role="img" aria-label={`Trabaja ${MUSCULOS[m]||''}${sec.length?`. Ayudan ${sec.map(s=>MUSCULOS[s]).join(', ')}`:''}`} style={{display:'flex',justifyContent:'center',gap:14}}>
      {[0,1].map(atras=>(
        <div key={atras} style={{textAlign:'center'}}>
          <svg viewBox="8 0 104 192" style={{height:alto,display:'block'}}>
            {silueta}
            {par('hombros',24,43,8,8)}
            {!atras ? <>
              {par('pecho',9.5,50,9.5,8)}{par('biceps',28,60,5.2,10,-14)}{par('antebrazos',34,84,4.6,12,-13)}
              <rect x="50" y="60" width="20" height="30" rx="6" fill={f('abdomen')} {...base}/><path d="M60 61V89M51 70H69M51 79H69" stroke={C.surface} strokeWidth="1.2"/>
              {par('cuadriceps',11,119,8,20,-2)}
            </> : <>
              <path d="M60 30L76 40L72 66L60 78L48 66L44 40Z" fill={f('espalda')} {...base}/><path d="M60 32V77" stroke={C.surface} strokeWidth="1.2"/>
              <rect x="51" y="75" width="18" height="15" rx="5" fill={f('lumbar')} {...base}/>
              {par('triceps',28,60,5.2,10,-14)}{par('antebrazos',34,84,4.6,12,-13)}
              {par('gluteos',9,99,9,9)}{par('isquios',11,126,7.5,16,-2)}{par('pantorrillas',12.5,161,6.5,14,-1)}
            </>}
          </svg>
          <div style={{fontSize:11,color:C.textSec,marginTop:2}}>{atras?'Espalda':'Frente'}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Lista con buscador, para elegir o explorar ── */
function ListaEjercicios({C, F, propios, hist, onTocar, elegidos, onCrear}) {
  const [q,setQ] = useState('');
  const [m,setM] = useState('');
  const [eq,setEq] = useState('');
  const recientes = useMemo(()=>{ const s=new Set(); for(const {w} of hist) for(const x of w.sets) s.add(x.e); return [...s].slice(0,30); },[hist]);
  const lista = useMemo(()=>{
    const l = filtrarEj([...propios,...EJERCICIOS], q).filter(e=>(!m||e.m===m||(q&&e.sec?.includes(m)))&&(!eq||e.eq===eq));
    const orden = (e)=>{ const i=recientes.indexOf(e.id); return i<0?999:i; };
    return l.map((e,i)=>[e,i]).sort((a,b)=>orden(a[0])-orden(b[0])||a[1]-b[1]).map(x=>x[0]);
  },[q,m,eq,propios,recientes]);
  return (
    <div>
      <input type="search" aria-label="Buscar ejercicio de fuerza" placeholder="Buscar: sentadilla, pecho, polea…" value={q} onChange={e=>setQ(e.target.value)}
        style={{width:'100%',boxSizing:'border-box',padding:'12px 14px',border:`1.5px solid ${C.border}`,borderRadius:14,fontSize:16,fontFamily:F,color:C.text,background:C.surface,outline:'none',marginBottom:10}}/>
      <div style={{display:'flex',gap:6,overflowX:'auto',scrollbarWidth:'none',marginBottom:8}}>
        <Chip C={C} F={F} on={!m} onClick={()=>setM('')}>Todos</Chip>
        {Object.entries(MUSCULOS).map(([k,l])=><Chip key={k} C={C} F={F} on={m===k} onClick={()=>setM(m===k?'':k)}>{l}</Chip>)}
      </div>
      <select aria-label="Equipo" value={eq} onChange={e=>setEq(e.target.value)} style={{width:'100%',minHeight:44,padding:'0 12px',borderRadius:12,border:`1.5px solid ${C.border}`,background:C.surface,color:C.text,fontSize:16,fontFamily:F,marginBottom:10}}>
        <option value="">Cualquier equipo</option>
        {Object.entries(EQUIPOS).map(([k,l])=><option key={k} value={k}>{l}</option>)}
      </select>
      {!lista.length&&<div style={{fontSize:13,color:C.textSec,padding:'6px 2px 12px'}}>No encontramos ese ejercicio, pero puedes crearlo.</div>}
      <div style={{display:'flex',flexDirection:'column',gap:6}}>
        {lista.map(e=>{
          const on = elegidos?.includes(e.id);
          return (
            <button key={e.id} className="tap" aria-pressed={elegidos?on:undefined} onClick={()=>onTocar(e)} style={{display:'flex',alignItems:'center',gap:10,width:'100%',minHeight:54,padding:'9px 12px',textAlign:'left',borderRadius:14,border:`1.5px solid ${on?ROJO:C.border}`,background:on?ROJO+'12':C.surface,cursor:'pointer',fontFamily:F}}>
              <span style={{flex:1,minWidth:0}}>
                <span style={{display:'block',fontSize:14,fontWeight:700,color:C.text}}>{e.nombre}</span>
                <span style={{display:'block',fontSize:12,color:C.textSec,marginTop:1}}>{MUSCULOS[e.m]} · {EQUIPOS[e.eq]}{e.propio?' · Creado por ti':''}</span>
              </span>
              <span aria-hidden="true" style={{color:on?ROJO:C.textSec,fontSize:18,fontWeight:700}}>{elegidos?(on?'✓':'+'):'›'}</span>
            </button>
          );
        })}
      </div>
      <Boton C={C} F={F} tipo="borde" style={{width:'100%',marginTop:10}} onClick={()=>onCrear(q.trim())}>+ Crear ejercicio{q.trim()&&!lista.length?` “${q.trim().slice(0,24)}”`:''}</Boton>
    </div>
  );
}

function FormEjercicio({C, F, inicial, onGuardar, onBorrar, onClose}) {
  const [e,setE] = useState({nombre:'',m:'pecho',eq:'maquina',t:'kg',...inicial});
  const campo = {width:'100%',boxSizing:'border-box',minHeight:46,padding:'0 12px',borderRadius:12,border:`1.5px solid ${C.border}`,background:C.surfaceAlt,color:C.text,fontSize:16,fontFamily:F,marginBottom:12};
  const rot = {display:'block',fontSize:12,fontWeight:700,color:C.textSec,marginBottom:5};
  return (
    <Hoja C={C} F={F} titulo={inicial?.id?'Editar ejercicio':'Crear ejercicio'} onClose={onClose}>
      <label style={rot} htmlFor="ej-nombre">Nombre</label>
      <input id="ej-nombre" value={e.nombre} maxLength={40} placeholder="Ej: Press Hammer" onChange={x=>setE({...e,nombre:x.target.value})} style={campo}/>
      <label style={rot} htmlFor="ej-m">Músculo principal</label>
      <select id="ej-m" value={e.m} onChange={x=>setE({...e,m:x.target.value})} style={campo}>{Object.entries(MUSCULOS).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
      <label style={rot} htmlFor="ej-eq">Equipo</label>
      <select id="ej-eq" value={e.eq} onChange={x=>setE({...e,eq:x.target.value})} style={campo}>{Object.entries(EQUIPOS).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
      {!inicial?.id&&<>
        <div style={rot}>Cómo lo registras</div>
        <div style={{display:'flex',gap:6,marginBottom:14,flexWrap:'wrap'}}>
          {[['kg','Peso y repeticiones'],['reps','Solo repeticiones'],['seg','Tiempo']].map(([k,l])=><Chip key={k} C={C} F={F} on={e.t===k} onClick={()=>setE({...e,t:k})}>{l}</Chip>)}
        </div>
      </>}
      <Boton C={C} F={F} disabled={!e.nombre.trim()} style={{width:'100%'}} onClick={()=>onGuardar({id:e.id||nuevoId('mi_'),nombre:e.nombre.trim(),m:e.m,eq:e.eq,t:e.t,sec:[],propio:true})}>Guardar</Boton>
      {onBorrar&&<Boton C={C} F={F} tipo="borde" style={{width:'100%',marginTop:8,color:C.accent}} onClick={onBorrar}>Quitar de mis ejercicios</Boton>}
    </Hoja>
  );
}

function Selector({C, F, propios, hist, onAgregar, onCrear, onClose}) {
  const [sel,setSel] = useState([]);
  return (
    <Hoja C={C} F={F} titulo="Agregar ejercicios" onClose={onClose} alto={94}>
      <ListaEjercicios C={C} F={F} propios={propios} hist={hist} elegidos={sel} onCrear={onCrear}
        onTocar={e=>setSel(s=>s.includes(e.id)?s.filter(x=>x!==e.id):[...s,e.id])}/>
      {sel.length>0&&<div style={{position:'sticky',bottom:-24,paddingTop:10,background:C.surface,paddingBottom:14}}>
        <Boton C={C} F={F} style={{width:'100%'}} onClick={()=>onAgregar(sel)}>Agregar {plural(sel.length,'ejercicio','ejercicios')}</Boton>
      </div>}
    </Hoja>
  );
}

function Grafico({C, F, puntos, unidad}) {
  const W=300,H=110,P=8; const vs=puntos.map(p=>p.v); const min=Math.min(...vs), max=Math.max(...vs), r=(max-min)||1;
  const x=(i)=>P+(puntos.length===1?0.5:i/(puntos.length-1))*(W-2*P), y=(v)=>H-P-((v-min)/r)*(H-2*P-14);
  const ult=puntos[puntos.length-1];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`De ${fmt(vs[0])} a ${fmt(ult.v)} ${unidad} en ${puntos.length} sesiones`} style={{width:'100%',display:'block'}}>
        <line x1="0" x2={W} y1={H-P} y2={H-P} stroke={C.border}/>
        <polyline points={puntos.map((p,i)=>`${x(i)},${y(p.v)}`).join(' ')} fill="none" stroke={ROJO} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
        {puntos.map((p,i)=><circle key={i} cx={x(i)} cy={y(p.v)} r={i===puntos.length-1?4.5:2.5} fill={ROJO}/>)}
        <text x={Math.min(W-4,x(puntos.length-1)+4)} y={Math.max(12,y(ult.v)-9)} textAnchor="end" fontSize="12" fontWeight="800" fill={C.text} fontFamily={F}>{fmt(ult.v)} {unidad}</text>
      </svg>
    </div>
  );
}

const RUTINAS_GRATIS = 3;

/* ═══════════ Módulo ═══════════ */
export default function Entreno({C, F, perfil, setPerfil, exercises, hoy, kit, onGuardar, onCardio, onClose, isPro=false, onPaywall}) {
  const {LS, haptic, track, dateToKey, lunesKey} = kit;
  const pesoKg = parseFloat(perfil?.peso)||70;
  const ent = perfil?.entreno||{};
  const rutinas = Array.isArray(ent.rutinas)?ent.rutinas:[];
  const propios = Array.isArray(ent.propios)?ent.propios:[];
  const visibles = useMemo(()=>propios.filter(p=>!p.oculto),[propios]);
  const guardarEnt = (fn) => setPerfil(p=>{ const a=p.entreno||{}; return {...p,entreno:{rutinas:a.rutinas||[],propios:a.propios||[],...fn({rutinas:a.rutinas||[],propios:a.propios||[]})}}; });

  const [sesion,setSesion] = useState(()=>{ const s=LS.get('entrenoActivo',null); return s&&Array.isArray(s.items)?s:null; });
  const [vista,setVista]   = useState('menu');   // menu | sesion | editor
  const [tab,setTab]       = useState('entrenar');
  const [rut,setRut]       = useState(null);     // rutina en edición
  const [hoja,setHoja]     = useState(null);     // {tipo, ...}
  const [descanso,setDescanso] = useState(null); // {fin, total}
  const [,setTic]          = useState(0);
  const [verEj,setVerEj]   = useState('');
  const [version,setVersion] = useState(0);
  const [aviso,setAviso]   = useState('');
  const cuerpoRef = useRef(null);

  useEffect(()=>{ LS.set('entrenoActivo',sesion); },[sesion]);
  useEffect(()=>{ const a=document.body.style.overflow; document.body.style.overflow='hidden'; return ()=>{document.body.style.overflow=a;}; },[]);
  useEffect(()=>{ cuerpoRef.current?.scrollTo(0,0); },[vista,tab]);
  useEffect(()=>{ if(!aviso) return; const t=setTimeout(()=>setAviso(''),3200); return ()=>clearTimeout(t); },[aviso]);
  useEffect(()=>{
    if(vista!=='sesion') return;
    const t=setInterval(()=>{ setTic(x=>x+1); setDescanso(d=>{ if(d&&Date.now()>=d.fin){ haptic('goal'); return null; } return d; }); },1000);
    return ()=>clearInterval(t);
  },[vista]);

  /* Historial completo guardado en este equipo; el día de hoy viene del estado */
  const hist = useMemo(()=>{
    const dias=[{date:hoy,exs:exercises}];
    try{ for(let i=0;i<localStorage.length;i++){ const m=/^caloru_ex_(\d{4}-\d{2}-\d{2})$/.exec(localStorage.key(i)||''); if(m&&m[1]!==hoy) dias.push({date:m[1],exs:LS.get('ex_'+m[1],[])}); } }catch{}
    return ordenarHist(dias);
  },[exercises,hoy,version]);
  const mejores = useMemo(()=>marcas(hist),[hist]);
  const lunes = lunesKey(hoy);
  const semana = useMemo(()=>hist.filter(h=>h.date>=lunes),[hist,lunes]);

  /* ── Sesión ── */
  const itemSesion = (it) => {
    const e=buscarEj(it.e,propios); if(!e) return null;
    const ult=ultimaVez(hist,it.e); const item={series:3,lo:e.t==='seg'?30:10,hi:e.t==='seg'?30:12,desc:90,...it};
    return {...item,n:e.nombre,t:e.t,m:e.m,s:seriesIniciales(e.t,item,ult)};
  };
  const empezar = (r) => {
    if(sesion&&!window.confirm('Tienes un entrenamiento a medio hacer. ¿Lo descartas y empiezas otro?')) return;
    setSesion({nombre:r?.nombre||'Entrenamiento',emoji:r?.emoji||'🏋️',rutinaId:r?.id||null,inicio:Date.now(),items:(r?.items||[]).map(itemSesion).filter(Boolean)});
    setDescanso(null); setHoja(r?null:{tipo:'selector'}); setVista('sesion'); haptic('medium'); track('entreno_start',{tipo:r?(r.id?.startsWith('t_')?'plantilla':'propia'):'libre'});
  };
  const cambiarItem = (i,fn) => setSesion(s=>({...s,items:s.items.map((x,k)=>k===i?fn(x):x)}));
  const cambiarSerie = (i,j,c) => cambiarItem(i,x=>({...x,s:x.s.map((y,k)=>k===j?{...y,...c}:y)}));
  const marcarSerie = (i,j) => {
    const it=sesion.items[i], s=it.s[j];
    if(!s.ok && !(s.r>0)){ setAviso(it.t==='seg'?'Anota los segundos antes de marcarla':'Anota las repeticiones antes de marcarla'); haptic('error'); return; }
    cambiarItem(i,x=>({...x,s:x.s.map((y,k)=>k===j?{...y,ok:!y.ok}:y)}));
    if(!s.ok){ haptic('success'); if(it.desc>0) setDescanso({fin:Date.now()+it.desc*1000,total:it.desc}); } else setDescanso(null);
  };
  const setsHechos = (s) => (s?.items||[]).map(x=>({e:x.e,n:x.n,t:x.t,m:x.m,s:x.s.filter(y=>y.ok&&y.r>0).map(y=>[+y.kg||0,+y.r])})).filter(x=>x.s.length);
  const abrirFin = () => {
    const sets=setsHechos(sesion);
    if(!sets.length){ setAviso('Marca al menos una serie con ✓ para guardar'); return; }
    const mins=Math.min(240,Math.max(1,Math.round((Date.now()-sesion.inicio)/60000)));
    // Si la dejó abierta (o la anota después), los minutos del reloj no sirven: se estima por series
    const est=Math.max(5,Math.round(numSeries(sets)*2.5));
    setHoja({tipo:'fin',mins:mins>180||mins<est/3?est:mins,met:5,kcal:null,nombre:sesion.nombre,fecha:hoy});
  };
  const terminar = () => {
    const sets=setsHechos(sesion); const kcal=hoja.kcal??kcalSesion(hoja.met,pesoKg,hoja.mins);
    const previas=hist.filter(h=>h.date<=hoja.fecha);
    const pr=[...new Set(nuevasMarcas(sets,previas))];
    onGuardar({id:'gym',nombre:(hoja.nombre||'').trim()||'Entrenamiento',emoji:sesion.emoji||'🏋️',met:hoja.met,cat:'Fuerza',mins:hoja.mins,burn:kcal,uid:Date.now(),sets,...(sesion.rutinaId?{rutinaId:sesion.rutinaId}:{})},hoja.fecha);
    track('entreno_finish',{series:numSeries(sets),ejercicios:sets.length});
    const items=sesion.items.map(({e,series,lo,hi,desc,s})=>({e,series:Math.min(12,s.length)||series,lo,hi,desc}));
    setHoja({tipo:'listo',sets,mins:hoja.mins,kcal,pr,nombre:hoja.nombre,items,emoji:sesion.emoji,puedeGuardar:!rutinas.some(r=>r.id===sesion.rutinaId)});
    setSesion(null); setDescanso(null); setVista('menu'); setTab('entrenar'); setVersion(v=>v+1); haptic('goal');
  };

  /* ── Rutinas ── */
  const copiarPlantilla = (p) => ({id:nuevoId('r_'),nombre:p.nombre,emoji:p.emoji,items:p.items.map(itemDePlantilla)});
  // Gratis: 3 rutinas guardadas. Quien ya tenía más las conserva y puede editarlas.
  const topeRutinas = () => {
    if(isPro||rutinas.length<RUTINAS_GRATIS) return false;
    track('limit_hit',{modo:'rutinas'}); onPaywall?.('rutinas'); return true;
  };
  const guardarRutina = (r) => {
    if(!rutinas.some(x=>x.id===r.id)&&topeRutinas()) return false;
    guardarEnt(a=>({rutinas:a.rutinas.some(x=>x.id===r.id)?a.rutinas.map(x=>x.id===r.id?r:x):[...a.rutinas,r].slice(-40)}));
    track('rutina_save',{ejercicios:r.items.length}); haptic('success'); setAviso('Rutina guardada'); return true;
  };
  const guardarEj = (e) => guardarEnt(a=>({propios:a.propios.some(x=>x.id===e.id)?a.propios.map(x=>x.id===e.id?e:x):[...a.propios,e]}));
  const agregarEjs = (ids, lista=propios) => {
    if(vista==='sesion') setSesion(s=>({...s,items:[...s.items,...ids.map(e=>itemSesion({e})).filter(Boolean)]}));
    else setRut(r=>({...r,items:[...r.items,...ids.map(id=>{ const t=buscarEj(id,lista)?.t; return {e:id,series:3,lo:t==='seg'?30:8,hi:t==='seg'?30:12,desc:90}; })]}));
  };
  const ejCreado = (e) => {
    guardarEj(e);
    if(!hoja.volver){ setHoja(null); return; }
    const it={e:e.id,series:3,lo:e.t==='seg'?30:8,hi:e.t==='seg'?30:12,desc:90};
    if(vista==='sesion') setSesion(s=>({...s,items:[...s.items,{...it,n:e.nombre,t:e.t,m:e.m,s:seriesIniciales(e.t,it,null)}]}));
    else setRut(r=>({...r,items:[...r.items,it]}));
    setHoja(null);
  };
  const usarPegada = (leida) => {
    const nuevos=[]; const items=leida.items.map(x=>{
      let ej=x.ej||nuevos.find(n=>n.nombre.toLowerCase()===x.texto.toLowerCase());
      if(!ej){ ej={id:nuevoId('mi_'),nombre:x.texto,m:'otro',eq:'otro',t:x.t,sec:[],propio:true}; nuevos.push(ej); }
      return {e:ej.id,series:x.series,lo:x.lo,hi:x.hi,desc:x.desc,...(x.kg?{kg:x.kg}:{})};
    });
    if(nuevos.length) guardarEnt(a=>({propios:[...a.propios,...nuevos]}));
    setRut({id:nuevoId('r_'),nombre:leida.titulo||'Mi rutina',emoji:'📝',items,sucia:true}); setHoja(null); setVista('editor'); track('rutina_paste',{ejercicios:items.length});
  };
  const ultimaDeRutina = (id) => hist.find(h=>h.w.rutinaId===id)?.date;

  const volver = () => { if(vista==='menu') return onClose(); if(vista==='editor'&&rut?.sucia&&!window.confirm('¿Salir sin guardar los cambios de la rutina?')) return; setVista('menu'); };
  const seg = sesion?Math.max(0,Math.floor((Date.now()-sesion.inicio)/1000)):0;
  const resta = descanso?Math.max(0,Math.ceil((descanso.fin-Date.now())/1000)):0;
  const kg = {background:C.surfaceAlt,border:`1.5px solid ${C.border}`,color:C.text,fontFamily:F};
  const sub = {fontSize:12,color:C.textSec,lineHeight:1.45};
  const nombreDe = (id) => buscarEj(id,propios)?.nombre||'Ejercicio';
  const icono = {width:42,height:42,flexShrink:0,borderRadius:11,border:`1px solid ${C.border}`,background:C.surface,color:C.text,fontSize:16,cursor:'pointer',fontFamily:F};

  const resumenSesion = (w) => `${plural(w.sets.length,'ejercicio','ejercicios')} · ${plural(numSeries(w.sets),'serie','series')}${volumen(w.sets)>0?` · ${fmt(volumen(w.sets),0)} kg en total`:''}`;

  /* ── Vista: entrenar ── */
  const menuEntrenar = <>
    {sesion&&<Tarjeta C={C} style={{border:`1.5px solid ${VERDE}`}}>
      <div style={{fontSize:15,fontWeight:800,color:C.text}}>Tienes un entrenamiento abierto</div>
      <div style={{...sub,margin:'2px 0 10px'}}>{sesion.nombre} · {plural(numSeries(setsHechos(sesion)),'serie lista','series listas')}</div>
      <div style={{display:'flex',gap:8}}>
        <Boton C={C} F={F} tipo="verde" style={{flex:1}} onClick={()=>setVista('sesion')}>Seguir</Boton>
        <Boton C={C} F={F} tipo="borde" onClick={()=>{if(window.confirm('¿Descartar este entrenamiento? No se guardará.')){setSesion(null);setDescanso(null);}}}>Descartar</Boton>
      </div>
    </Tarjeta>}
    <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
      <Boton C={C} F={F} style={{minHeight:62}} onClick={()=>empezar(null)}>🏋️ Entrenar ahora</Boton>
      <Boton C={C} F={F} tipo="borde" style={{minHeight:62}} onClick={onCardio}>🏃 Cardio o deporte</Boton>
    </div>
    <Titulo C={C}>Mis rutinas</Titulo>
    {!rutinas.length&&<Tarjeta C={C}><div style={{...sub,fontSize:13}}>Arma la tuya, pega la que te dio tu profe o guarda una de las de abajo. La próxima vez verás qué peso levantaste.</div></Tarjeta>}
    {rutinas.map(r=>{ const u=ultimaDeRutina(r.id); return (
      <Tarjeta key={r.id} C={C}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <span style={{fontSize:24}}>{r.emoji}</span>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:800,color:C.text,overflowWrap:'anywhere'}}>{r.nombre}</div>
            <div style={sub}>{plural(r.items.length,'ejercicio','ejercicios')} · {u?`la hiciste ${fechaCorta(u,hoy)}`:'aún no la haces'}</div>
          </div>
        </div>
        <div style={{...sub,margin:'8px 0 10px'}}>{r.items.slice(0,4).map(i=>nombreDe(i.e)).join(', ')}{r.items.length>4?` y ${r.items.length-4} más`:''}</div>
        <div style={{display:'flex',gap:8}}>
          <Boton C={C} F={F} style={{flex:1}} disabled={!r.items.length} onClick={()=>empezar(r)}>Empezar</Boton>
          <Boton C={C} F={F} tipo="borde" aria-label={`Editar ${r.nombre}`} onClick={()=>{setRut(r);setVista('editor');}}>Editar</Boton>
        </div>
      </Tarjeta>);})}
    <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
      <Boton C={C} F={F} tipo="suave" onClick={()=>{if(topeRutinas())return;setRut({id:nuevoId('r_'),nombre:'',emoji:'💪',items:[]});setVista('editor');}}>+ Crear rutina</Boton>
      <Boton C={C} F={F} tipo="suave" onClick={()=>{if(!topeRutinas())setHoja({tipo:'pegar',texto:''});}}>📋 Pegar rutina</Boton>
    </div>
    {!isPro&&<div style={{...sub,textAlign:'center',marginTop:8}}>{rutinas.length<RUTINAS_GRATIS?`${rutinas.length} de ${RUTINAS_GRATIS} rutinas gratis`:'Ya usaste tus rutinas gratis. Con Pro guardas hasta 40.'}</div>}
    <Titulo C={C}>Rutinas para partir</Titulo>
    {PLANTILLAS.map(p=>(
      <button key={p.id} className="tap" onClick={()=>setHoja({tipo:'plantilla',p})} style={{display:'flex',alignItems:'center',gap:12,width:'100%',textAlign:'left',background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:'12px 14px',marginBottom:8,cursor:'pointer',fontFamily:F}}>
        <span style={{fontSize:24}}>{p.emoji}</span>
        <span style={{flex:1}}><span style={{display:'block',fontSize:14,fontWeight:800,color:C.text}}>{p.nombre}</span><span style={{...sub,display:'block'}}>{p.nivel} · {p.dias}</span></span>
        <span aria-hidden="true" style={{color:C.textSec,fontSize:18}}>›</span>
      </button>
    ))}
    {hist.length>0&&<><Titulo C={C}>Últimos entrenamientos</Titulo>
      {hist.slice(0,6).map(h=>(
        <button key={h.date+h.w.uid} className="tap" onClick={()=>setHoja({tipo:'detalle',h})} style={{display:'flex',alignItems:'center',gap:12,width:'100%',textAlign:'left',background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:'12px 14px',marginBottom:8,cursor:'pointer',fontFamily:F}}>
          <span style={{flex:1}}><span style={{display:'block',fontSize:14,fontWeight:800,color:C.text}}>{h.w.nombre}</span><span style={{...sub,display:'block'}}>{fechaCorta(h.date,hoy)} · {resumenSesion(h.w)}</span></span>
          <span aria-hidden="true" style={{color:C.textSec,fontSize:18}}>›</span>
        </button>))}
    </>}
  </>;

  /* ── Vista: progreso ── */
  const porMusculo = seriesPorMusculo(semana,propios);
  const diasSemana = new Set(semana.map(h=>h.date)).size;
  const conMarca = Object.entries(mejores).filter(([,m])=>m.v>0).sort((a,b)=>b[1].veces-a[1].veces);
  const idGraf = verEj&&mejores[verEj]?verEj:conMarca[0]?.[0];
  const puntos = idGraf?progresoEj(hist,idGraf).slice(-20):[];
  const tGraf = mejores[idGraf]?.t;
  const menuProgreso = <>
    <Tarjeta C={C}>
      <div style={{fontSize:15,fontWeight:800,color:C.text}}>Esta semana: {plural(diasSemana,'día','días')} de fuerza</div>
      <div style={{...sub,marginTop:2}}>{diasSemana>=2?'Cumpliste los 2 días que recomienda la OMS. ':`La OMS recomienda 2 o más días a la semana. `}</div>
    </Tarjeta>
    <Titulo C={C}>Series por músculo esta semana</Titulo>
    <Tarjeta C={C}>
      {Object.keys(MUSCULOS).filter(k=>k!=='otro').map(k=>{ const n=porMusculo[k]||0; return (
        <div key={k} style={{display:'grid',gridTemplateColumns:'104px 1fr 34px',alignItems:'center',gap:8,marginBottom:7}}>
          <span style={{fontSize:12,color:C.text,fontWeight:600}}>{MUSCULOS[k]}</span>
          <span style={{height:9,borderRadius:5,background:C.surfaceAlt,overflow:'hidden'}}><span style={{display:'block',height:'100%',width:`${Math.min(100,n*10)}%`,background:n>=10?VERDE:ROJO,borderRadius:5}}/></span>
          <span style={{fontSize:12,fontWeight:800,color:C.text,textAlign:'right'}}>{fmt(n)}</span>
        </div>);})}
      <div style={{...sub,marginTop:8}}>La barra se llena con 10 series, una referencia para ganar músculo. Los músculos que ayudan suman media serie.</div>
    </Tarjeta>
    <Titulo C={C}>Tu progreso</Titulo>
    {!idGraf?<Tarjeta C={C}><div style={{...sub,fontSize:13}}>Guarda tu primer entrenamiento y aquí verás cómo avanzas en cada ejercicio.</div></Tarjeta>:<>
      <Tarjeta C={C}>
        <select aria-label="Ejercicio del gráfico" value={idGraf} onChange={e=>setVerEj(e.target.value)} style={{width:'100%',minHeight:44,padding:'0 10px',borderRadius:12,...kg,fontSize:16,marginBottom:10}}>
          {conMarca.map(([id,m])=><option key={id} value={id}>{m.n}</option>)}
        </select>
        {puntos.length>1?<Grafico C={C} F={F} puntos={puntos} unidad={tGraf==='kg'?'kg':tGraf==='seg'?'s':'reps'}/>:<div style={{...sub,fontSize:13}}>Tu mejor serie: <strong style={{color:C.text}}>{mejores[idGraf].serie?textoSerie(tGraf,mejores[idGraf].serie):'—'}</strong>. Con un segundo entrenamiento aparece el gráfico.</div>}
        {tGraf==='kg'&&puntos.length>1&&<div style={{...sub,marginTop:6}}>Fuerza estimada: lo que podrías levantar una sola vez, calculado con tus series. No necesitas probarlo.</div>}
      </Tarjeta>
      <Titulo C={C}>Tus marcas</Titulo>
      <Tarjeta C={C} style={{padding:'4px 14px'}}>
        {conMarca.slice(0,20).map(([id,m],i)=>(
          <div key={id} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'10px 0',borderTop:i?`1px solid ${C.border}`:'none'}}>
            <span style={{minWidth:0}}><span style={{display:'block',fontSize:13,fontWeight:700,color:C.text}}>{m.n}</span><span style={{...sub,display:'block'}}>{plural(m.veces,'vez','veces')}</span></span>
            <span style={{fontSize:14,fontWeight:800,color:C.text,whiteSpace:'nowrap'}}>{m.serie?textoSerie(m.t,m.serie):'—'}</span>
          </div>))}
      </Tarjeta>
    </>}
    <Titulo C={C}>En qué nos basamos</Titulo>
    <Tarjeta C={C} style={{padding:'4px 14px'}}>
      {REFERENCIAS.map((r,i)=>(
        <div key={r.t} style={{padding:'11px 0',borderTop:i?`1px solid ${C.border}`:'none'}}>
          <div style={{fontSize:13,fontWeight:700,color:C.text}}>{r.t}</div>
          <div style={{...sub,margin:'2px 0 4px'}}>{r.d}</div>
          <a href={r.u} target="_blank" rel="noopener noreferrer" style={{fontSize:12,fontWeight:700,color:C.accent,display:'inline-block',padding:'4px 0'}}>{r.f} ↗</a>
        </div>))}
    </Tarjeta>
    <div style={{...sub,padding:'2px 4px 10px'}}>Es información general. Si tienes una lesión, una enfermedad o estás embarazada, consulta antes con un profesional.</div>
  </>;

  /* ── Vista: sesión ── */
  const vistaSesion = sesion&&<>
    {!sesion.items.length&&<Tarjeta C={C}><div style={{...sub,fontSize:13}}>Agrega el primer ejercicio y anota tus series. Cada ✓ guarda la serie y parte el descanso.</div></Tarjeta>}
    {sesion.items.map((it,i)=>{
      const ult=ultimaVez(hist,it.e), sube=sugerirSubida(it.t,ult,it), conPeso=it.t!=='seg';
      const cols=`30px ${conPeso?'minmax(0,1fr) ':''}minmax(0,1fr) 46px`;
      return (
        <Tarjeta key={i+it.e} C={C}>
          <div style={{display:'flex',alignItems:'flex-start',gap:6}}>
            <button onClick={()=>setHoja({tipo:'ejercicio',id:it.e})} style={{flex:1,minWidth:0,textAlign:'left',background:'none',border:'none',padding:'4px 0',cursor:'pointer',fontFamily:F}}>
              <span style={{display:'block',fontSize:15,fontWeight:800,color:C.text}}>{it.n} <span style={{fontSize:12,color:C.accent}}>ⓘ</span></span>
              <span style={{...sub,display:'block'}}>Objetivo {textoObjetivo(it,it.t)}{it.desc?` · descanso ${it.desc} s`:''}</span>
            </button>
            <button aria-label={`Quitar ${it.n}`} onClick={()=>{ if(!it.s.some(x=>x.ok)||window.confirm(`¿Quitar ${it.n} y sus series?`)) setSesion(s=>({...s,items:s.items.filter((_,k)=>k!==i)})); }} style={{...icono,border:'none',background:'none',color:C.textSec}}>✕</button>
          </div>
          {ult&&<div style={{...sub,marginTop:4}}>La última vez ({fechaCorta(ult.date,hoy)}): {ult.s.map(x=>textoSerie(it.t,x)).join(' · ')}</div>}
          {sube&&<div style={{fontSize:12,fontWeight:700,color:VERDE,marginTop:4}}>↑ Completaste todas. Si te sientes bien, prueba con {fmt(sube,2)} kg.</div>}
          <div style={{display:'grid',gridTemplateColumns:cols,gap:7,alignItems:'center',margin:'10px 0 4px',fontSize:11,fontWeight:700,color:C.textSec,textAlign:'center'}}>
            <span>Serie</span>{conPeso&&<span>{it.t==='reps'?'Kg extra':'Kg'}</span>}<span>{it.t==='seg'?'Segundos':'Reps'}</span><span>Lista</span>
          </div>
          {it.s.map((x,j)=>(
            <div key={j} style={{display:'grid',gridTemplateColumns:cols,gap:7,alignItems:'center',marginBottom:6}}>
              <span style={{textAlign:'center',fontSize:13,fontWeight:800,color:x.ok?VERDE:C.textSec}}>{j+1}</span>
              {conPeso&&<Campo decimales value={x.kg} placeholder={it.t==='reps'?'0':'kg'} aria-label={`Kilos, serie ${j+1} de ${it.n}`} onCommit={v=>cambiarSerie(i,j,{kg:v})} style={{...kg,...(x.ok?{borderColor:VERDE}:{})}}/>}
              <Campo value={x.r} max={it.t==='seg'?3600:200} placeholder="0" aria-label={`${it.t==='seg'?'Segundos':'Repeticiones'}, serie ${j+1} de ${it.n}`} onCommit={v=>cambiarSerie(i,j,{r:v,...(v>0?{}:{ok:false})})} style={{...kg,...(x.ok?{borderColor:VERDE}:{})}}/>
              <button className="tap" aria-pressed={x.ok} aria-label={`Serie ${j+1} de ${it.n} lista`} onClick={()=>marcarSerie(i,j)} style={{width:46,height:42,borderRadius:11,border:`1.5px solid ${x.ok?VERDE:C.border}`,background:x.ok?VERDE:C.surface,color:x.ok?'white':C.textSec,fontSize:17,fontWeight:800,cursor:'pointer'}}>✓</button>
            </div>))}
          <div style={{display:'flex',gap:8,marginTop:4}}>
            <Boton C={C} F={F} tipo="borde" style={{flex:1,minHeight:42,fontSize:13}} onClick={()=>cambiarItem(i,x=>({...x,s:[...x.s,{...(x.s[x.s.length-1]||{kg:'',r:x.lo}),ok:false}].slice(0,20)}))}>+ Serie</Boton>
            {it.s.length>1&&<Boton C={C} F={F} tipo="borde" style={{minHeight:42,fontSize:13}} onClick={()=>{ if(!it.s[it.s.length-1].ok||window.confirm('¿Quitar la última serie? Ya la marcaste.')) cambiarItem(i,x=>({...x,s:x.s.slice(0,-1)})); }}>− Serie</Boton>}
          </div>
        </Tarjeta>);
    })}
    <Boton C={C} F={F} tipo="suave" style={{width:'100%',marginBottom:10}} onClick={()=>setHoja({tipo:'selector'})}>+ Agregar ejercicio</Boton>
    <Boton C={C} F={F} tipo="verde" style={{width:'100%'}} onClick={abrirFin}>Terminar entrenamiento</Boton>
    <button onClick={()=>{if(window.confirm('¿Descartar este entrenamiento? No se guardará.')){setSesion(null);setDescanso(null);setVista('menu');}}} style={{display:'block',width:'100%',minHeight:46,marginTop:6,background:'none',border:'none',color:C.textSec,fontSize:13,fontWeight:600,fontFamily:F,cursor:'pointer'}}>Descartar</button>
  </>;

  /* ── Vista: editor de rutina ── */
  const cambiarRut = (c) => setRut(r=>({...r,...c,sucia:true}));
  const cambiarRutItem = (i,c) => cambiarRut({items:rut.items.map((x,k)=>k===i?{...x,...c}:x)});
  const moverRut = (i,d) => { const a=[...rut.items]; [a[i],a[i+d]]=[a[i+d],a[i]]; cambiarRut({items:a}); };
  const vistaEditor = rut&&<>
    <div style={{display:'flex',gap:8,marginBottom:10}}>
      <button aria-label="Cambiar ícono" onClick={()=>{const l=['💪','🏋️','🔥','🦵','🍑','🏠','⚡','📝'];cambiarRut({emoji:l[(l.indexOf(rut.emoji)+1)%l.length]});}} style={{...icono,width:50,height:50,fontSize:24}}>{rut.emoji}</button>
      <input aria-label="Nombre de la rutina" placeholder="Nombre. Ej: Lunes, pecho y tríceps" maxLength={40} value={rut.nombre} onChange={e=>cambiarRut({nombre:e.target.value})} style={{flex:1,minWidth:0,padding:'0 14px',borderRadius:14,border:`1.5px solid ${C.border}`,background:C.surface,color:C.text,fontSize:16,fontWeight:700,fontFamily:F}}/>
    </div>
    {!rut.items.length&&<Tarjeta C={C}><div style={{...sub,fontSize:13}}>Agrega ejercicios y define cuántas series y repeticiones quieres hacer.</div></Tarjeta>}
    {rut.items.map((it,i)=>{ const e=buscarEj(it.e,propios), s=e?.t==='seg'; const r={fontSize:11,fontWeight:700,color:C.textSec,textAlign:'center',display:'block',marginBottom:4}; return (
      <Tarjeta key={i+it.e} C={C}>
        <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:10}}>
          <button onClick={()=>setHoja({tipo:'ejercicio',id:it.e})} style={{flex:1,minWidth:0,textAlign:'left',background:'none',border:'none',padding:'6px 0',cursor:'pointer',fontFamily:F,fontSize:14,fontWeight:800,color:C.text}}>{e?.nombre||'Ejercicio'} <span style={{fontSize:12,color:C.accent}}>ⓘ</span></button>
          <button aria-label={`Subir ${e?.nombre}`} disabled={!i} onClick={()=>moverRut(i,-1)} style={{...icono,opacity:i?1:.35}}>↑</button>
          <button aria-label={`Bajar ${e?.nombre}`} disabled={i===rut.items.length-1} onClick={()=>moverRut(i,1)} style={{...icono,opacity:i<rut.items.length-1?1:.35}}>↓</button>
          <button aria-label={`Quitar ${e?.nombre}`} onClick={()=>cambiarRut({items:rut.items.filter((_,k)=>k!==i)})} style={{...icono,color:C.textSec}}>✕</button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:7}}>
          <label><span style={r}>Series</span><Campo value={it.series} max={12} onCommit={v=>cambiarRutItem(i,{series:v})} style={kg}/></label>
          <label><span style={r}>{s?'Seg. mín':'Reps mín'}</span><Campo value={it.lo} max={s?3600:200} onCommit={v=>cambiarRutItem(i,{lo:v})} style={kg}/></label>
          <label><span style={r}>{s?'Seg. máx':'Reps máx'}</span><Campo value={it.hi} max={s?3600:200} onCommit={v=>cambiarRutItem(i,{hi:v})} style={kg}/></label>
          <label><span style={r}>Pausa (s)</span><Campo value={it.desc} max={600} onCommit={v=>cambiarRutItem(i,{desc:v})} style={kg}/></label>
        </div>
        {e?.propio&&e.m==='otro'&&<select aria-label={`Músculo de ${e.nombre}`} value="otro" onChange={x=>guardarEj({...e,m:x.target.value})} style={{width:'100%',minHeight:44,padding:'0 10px',borderRadius:12,...kg,fontSize:16,marginTop:8}}>
          <option value="otro">¿Qué músculo trabaja?</option>{Object.entries(MUSCULOS).filter(([k])=>k!=='otro').map(([k,l])=><option key={k} value={k}>{l}</option>)}
        </select>}
      </Tarjeta>);})}
    <Boton C={C} F={F} tipo="suave" style={{width:'100%',marginBottom:10}} onClick={()=>setHoja({tipo:'selector'})}>+ Agregar ejercicio</Boton>
    <Boton C={C} F={F} style={{width:'100%'}} disabled={!rut.items.length} onClick={()=>{
      const items=rut.items.map(x=>{ const lo=+x.lo||1, hi=+x.hi||lo; return {...x,series:+x.series||1,lo:Math.min(lo,hi),hi:Math.max(lo,hi),desc:+x.desc||0}; });
      if(guardarRutina({id:rut.id,nombre:rut.nombre.trim()||'Mi rutina',emoji:rut.emoji,items})) setVista('menu');
    }}>Guardar rutina</Boton>
    {rutinas.some(r=>r.id===rut.id)&&<button onClick={()=>{ if(window.confirm(`¿Borrar la rutina ${rut.nombre}? Tus entrenamientos guardados no se borran.`)){ guardarEnt(a=>({rutinas:a.rutinas.filter(x=>x.id!==rut.id)})); setVista('menu'); } }} style={{display:'block',width:'100%',minHeight:46,marginTop:6,background:'none',border:'none',color:C.accent,fontSize:13,fontWeight:700,fontFamily:F,cursor:'pointer'}}>Borrar rutina</button>}
  </>;

  /* ── Hojas ── */
  const ejH = hoja?.tipo==='ejercicio'?buscarEj(hoja.id,propios):null;
  const leida = hoja?.tipo==='pegar'?leerRutina(hoja.texto,propios):null;
  const hechas = hoja?.tipo==='fin'?setsHechos(sesion):[];
  const sinMarcar = hoja?.tipo==='fin'?sesion.items.reduce((s,x)=>s+x.s.filter(y=>!y.ok).length,0):0;
  const kcalFin = hoja?.tipo==='fin'?(hoja.kcal??kcalSesion(hoja.met,pesoKg,hoja.mins||0)):0;
  const cerrar = () => setHoja(null);
  const haceDias = (n) => { const [y,m,d]=hoy.split('-').map(Number); return dateToKey(new Date(y,m-1,d-n)); };

  return (
    <div style={{position:'fixed',inset:0,background:C.bg,zIndex:90,display:'flex',flexDirection:'column',fontFamily:F,color:C.text,colorScheme:C.bg==='#000000'?'dark':'light'}}>
      <header style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:'calc(env(safe-area-inset-top, 0px) + 8px) 12px 8px 4px',flexShrink:0}}>
        <div style={{maxWidth:480,margin:'0 auto',display:'flex',alignItems:'center',gap:4}}>
          <button className="tap" onClick={volver} style={{minWidth:80,minHeight:44,textAlign:'left',padding:'0 12px',background:'none',border:'none',color:C.accent,fontSize:15,fontWeight:700,cursor:'pointer',fontFamily:F}}>‹ Volver</button>
          <h2 style={{flex:1,minWidth:0,margin:0,fontSize:16,fontWeight:800,textAlign:'center',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{vista==='sesion'?sesion?.nombre:vista==='editor'?(rutinas.some(r=>r.id===rut?.id)?'Editar rutina':'Nueva rutina'):'Entrenamiento'}</h2>
          <span style={{minWidth:80,textAlign:'right',fontSize:15,fontWeight:800,color:VERDE,fontVariantNumeric:'tabular-nums'}}>{vista==='sesion'?reloj(seg):''}</span>
        </div>
        {vista==='menu'&&<div role="tablist" style={{maxWidth:464,margin:'4px auto 0',padding:'0 0 2px 8px',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6}}>
          {[['entrenar','Entrenar'],['ejercicios','Ejercicios'],['progreso','Progreso']].map(([k,l])=>(
            <button key={k} role="tab" aria-selected={tab===k} onClick={()=>setTab(k)} style={{minHeight:40,borderRadius:11,border:'none',background:tab===k?ROJO:C.surfaceAlt,color:tab===k?'white':C.text,fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:F}}>{l}</button>))}
        </div>}
      </header>
      <main ref={cuerpoRef} style={{flex:1,overflowY:'auto',overscrollBehavior:'contain',WebkitOverflowScrolling:'touch'}}>
        <div style={{maxWidth:480,margin:'0 auto',boxSizing:'border-box',padding:`14px 14px calc(${descanso?100:30}px + env(safe-area-inset-bottom, 0px))`}}>
          {vista==='sesion'?vistaSesion:vista==='editor'?vistaEditor:tab==='entrenar'?menuEntrenar:tab==='progreso'?menuProgreso:
            <ListaEjercicios C={C} F={F} propios={visibles} hist={hist} onTocar={e=>setHoja({tipo:'ejercicio',id:e.id})} onCrear={n=>setHoja({tipo:'crear',nombre:n})}/>}
        </div>
      </main>
      {vista==='sesion'&&descanso&&<div role="timer" aria-label={`Descanso, quedan ${resta} segundos`} style={{position:'absolute',left:0,right:0,bottom:0,background:C.surface,borderTop:`1px solid ${C.border}`,padding:'10px 14px calc(10px + env(safe-area-inset-bottom, 0px))'}}>
        <div style={{maxWidth:480,margin:'0 auto'}}>
          <div style={{height:5,borderRadius:3,background:C.surfaceAlt,overflow:'hidden',marginBottom:8}}><div style={{height:'100%',width:`${100*resta/descanso.total}%`,background:VERDE,transition:'width 1s linear'}}/></div>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{flex:1,fontSize:14,fontWeight:700}}>Descanso <span style={{fontSize:20,fontWeight:800,marginLeft:6,fontVariantNumeric:'tabular-nums'}}>{reloj(resta)}</span></span>
            <Boton C={C} F={F} tipo="borde" style={{minHeight:42}} onClick={()=>setDescanso(d=>({fin:d.fin+15000,total:d.total+15}))}>+15 s</Boton>
            <Boton C={C} F={F} tipo="borde" style={{minHeight:42}} onClick={()=>setDescanso(null)}>Saltar</Boton>
          </div>
        </div>
      </div>}

      {ejH&&<Hoja C={C} F={F} titulo={ejH.nombre} onClose={cerrar}>
        <div style={{background:C.bg,borderRadius:16,padding:'12px 0 8px',marginBottom:12}}><Cuerpo C={C} m={ejH.m} sec={ejH.sec}/></div>
        <div style={{fontSize:13,marginBottom:10}}><strong style={{color:C.accent}}>{MUSCULOS[ejH.m]}</strong>{ejH.sec?.length?<span style={{color:C.textSec}}> · ayudan {ejH.sec.map(s=>MUSCULOS[s].toLowerCase()).join(', ')}</span>:null}<span style={{color:C.textSec}}> · {EQUIPOS[ejH.eq]}</span></div>
        {ejH.tec&&<>
          <div style={{fontSize:14,fontWeight:800,marginBottom:6}}>Cómo se hace</div>
          <ol style={{margin:'0 0 10px',paddingLeft:20,fontSize:13,lineHeight:1.55}}>{ejH.tec.map(t=><li key={t}>{t}</li>)}</ol>
          <div style={{background:ROJO+'12',borderRadius:12,padding:'10px 12px',fontSize:13,lineHeight:1.45,marginBottom:10}}><strong>Evita:</strong> {ejH.error}</div>
        </>}
        {mejores[ejH.id]?.serie&&<div style={{background:C.surfaceAlt,borderRadius:12,padding:'10px 12px',fontSize:13,marginBottom:10}}>Tu mejor serie: <strong>{textoSerie(ejH.t,mejores[ejH.id].serie)}</strong>{mejores[ejH.id].rm>0?<span style={{color:C.textSec}}> · fuerza estimada {fmt(mejores[ejH.id].rm)} kg</span>:null}</div>}
        <a className="tap" href={videoUrl(ejH.nombre)} target="_blank" rel="noopener noreferrer" style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:46,borderRadius:14,border:`1.5px solid ${C.border}`,color:C.text,fontSize:14,fontWeight:700,textDecoration:'none'}}>▶ Buscar videos en YouTube</a>
        {ejH.propio&&!ejH.oculto&&<Boton C={C} F={F} tipo="borde" style={{width:'100%',marginTop:8}} onClick={()=>setHoja({tipo:'crear',ej:ejH})}>Editar</Boton>}
      </Hoja>}

      {hoja?.tipo==='selector'&&<Selector C={C} F={F} propios={visibles} hist={hist} onClose={cerrar} onCrear={n=>setHoja({tipo:'crear',nombre:n,volver:true})} onAgregar={ids=>{agregarEjs(ids);if(vista==='editor')setRut(r=>({...r,sucia:true}));setHoja(null);haptic('add');}}/>}
      {hoja?.tipo==='crear'&&<FormEjercicio C={C} F={F} inicial={hoja.ej||{nombre:hoja.nombre||''}} onClose={()=>setHoja(hoja.volver?{tipo:'selector'}:null)} onGuardar={ejCreado}
        onBorrar={hoja.ej?()=>{guardarEnt(a=>({propios:a.propios.map(x=>x.id===hoja.ej.id?{...x,oculto:true}:x)}));setHoja(null);}:null}/>}

      {hoja?.tipo==='plantilla'&&<Hoja C={C} F={F} titulo={`${hoja.p.emoji} ${hoja.p.nombre}`} onClose={cerrar}>
        <div style={{...sub,fontSize:13,marginBottom:10}}>{hoja.p.desc} {hoja.p.nivel}, {hoja.p.dias.charAt(0).toLowerCase()+hoja.p.dias.slice(1)}.</div>
        {hoja.p.items.map(itemDePlantilla).map((it,i)=>{ const e=buscarEj(it.e); return (
          <div key={it.e} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'10px 0',borderTop:i?`1px solid ${C.border}`:'none',fontSize:13}}>
            <span style={{fontWeight:700}}>{e.nombre}</span><span style={{color:C.textSec,whiteSpace:'nowrap'}}>{textoObjetivo(it,e.t)}</span>
          </div>);})}
        <div style={{...sub,margin:'8px 0 12px'}}>Elige un peso con el que termines cada serie cansado, pero con buena técnica.</div>
        <div style={{display:'flex',gap:8}}>
          <Boton C={C} F={F} style={{flex:1}} onClick={()=>{const r=copiarPlantilla(hoja.p);if(guardarRutina(r))setHoja(null);}}>Guardar en mis rutinas</Boton>
          <Boton C={C} F={F} tipo="borde" onClick={()=>empezar({...hoja.p,items:hoja.p.items.map(itemDePlantilla)})}>Empezar</Boton>
        </div>
      </Hoja>}

      {hoja?.tipo==='pegar'&&<Hoja C={C} F={F} titulo="Pegar rutina" onClose={cerrar} alto={94}>
        <div style={{...sub,fontSize:13,marginBottom:8}}>Pega el texto que tienes en WhatsApp o en tus notas, con un ejercicio por línea.</div>
        <textarea aria-label="Texto de la rutina" rows={7} value={hoja.texto} onChange={e=>setHoja({...hoja,texto:e.target.value})} placeholder={'Press banca 4x10 60kg\nJalón al pecho 3x12\nCurl con barra 3x8-12\nPlancha 3x30s'}
          style={{width:'100%',boxSizing:'border-box',padding:12,borderRadius:14,...kg,fontSize:16,lineHeight:1.45,resize:'vertical',marginBottom:10}}/>
        {leida.items.map((x,i)=>(
          <div key={i} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'8px 0',borderTop:i?`1px solid ${C.border}`:'none',fontSize:13}}>
            <span><strong>{x.ej?x.ej.nombre:x.texto}</strong>{!x.ej&&<span style={{...sub,display:'block'}}>No lo conocemos: lo creamos como tuyo</span>}</span>
            <span style={{color:C.textSec,whiteSpace:'nowrap'}}>{textoObjetivo(x,x.t)}{x.kg?` · ${fmt(x.kg,2)} kg`:''}</span>
          </div>))}
        {leida.ignoradas.length>0&&<div style={{...sub,marginTop:6}}>No entendimos: {leida.ignoradas.join(' · ')}</div>}
        <Boton C={C} F={F} disabled={!leida.items.length} style={{width:'100%',marginTop:12}} onClick={()=>usarPegada(leida)}>{leida.items.length?`Revisar rutina de ${plural(leida.items.length,'ejercicio','ejercicios')}`:'Revisar rutina'}</Boton>
      </Hoja>}

      {hoja?.tipo==='detalle'&&<Hoja C={C} F={F} titulo={hoja.h.w.nombre} onClose={cerrar}>
        <div style={{...sub,fontSize:13,marginBottom:8}}>{fechaCorta(hoja.h.date,hoy)} · {hoja.h.w.mins} min · {hoja.h.w.burn} kcal aprox.</div>
        {hoja.h.w.sets.map((x,i)=><div key={i} style={{padding:'9px 0',borderTop:i?`1px solid ${C.border}`:'none'}}>
          <div style={{fontSize:14,fontWeight:700}}>{x.n}</div><div style={{...sub,fontSize:13}}>{x.s.map(y=>textoSerie(x.t,y)).join(' · ')}</div></div>)}
        <Boton C={C} F={F} style={{width:'100%',marginTop:12}} onClick={()=>empezar({id:hoja.h.w.rutinaId||null,nombre:hoja.h.w.nombre,emoji:hoja.h.w.emoji,items:hoja.h.w.sets.map(x=>{ const r=rutinas.find(k=>k.id===hoja.h.w.rutinaId)?.items.find(k=>k.e===x.e); const rs=x.s.map(y=>y[1]); return r?{...r,series:x.s.length}:{e:x.e,series:x.s.length,lo:Math.min(...rs),hi:Math.max(...rs),desc:90}; })})}>Repetir entrenamiento</Boton>
      </Hoja>}

      {hoja?.tipo==='fin'&&<Hoja C={C} F={F} titulo="Guardar entrenamiento" onClose={cerrar}>
        <input aria-label="Nombre del entrenamiento" maxLength={40} value={hoja.nombre} onChange={e=>setHoja({...hoja,nombre:e.target.value})} style={{width:'100%',boxSizing:'border-box',minHeight:46,padding:'0 12px',borderRadius:12,...kg,fontSize:16,fontWeight:700,marginBottom:8}}/>
        <div style={{...sub,fontSize:13}}>{resumenSesion({sets:hechas})}</div>
        {sinMarcar>0&&<div style={{fontSize:13,fontWeight:700,color:C.accent,marginTop:4}}>{plural(sinMarcar,'serie sin marcar no se guardará','series sin marcar no se guardarán')}</div>}
        <div style={{fontSize:13,fontWeight:700,margin:'14px 0 6px'}}>¿Cuándo fue?</div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
          <Chip C={C} F={F} on={hoja.fecha===hoy} onClick={()=>setHoja({...hoja,fecha:hoy})}>Hoy</Chip>
          <Chip C={C} F={F} on={hoja.fecha===haceDias(1)} onClick={()=>setHoja({...hoja,fecha:haceDias(1)})}>Ayer</Chip>
          <input type="date" aria-label="Otra fecha" max={hoy} min={haceDias(365)} value={hoja.fecha} onChange={e=>{const v=e.target.value; if(v&&v<=hoy&&v>=haceDias(365))setHoja({...hoja,fecha:v});}} style={{flex:1,minWidth:130,minHeight:40,padding:'0 10px',borderRadius:12,...kg,fontSize:16}}/>
        </div>
        <div style={{fontSize:13,fontWeight:700,margin:'14px 0 6px'}}>¿Cómo estuvo?</div>
        <div role="radiogroup" aria-label="Intensidad" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6}}>
          {INTENSIDADES.map(x=><Chip key={x.id} C={C} F={F} on={hoja.met===x.met} role="radio" aria-checked={hoja.met===x.met} onClick={()=>setHoja({...hoja,met:x.met,kcal:null})}>{x.l}</Chip>)}
        </div>
        <div style={{...sub,marginTop:5}}>{INTENSIDADES.find(x=>x.met===hoja.met)?.d}</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,margin:'14px 0 6px'}}>
          <label style={{fontSize:12,fontWeight:700,color:C.textSec}}>Minutos<Campo value={hoja.mins} max={600} onCommit={v=>setHoja({...hoja,mins:v,kcal:null})} style={{...kg,marginTop:4}}/></label>
          <label style={{fontSize:12,fontWeight:700,color:C.textSec}}>Calorías aprox.<Campo value={kcalFin} max={5000} onCommit={v=>setHoja({...hoja,kcal:v})} style={{...kg,marginTop:4}}/></label>
        </div>
        <div style={{...sub,marginBottom:12}}>Las calorías son una estimación. Si tu reloj marcó otra cifra, escríbela.</div>
        <Boton C={C} F={F} tipo="verde" disabled={!(hoja.mins>0)||hoja.kcal===''} style={{width:'100%'}} onClick={terminar}>Guardar</Boton>
      </Hoja>}

      {hoja?.tipo==='listo'&&<Hoja C={C} F={F} titulo="¡Entrenamiento guardado!" onClose={cerrar}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,marginBottom:12}}>
          {[[hoja.mins,'minutos'],[numSeries(hoja.sets),'series'],volumen(hoja.sets)>0?[fmt(volumen(hoja.sets),0),'kg en total']:[hoja.sets.length,'ejercicios']].map(([v,l])=><div key={l} style={{background:C.surfaceAlt,borderRadius:14,padding:'12px 4px',textAlign:'center'}}><div style={{fontSize:20,fontWeight:800}}>{v}</div><div style={sub}>{l}</div></div>)}
        </div>
        {hoja.pr.length>0&&<div style={{background:'#F5C21A26',borderRadius:14,padding:'12px 14px',fontSize:14,marginBottom:12}}>🏆 <strong>{hoja.pr.length===1?'Nueva marca personal':'Nuevas marcas personales'}</strong><div style={{marginTop:3,fontSize:13}}>{hoja.pr.join(', ')}</div></div>}
        {hoja.puedeGuardar&&hoja.items.length>0&&<Boton C={C} F={F} tipo="suave" style={{width:'100%',marginBottom:8}} onClick={()=>{if(guardarRutina({id:nuevoId('r_'),nombre:(hoja.nombre||'').trim()||'Mi rutina',emoji:hoja.emoji||'💪',items:hoja.items}))setHoja(null);}}>Guardar como rutina</Boton>}
        <Boton C={C} F={F} style={{width:'100%'}} onClick={cerrar}>Listo</Boton>
      </Hoja>}

      {aviso&&<div role="status" style={{position:'fixed',left:'50%',bottom:'calc(110px + env(safe-area-inset-bottom, 0px))',transform:'translateX(-50%)',zIndex:99,maxWidth:'86%',background:'#1C1C1E',color:'white',border:'1px solid #48484A',padding:'11px 16px',borderRadius:13,fontSize:13,fontWeight:600,textAlign:'center'}}>{aviso}</div>}
    </div>
  );
}
