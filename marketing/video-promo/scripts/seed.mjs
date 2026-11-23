// Genera el localStorage de un usuario invitado realista para las capturas del video.
import fs from 'fs';
const src = fs.readFileSync('C:/Users/Mitchael/Desktop/NUTRI/App.jsx', 'utf8');
const food = (id) => {
  const m = src.match(new RegExp(`\\{id:\\s*${id},[^\\n]*\\}`));
  if (!m) throw new Error('no food ' + id);
  return Function(`return (${m[0]})`)();
};
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = new Date();
const entry = (id, comida, qty = 1) => ({ ...food(id), comida, qty, uid: Math.random() + Date.now(), grams: null });

const todayLog = [
  entry(81, 'Desayuno'), entry(180, 'Desayuno'), entry(15, 'Desayuno'),
  entry(431, 'Almuerzo'),
  entry(90, 'Once'),
];
const ls = {
  onboarded: true, guestMode: true, nombre: 'Camila', accountType: 'personal',
  perfil: { peso: 64, altura: 163, edad: 28, sexo: 'F', act: '1.55', condicion: 'ninguna' },
  obj: 'bajar', comuna: 'Ñuñoa',
  streak: { days: 23, last: key(today), graceWeek: '' },
  firstLog: key(new Date(Date.now() - 40 * 864e5)),
  firstUse: key(new Date(Date.now() - 40 * 864e5)),
  nutriTourDone: true,
  ['log_' + key(today)]: todayLog,
  ['agua_' + key(today)]: 6,
};
// semana anterior con registros, para gráficos de progreso
const past = [[283, 81, 12], [285, 180, 11], [284, 81, 15], [431, 90, 13], [283, 180, 11], [284, 15, 81]];
past.forEach((ids, i) => {
  const d = new Date(Date.now() - (i + 1) * 864e5);
  ls['log_' + key(d)] = [entry(ids[1], 'Desayuno'), entry(ids[0], 'Almuerzo'), entry(ids[2], 'Once')];
  ls['agua_' + key(d)] = 5 + (i % 3);
});
ls.weightHistory = Array.from({ length: 8 }, (_, i) => ({ date: key(new Date(Date.now() - (35 - i * 5) * 864e5)), peso: +(67.2 - i * 0.45).toFixed(1) }));
fs.writeFileSync(new URL('./seed.json', import.meta.url), JSON.stringify(ls));
console.log(Object.keys(ls).length, 'keys');
