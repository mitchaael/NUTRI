import { createClient } from '@supabase/supabase-js';
 
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY;
 
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
 
export const syncProfile = async (userId, data) => {
  const { error } = await supabase.from('profiles').upsert({
    id: userId, nombre: data.nombre, perfil: data.perfil, obj: data.obj,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' });
  if (error) { if(import.meta.env.DEV) console.error('syncProfile:', error.message); return false; }
  return true;
};
 
export const syncSettings = async (userId, data) => {
  const { error } = await supabase.from('user_settings').upsert({
    id: userId, allergens: data.allergens||[], vegan_mode: data.veganMode??false,
    dark_mode: data.darkMode??false, notif_enabled: data.notifEnabled??true,
    streak: data.streak||{}, challenge21: data.challenge21||null,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' });
  if (error) { if(import.meta.env.DEV) console.error('syncSettings:', error.message); return false; }
  return true;
};
 
export const syncDay = async (userId, date, log, agua, exercises) => {
  const { error } = await supabase.from('daily_logs').upsert({
    user_id: userId, date, log: log||[], agua: agua||0, exercises: exercises||[],
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,date' });
  if (error) { if(import.meta.env.DEV) console.error('syncDay:', date, error.message); return false; }
  return true;
};
 
/* Agrega un ejercicio a un día que no es hoy. Primero lee lo que hay en la nube
   para no pisar las comidas ni los ejercicios de esa fecha. */
export const addExerciseToDay = async (userId, date, entry) => {
  const { data, error } = await supabase.from('daily_logs').select('exercises').eq('user_id', userId).eq('date', date).maybeSingle();
  if (error) return false;
  const updated_at = new Date().toISOString();
  const exercises = [...(data?.exercises||[]).filter(e=>e.uid!==entry.uid), entry];
  const r = data
    ? await supabase.from('daily_logs').update({ exercises, updated_at }).eq('user_id', userId).eq('date', date)
    : await supabase.from('daily_logs').insert({ user_id: userId, date, log: [], agua: 0, exercises, updated_at });
  if (r.error && import.meta.env.DEV) console.error('addExerciseToDay:', date, r.error.message);
  return !r.error;
};

export const syncWeight = async (userId, history) => {
  if (!history?.length) return true;
  const rows = history.filter(h=>h.w&&parseFloat(h.w)>0).map(h=>({
    user_id: userId, date: h.date||new Date().toISOString().slice(0,10),
    weight: parseFloat(h.w), updated_at: new Date().toISOString(),
  }));
  if (!rows.length) return true;
  const { error } = await supabase.from('weight_history').upsert(rows, { onConflict: 'user_id,date' });
  if (error) { if(import.meta.env.DEV) console.error('syncWeight:', error.message); return false; }
  return true;
};
 
export const restoreFromSupabase = async (userId) => {
  const [pR, sR, lR, wR] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('user_settings').select('*').eq('id', userId).maybeSingle(),
    supabase.from('daily_logs').select('*').eq('user_id', userId).order('date',{ascending:false}).limit(60),
    supabase.from('weight_history').select('*').eq('user_id', userId).order('date',{ascending:true}),
  ]);
  if (pR.error && import.meta.env.DEV)  console.error('restore/profile:', pR.error.message);
  if (sR.error && import.meta.env.DEV)  console.error('restore/settings:', sR.error.message);
  if (lR.error && import.meta.env.DEV)  console.error('restore/logs:', lR.error.message);
  if (wR.error && import.meta.env.DEV)  console.error('restore/weights:', wR.error.message);
  return {
    profile:  pR.data ?? null,
    settings: sR.data ?? null,
    logs:     lR.data ?? [],
    weights:  wR.data ?? [],
    hasErrors: !!(pR.error||sR.error||lR.error||wR.error),
  };
};
