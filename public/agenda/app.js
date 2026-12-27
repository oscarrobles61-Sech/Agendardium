/* ================= utilidades ================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAYS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const DAYS_S = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MONTHS_S = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const ORDER = [1,2,3,4,5,6,0];               // semana de lunes a domingo
const pad = n => String(n).padStart(2,'0');
// Toda la agenda usa la hora de Buenos Aires, sin importar la zona horaria del dispositivo.
// atBA(ms) devuelve una fecha cuyos campos (día, hora...) son los de Buenos Aires en ese instante.
const TZ = 'America/Argentina/Buenos_Aires';
const TZ_FMT = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const atBA = ms => { const p = {}; TZ_FMT.formatToParts(new Date(ms)).forEach(x => { p[x.type] = x.value; }); return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second); };
const nowBA = () => atBA(Date.now());
const hh = h => pad(h) + ':00';
const fmt = d => d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate());
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const byName = (a, b) => (a[1].name || '').localeCompare(b[1].name || '', 'es');

const BRAND = 'Centro Finochietto';
const LOGO = '/agenda/logo.jpg';
// Especialidades, agrupadas por el tipo de sesión que dan. Piso Pélvico puede ser rehabilitación o práctica diferenciada.
const SPEC_REHAB = ['Miembro Superior', 'Miembro Inferior', 'Columna', 'Piso Pélvico', 'Neuro', 'Terapia Ocupacional', 'Psicología', 'Fonoaudiología'];
const SPEC_TRAIN = ['Gimnasio', 'Pilates', 'Terapia Cardiorrespiratoria'];
const SPEC_PRACT = ['Osteopatía', 'Vestibular', 'Nutrición', 'Evaluación Funcional', 'Piso Pélvico', 'ATM', 'RPG'];
const DEFAULT_ROLES = [...new Set([...SPEC_REHAB, ...SPEC_TRAIN, ...SPEC_PRACT])];
const DEFAULT_CFG = { days: [1,2,3,4,5], open: 7, close: 22, cap: 8, medMin: 20, sobre: 2, maxRec: 5, endReminder: 2, roles: DEFAULT_ROLES };
const ROLE_LABEL = {
  secretaria: 'Secretaría', administrador: 'Administración', coordinador: 'Coordinación', kinesiologo: 'Kinesiología', medico: 'Médico/a',
  profesor_ef: 'Prof. de Educación Física', fonoaudiologo: 'Fonoaudiología', terapista_ocupacional: 'Terapia Ocupacional',
  nutricionista: 'Nutrición', psicologo: 'Psicología'
};
// Perfiles con agenda propia, y perfiles que administran todo.
const PRO_ROLES = ['kinesiologo', 'medico', 'profesor_ef', 'fonoaudiologo', 'terapista_ocupacional', 'nutricionista', 'psicologo'];
const ADMIN_ROLES = ['secretaria', 'administrador'];
const PROFILE_OPTS = [
  ['kinesiologo', 'Kinesiólogo/a', 'su propia agenda'], ['medico', 'Médico/a', 'consultas cortas, su propia agenda'],
  ['profesor_ef', 'Profesor/a de Educación Física', 'su propia agenda'], ['fonoaudiologo', 'Fonoaudiólogo/a', 'su propia agenda'],
  ['terapista_ocupacional', 'Terapista ocupacional', 'su propia agenda'], ['nutricionista', 'Nutricionista', 'su propia agenda'],
  ['psicologo', 'Psicólogo/a', 'su propia agenda'], ['administrador', 'Administrador/a', 've y edita todo'],
  ['secretaria', 'Secretaría', 've y edita todas las agendas'], ['coordinador', 'Coordinador/a', 'publica noticias']
];
// Un usuario puede tener varios perfiles (ej. kinesiólogo y administrador). "role" queda como perfil principal.
const profilesOf = u => !u ? [] : Array.isArray(u.profiles) && u.profiles.length ? u.profiles : u.role ? [u.role] : [];
const hasRole = (u, r) => profilesOf(u).includes(r);
const isPro = u => profilesOf(u).some(r => PRO_ROLES.includes(r));
const isAdminU = u => profilesOf(u).some(r => ADMIN_ROLES.includes(r));
const isMed = u => hasRole(u, 'medico');
const roleText = u => profilesOf(u).map(r => ROLE_LABEL[r] || r).join(' · ');
const mainRole = profiles => profiles.find(r => PRO_ROLES.includes(r)) || profiles[0];

// Tipos de sesión de cada tratamiento.
const SESSION_TYPES = { rehabilitacion: 'Rehabilitación', entrenamiento: 'Entrenamiento', practica: 'Práctica diferenciada' };
const TRAINING_FREQ = { 1: '1 vez por semana', 2: '2 veces por semana', 3: '3 veces por semana', libre: 'Pase libre' };
const PRACTICES = { osteopatia: 'Osteopatía', rpg: 'RPG', evaluacion_funcional: 'Evaluación Funcional', atm: 'ATM', nutricion: 'Nutrición', vestibular: 'Vestibular', piso_pelvico: 'Piso Pélvico' };
const practiceKey = spec => Object.keys(PRACTICES).find(k => PRACTICES[k] === spec) || null;
const SPECS_BY_TYPE = { rehabilitacion: SPEC_REHAB, entrenamiento: SPEC_TRAIN, practica: SPEC_PRACT };
// Especialidades que vienen con la profesión, si el integrante no tiene ninguna cargada.
const ROLE_SPECS = { fonoaudiologo: ['Fonoaudiología'], terapista_ocupacional: ['Terapia Ocupacional'], psicologo: ['Psicología'], nutricionista: ['Nutrición'], profesor_ef: ['Gimnasio', 'Pilates'] };
const proSpecs = u => (u && u.roles && u.roles.length) ? u.roles : [...new Set(profilesOf(u).flatMap(r => ROLE_SPECS[r] || []))];
// Opciones "tipo|especialidad" que puede agendar un profesional. Sin especialidades cargadas, todas.
function sessionOptions(u) {
  const mine = proSpecs(u); const all = !mine.length; const known = new Set(DEFAULT_ROLES);
  return Object.entries(SPECS_BY_TYPE).map(([type, specs]) => {
    let list = specs.filter(sp => all || mine.includes(sp));
    if (type === 'rehabilitacion') list = list.concat(mine.filter(sp => !known.has(sp))); // especialidades propias del centro
    return [type, list];
  }).filter(([, list]) => list.length);
}
const planTypeText = pl => {
  if (!pl || !pl.type) return '';
  if (pl.type === 'entrenamiento') return (pl.spec || 'Entrenamiento') + (pl.freq ? ' · ' + TRAINING_FREQ[pl.freq] : '') + (pl.until ? ' · hasta el ' + labelDate(fmt(addDays(parse(pl.until), -1))) : '');
  if (pl.type === 'practica') return pl.spec || (pl.practice ? PRACTICES[pl.practice] : 'Práctica diferenciada');
  return 'Rehabilitación' + (pl.spec ? ' · ' + pl.spec : '');
};
// Opciones para cambiar el tipo en la ficha: "tipo|especialidad" (y "|frecuencia" en entrenamiento).
const TYPE_OPTS = [
  ...SPEC_REHAB.map(sp => ['rehabilitacion|' + sp, 'Rehabilitación · ' + sp]),
  ...SPEC_TRAIN.flatMap(sp => Object.entries(TRAINING_FREQ).map(([k, v]) => ['entrenamiento|' + sp + '|' + k, sp + ' · ' + v])),
  ...SPEC_PRACT.map(sp => ['practica|' + sp, 'Práctica diferenciada · ' + sp])
];
const typeOptValue = pl => !pl.type || !pl.spec ? '' : pl.type === 'entrenamiento' ? `entrenamiento|${pl.spec}|${pl.freq || '1'}` : pl.type + '|' + pl.spec;
function setPlanType(pl, v) {
  if (!v) return;
  const [type, spec, freq] = v.split('|');
  pl.type = type; pl.spec = spec; delete pl.freq; delete pl.practice;
  if (type === 'entrenamiento') pl.freq = freq;
  if (type === 'practica' && practiceKey(spec)) pl.practice = practiceKey(spec);
}
// Un mes desde la fecha de inicio (28/10 → 28/11). Si el mes siguiente es más corto, el último día de ese mes.
function monthAfter(date) {
  const [y, m, d] = date.split('-').map(Number);
  const last = new Date(y, m + 1, 0).getDate();
  return fmt(new Date(y, m, Math.min(d, last)));
}
const tm = (h, m) => pad(h) + ':' + pad(m || 0);
// Borradores de turnos: lo que se tipea al agendar queda guardado en este navegador (por persona, profesional y
// horario) hasta confirmar el turno o descartarlo. No es un turno: no ocupa lugar ni lo ven los demás.
// Franjas plegadas de la agenda (por profesional), recordadas en este navegador.
const Folds = (() => {
  let set = new Set(); try { set = new Set(JSON.parse(localStorage.getItem('agenda_franjas_plegadas') || '[]')); } catch (e) {}
  return {
    has: k => set.has(k),
    toggle(k) { if (set.has(k)) set.delete(k); else set.add(k); try { localStorage.setItem('agenda_franjas_plegadas', JSON.stringify([...set])); } catch (e) {} }
  };
})();
const DRAFT_KEY = 'agenda_borradores_v1';
const Drafts = {
  all() {
    let a = {}; try { a = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') || {}; } catch (e) {}
    const today = fmt(nowBA()); // los de días pasados se descartan solos
    for (const k of Object.keys(a)) if ((k.split('|')[2] || '').slice(0, 10) < today) delete a[k];
    return a;
  },
  key: (proId, date, h, m) => [S.me, proId, slotKey(date, h, m)].join('|'),
  get(k) { return this.all()[k] || null; },
  set(k, v) { const a = this.all(); if (v) a[k] = v; else delete a[k]; try { localStorage.setItem(DRAFT_KEY, JSON.stringify(a)); } catch (e) {} }
};
const slotKey = (date, h, m) => m == null ? date + '_' + h : date + '_' + h + '_' + m;

/* ================= almacenamiento ================= */
const Store = (() => {
  let db = null, mode = 'local';
  const agRev = new WeakMap(), agNew = {};
  const L = { cfg: null, users: {}, agenda: {}, patients: {}, billing: {}, news: {}, backups: {}, meta: {} };
  const listeners = new Set();
  try { const raw = localStorage.getItem('kine_local_v1'); if (raw) Object.assign(L, JSON.parse(raw)); } catch (e) {}
  const persist = () => { try { localStorage.setItem('kine_local_v1', JSON.stringify(L)); } catch (e) {} };
  const notify = () => listeners.forEach(f => f());
  const onLocal = f => { listeners.add(f); setTimeout(f, 0); return () => listeners.delete(f); };
  return {
    async init() {
      try { if (window.NeonDB) db = await window.NeonDB.connect(); } catch (e) { db = null; }
      mode = db ? 'db' : 'local';
      return mode;
    },
    get mode() { return mode; },
    // Con base de datos, el ingreso y los permisos los maneja el servidor.
    get auth() { return db && window.NeonDB ? window.NeonDB.auth : null; },
    stopAll() { if (db && window.NeonDB) window.NeonDB.stopAll(); },
    watchCfg(cb) {
      if (db) return db.doc('config/main').onSnapshot(s => cb(s.exists ? clone(s.data()) : null), e => console.error(e));
      return onLocal(() => cb(clone(L.cfg)));
    },
    watchUsers(cb) {
      if (db) return db.collection('users').onSnapshot(s => { const o = {}; s.docs.forEach(d => o[d.id] = clone(d.data())); cb(o); }, e => console.error(e));
      return onLocal(() => cb(clone(L.users)));
    },
    watchAgenda(week, proId, cb) {
      if (db) {
        let q = db.collection('agenda').where('week', '==', week);
        if (proId) q = q.where('proId', '==', proId);
        return q.onSnapshot(s => { const o = {}; s.docs.forEach(d => o[d.id] = clone(d.data())); cb(o); }, e => console.error(e));
      }
      return onLocal(() => {
        const o = {};
        Object.entries(L.agenda).forEach(([id, d]) => { if (d.week === week && (!proId || d.proId === proId)) o[id] = clone(d); });
        cb(o);
      });
    },
    async setCfg(d) { if (db) return db.doc('config/main').set(d); L.cfg = clone(d); persist(); notify(); },
    async setUser(id, d) { if (db) return db.doc('users/' + id).set(d); L.users[id] = clone(d); persist(); notify(); },
    async delUser(id) { if (db) return db.doc('users/' + id).delete(); delete L.users[id]; persist(); notify(); },
    watchPatients(cb) {
      if (db) return db.collection('patients').onSnapshot(s => { const o = {}; s.docs.forEach(d => o[d.id] = clone(d.data())); cb(o); }, e => console.error(e));
      return onLocal(() => cb(clone(L.patients)));
    },
    async getPatient(id) {
      if (db) { const s = await db.doc('patients/' + id).get(); return s.exists ? clone(s.data()) : null; }
      return clone(L.patients[id] || null);
    },
    async setPatient(id, d) { if (db) return db.doc('patients/' + id).set(d); L.patients[id] = clone(d); persist(); notify(); },
    async delPatient(id) { if (db) return db.doc('patients/' + id).delete(); delete L.patients[id]; persist(); notify(); },
    watchNews(cb) {
      if (db) return db.collection('news').limit(500).onSnapshot(sn => { const o = {}; sn.docs.forEach(d => o[d.id] = clone(d.data())); cb(o); }, e => console.error(e));
      return onLocal(() => cb(clone(L.news || {})));
    },
    async setNews(id, d) { if (db) return db.doc('news/' + id).set(d); L.news = L.news || {}; L.news[id] = clone(d); persist(); notify(); },
    async delNews(id) { if (db) return db.doc('news/' + id).delete(); if (L.news) delete L.news[id]; persist(); notify(); },
    async dump() {
      const out = { v: 1, at: Date.now(), cfg: null, users: {}, patients: {}, agenda: {}, billing: {}, news: {} };
      if (db) {
        const c = await db.doc('config/main').get(); out.cfg = c.exists ? clone(c.data()) : null;
        for (const col of ['users', 'patients', 'agenda', 'billing', 'news']) {
          const sn = await db.collection(col).limit(1000).get();
          sn.docs.forEach(d => { out[col][d.id] = clone(d.data()); });
          if (sn.docs.length >= 1000) (out.truncated = out.truncated || []).push(col);
        }
      } else { out.cfg = clone(L.cfg); ['users', 'patients', 'agenda', 'billing', 'news'].forEach(c => { out[c] = clone(L[c] || {}); }); }
      return out;
    },
    async restoreAll(d) {
      if (db) {
        const w = async fn => { try { await fn(); } catch (e) { if (e && e.code === 'resource_exhausted') { await new Promise(r => setTimeout(r, 900)); await fn(); } else throw e; } };
        if (d.cfg) await w(() => db.doc('config/main').set(d.cfg));
        for (const col of ['users', 'patients', 'agenda', 'billing', 'news']) {
          const cur = await db.collection(col).limit(1000).get(); const keep = d[col] || {};
          for (const x of cur.docs) if (!(x.id in keep)) await w(() => db.doc(col + '/' + x.id).delete());
          for (const [id, data] of Object.entries(keep)) await w(() => db.doc(col + '/' + id).set(data));
        }
      } else { L.cfg = clone(d.cfg); ['users', 'patients', 'agenda', 'billing', 'news'].forEach(c => { L[c] = clone(d[c] || {}); }); persist(); notify(); }
    },
    async bkList() {
      if (db) { const sn = await db.collection('backupidx').orderBy('at', 'desc').limit(60).get(); return sn.docs.map(d => clone(d.data())); }
      return Object.values(L.backups || {}).map(b => clone(b.meta)).sort((a, b) => b.at - a.at);
    },
    async bkPut(meta, chunks) {
      if (db) {
        for (let i = 0; i < chunks.length; i++) await db.doc('backups/' + meta.id + '-' + i).set({ bid: meta.id, i, d: chunks[i] });
        await db.doc('backupidx/' + meta.id).set(meta); await db.doc('meta/lastbackup').set({ at: meta.at, id: meta.id });
      } else { L.backups = L.backups || {}; L.backups[meta.id] = { meta, chunks }; L.meta = { at: meta.at }; persist(); }
    },
    async bkGet(meta) {
      if (db) { let s = ''; for (let i = 0; i < meta.n; i++) { const x = await db.doc('backups/' + meta.id + '-' + i).get(); if (!x.exists) throw new Error('falta una parte de la copia'); s += x.data().d; } return s; }
      return ((L.backups || {})[meta.id] || { chunks: [] }).chunks.join('');
    },
    async bkDel(meta) {
      if (db) { for (let i = 0; i < meta.n; i++) await db.doc('backups/' + meta.id + '-' + i).delete(); await db.doc('backupidx/' + meta.id).delete(); }
      else { if (L.backups) delete L.backups[meta.id]; persist(); }
    },
    async bkLast() {
      if (db) { const x = await db.doc('meta/lastbackup').get(); return x.exists ? clone(x.data()) : null; }
      return L.meta && L.meta.at ? clone(L.meta) : null;
    },
    async bkLock(holder) { if (db) { const r = await db.doc('meta/backuplock').acquire({ holder, ttlMs: 120000 }); return !!r.acquired; } return true; },
    async getBilling(id) {
      if (db) { const s = await db.doc('billing/' + id).get(); return s.exists ? clone(s.data()) : null; }
      return clone((L.billing || {})[id] || null);
    },
    async setBilling(id, d) { if (db) return db.doc('billing/' + id).set(d); L.billing = L.billing || {}; L.billing[id] = clone(d); persist(); notify(); },
    // Agenda con control de escritura simultánea: cada semana leída recuerda su revisión (pegada al objeto que se
    // devuelve) y al guardar ese mismo objeto se manda. Si otra persona guardó esa semana en el medio, el servidor
    // rechaza (409) en vez de pisar sus turnos; la vista se actualiza sola y se avisa para volver a intentar
    // (al reintentar, la acción vuelve a leer la semana). Una semana nueva (leída vacía) solo se crea si sigue vacía.
    async getAgenda(id) {
      if (db) {
        const s = await db.doc('agenda/' + id).get();
        if (!s.exists) { agNew[id] = s.rev || 0; return null; }
        const d = clone(s.data()); agRev.set(d, s.rev || 0); return d;
      }
      return clone(L.agenda[id] || null);
    },
    async setAgenda(id, d) {
      if (db) {
        const ifRev = agRev.has(d) ? agRev.get(d) : (agNew[id] || 0);
        try { const r = await db.doc('agenda/' + id).set(d, { ifRev }); agRev.set(d, (r && r.rev) || 0); delete agNew[id]; return; }
        catch (e) { if (e && e.status === 409) conflictToast(e.message); throw e; }
      }
      L.agenda[id] = clone(d); persist(); notify();
    },
    // Varias semanas en un solo pedido: { id: semana o null }. Cada una recuerda su revisión, igual que getAgenda.
    async getAgendas(ids) {
      const out = {};
      if (!ids.length) return out;
      if (db) {
        for (const s of await db.getMany('agenda', ids)) {
          if (!s.exists) { agNew[s.id] = s.rev || 0; out[s.id] = null; continue; }
          const d = clone(s.data()); agRev.set(d, s.rev || 0); out[s.id] = d;
        }
        return out;
      }
      ids.forEach(id => { out[id] = clone(L.agenda[id] || null); });
      return out;
    },
    // Copia de una semana leída, para modificarla, que conserva la revisión con que se leyó.
    forkAgenda(d) { const c = clone(d); if (agRev.has(d)) agRev.set(c, agRev.get(d)); return c; },
    // Guarda juntas semanas de agenda y fichas de pacientes ([{ c: 'agenda'|'patients', id, d }]), en una sola
    // transacción: se guarda todo o nada. Las semanas llevan su revisión como en setAgenda (409 si alguien guardó en el medio).
    async saveMany(list, opts) {
      if (db) {
        const writes = list.map(w => w.c === 'agenda' ? { col: 'agenda', id: w.id, data: w.d, ifRev: agRev.has(w.d) ? agRev.get(w.d) : (agNew[w.id] || 0) } : { col: w.c, id: w.id, data: w.d });
        let revs;
        try { revs = await db.batch(writes); }
        catch (e) { if (e && e.status === 409 && !(opts && opts.silent)) conflictToast(e.message); throw e; }
        list.forEach((w, i) => { if (w.c === 'agenda') { agRev.set(w.d, revs[i] || 0); delete agNew[w.id]; } });
        return;
      }
      list.forEach(w => { if (w.c === 'agenda') L.agenda[w.id] = clone(w.d); else if (w.c === 'patients') L.patients[w.id] = clone(w.d); });
      persist(); notify();
    }
  };
})();

// Acceso directo a la base, sin pasar por "deshacer" (lo usa la renumeración de fondo de las sesiones).
const StoreRaw = { getAgendas: Store.getAgendas, saveMany: Store.saveMany, getPatient: Store.getPatient };
// Campos de numeración que se guardan en cada sesión (ver "numeración de sesiones").
const NUM_FIELDS = ['n', 'f', 'last', 'nv'];

/* ================= deshacer (cada usuario deshace solo lo suyo) ================= */
// Cada escritura sobre agenda, fichas o registro mensual guarda la diferencia exacta que produjo (qué turnos o campos
// cambiaron). Al deshacer se aplica la inversa sobre el documento ACTUAL, y solo en lo que sigue igual a como quedó
// después de la acción: si otra persona tocó ese mismo dato, no se pisa. Así lo que hicieron los demás no se ve afectado.
// La pila es por usuario y se guarda en este navegador.
const Undo = (() => {
  const MAX = 30, TTL = 7 * 864e5, SNAP_MS = 60000;
  const DELTA = ['placed', 'recUsed'];             // contadores: se corrigen sumando la diferencia, no pisando
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const canon = v => Array.isArray(v) ? v.map(canon) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k] != null).map(k => [k, canon(v[k])])) : v === undefined ? null : v;
  const eq = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
  // La numeración de las sesiones (n, f, last, nv) se recalcula sola: no impide deshacer un turno agregado.
  const unNum = x => { if (!isObj(x)) return x; const c = Object.assign({}, x); NUM_FIELDS.forEach(k => delete c[k]); return c; };
  const idArr = a => a.every(x => isObj(x) && x.id != null);
  const simple = a => a.every(x => x == null || typeof x !== 'object');
  const LABELS = { agenda: 'Cambio en la agenda', patients: 'Cambio en la ficha del paciente', billing: 'Cambio en el registro mensual' };
  const KEY = () => 'agenda_deshacer_v1:' + S.me;
  let cur = null, busy = false; const snaps = {}; const listeners = new Set(); const beforeCommit = new Set();

  /* ---- diferencia entre dos versiones de un documento: lista de operaciones {p: ruta, b: antes, a: después} ---- */
  function diff(a, b, path, ops) {
    if (eq(a, b)) return;
    if ((a == null || Array.isArray(a)) && (b == null || Array.isArray(b))) {
      const A = a || [], B = b || [];
      if (idArr(A) && idArr(B)) {                  // listas de turnos, notas, bloqueos: se comparan por id
        const inB = new Map(B.map(x => [x.id, x])), inA = new Set(A.map(x => x.id));
        A.forEach((x, i) => { const y = inB.get(x.id); if (y === undefined) ops.push({ p: [...path, { id: x.id }], b: x, i }); else diff(x, y, [...path, { id: x.id }], ops); });
        B.forEach(y => { if (!inA.has(y.id)) ops.push({ p: [...path, { id: y.id }], a: y }); });
        return;
      }
      if (simple(A) && simple(B)) {                // listas de valores sueltos (profesionales del paciente)
        const sa = new Set(A.map(x => JSON.stringify(x))), sb = new Set(B.map(x => JSON.stringify(x)));
        A.forEach(x => { if (!sb.has(JSON.stringify(x))) ops.push({ p: [...path, { v: x }], b: x }); });
        B.forEach(y => { if (!sa.has(JSON.stringify(y))) ops.push({ p: [...path, { v: y }], a: y }); });
        return;
      }
    }
    if (isObj(a) && isObj(b)) {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (!path.length && k === 'updated') continue; diff(a[k], b[k], [...path, k], ops); }
      return;
    }
    ops.push({ p: path, b: a == null ? undefined : a, a: b == null ? undefined : b });
  }
  function docChange(before, after) {
    if (before == null && after == null) return null;
    if (after == null) return { k: 'del', before };
    let base = null;
    if (before == null) {
      if (after.week && after.proId) base = { week: after.week, proId: after.proId, slots: {} };
      else if (after.proId && after.month) base = { proId: after.proId, month: after.month };
      else return { k: 'new', after };
    }
    const ops = []; diff(base || before, after, [], ops);
    return ops.length ? Object.assign({ k: 'ops', ops }, base ? { base } : {}) : null;
  }

  /* ---- aplicar la inversa de una operación sobre el documento actual ---- */
  function applyOp(doc, op) {
    let t = doc; const P = op.p;
    for (let i = 0; i < P.length - 1; i++) {
      const s = P[i], nx = P[i + 1];
      if (typeof s === 'string') {
        if (!isObj(t)) return false;
        if (t[s] == null) { if (op.b === undefined) return false; t[s] = typeof nx === 'string' ? {} : []; }
        t = t[s];
      } else if (s.id !== undefined) {
        if (!Array.isArray(t)) return false;
        t = t.find(x => x && x.id === s.id); if (!t) return false;
      } else return false;
    }
    const last = P[P.length - 1];
    if (typeof last === 'string') {
      if (!isObj(t)) return false;
      const v = t[last];
      if (!eq(v, op.a)) {
        if (DELTA.includes(last) && typeof op.a === 'number' && typeof op.b === 'number' && typeof v === 'number') { t[last] = Math.max(0, v + op.b - op.a); return true; }
        return false;
      }
      if (op.b === undefined) delete t[last]; else t[last] = clone(op.b);
      return true;
    }
    if (!Array.isArray(t)) return false;
    const idx = last.id !== undefined ? t.findIndex(x => x && x.id === last.id) : t.findIndex(x => eq(x, last.v));
    if (op.a === undefined) {                       // se había quitado: se vuelve a poner
      if (idx >= 0) return false;
      t.splice(Math.min(op.i == null ? t.length : op.i, t.length), 0, clone(op.b)); return true;
    }
    if (idx < 0 || op.b !== undefined || !eq(unNum(t[idx]), unNum(op.a))) return false;
    t.splice(idx, 1); return true;                  // se había agregado: se quita
  }

  const RAW = {};
  async function applyWrite(w) {
    const raw = RAW[w.c]; const doc0 = await raw.get(w.d);
    if (w.k === 'del') { if (doc0 != null) return [0, 1]; await raw.set(w.d, w.before); return [1, 0]; }
    if (w.k === 'new') { if (doc0 == null) return [0, 0]; if (!raw.del || !eq(doc0, w.after)) return [0, 1]; await raw.del(w.d); return [1, 0]; }
    const doc = doc0 || (w.base && clone(w.base)); if (!doc) return [0, w.ops.length];
    let ok = 0, skip = 0;
    for (const op of w.ops.slice().reverse()) { if (applyOp(doc, op)) ok++; else skip++; }
    if (!ok) return [0, skip];
    if (isObj(doc.slots)) Object.keys(doc.slots).forEach(k => { if (Array.isArray(doc.slots[k]) && !doc.slots[k].length) delete doc.slots[k]; });
    if (w.c === 'patients') doc.updated = Date.now();
    await raw.set(w.d, doc);
    return [ok, skip];
  }

  /* ---- pila por usuario ---- */
  const load = () => { try { return (JSON.parse(localStorage.getItem(KEY()) || '[]') || []).filter(g => Date.now() - g.at < TTL); } catch (e) { return []; } };
  function save(st) {
    for (;;) { try { localStorage.setItem(KEY(), JSON.stringify(st)); break; } catch (e) { if (st.length <= 1) break; st.shift(); } }
    listeners.forEach(f => f());
  }
  function commit(g) { if (!g.w.length || !S.me) return; const st = load(); st.push({ id: uid(), l: g.l, at: Date.now(), w: g.w }); save(st.slice(-MAX)); }
  function record(col, id, before, after) {
    const ch = docChange(before, after); if (!ch) return;
    const w = Object.assign({ c: col, d: id }, ch);
    if (cur) cur.w.push(w); else commit({ l: LABELS[col], w: [w] });
  }

  /* ---- enganche a Store: lecturas toman una foto, escrituras guardan la diferencia ---- */
  function hook(col, getN, setN, delN) {
    const rawGet = Store[getN], rawSet = Store[setN], rawDel = delN ? Store[delN] : null;
    const key = id => col + '/' + id;
    RAW[col] = { get: rawGet, set: rawSet, del: rawDel };
    Store[getN] = async id => { const d = await rawGet(id); snaps[key(id)] = { d: clone(d), t: Date.now() }; return d; };
    Store[setN] = async (id, d) => {
      if (busy) return rawSet(id, d);
      const s = snaps[key(id)]; const before = s && Date.now() - s.t < SNAP_MS ? s.d : await rawGet(id);
      const r = await rawSet(id, d); snaps[key(id)] = { d: clone(d), t: Date.now() };
      record(col, id, before, clone(d)); return r;
    };
    if (rawDel) Store[delN] = async id => {
      if (busy) return rawDel(id);
      const before = await rawGet(id); const r = await rawDel(id); delete snaps[key(id)];
      record(col, id, before, null); return r;
    };
  }
  hook('agenda', 'getAgenda', 'setAgenda');
  hook('patients', 'getPatient', 'setPatient', 'delPatient');
  hook('billing', 'getBilling', 'setBilling');
  // Lecturas y guardados de a varios: misma foto y mismo registro de diferencias que de a uno.
  {
    const rawGets = Store.getAgendas, rawMany = Store.saveMany;
    Store.getAgendas = async ids => { const r = await rawGets(ids); const t = Date.now(); ids.forEach(id => { snaps['agenda/' + id] = { d: clone(r[id]), t }; }); return r; };
    Store.saveMany = async list => {
      if (busy) return rawMany(list);
      const before = await Promise.all(list.map(w => { const s = snaps[w.c + '/' + w.id]; return s && Date.now() - s.t < SNAP_MS ? s.d : RAW[w.c].get(w.id); }));
      const r = await rawMany(list); const t = Date.now();
      list.forEach((w, i) => { snaps[w.c + '/' + w.id] = { d: clone(w.d), t }; record(w.c, w.id, before[i], clone(w.d)); });
      return r;
    };
  }


  return {
    // Agrupa todo lo que escribe una acción del usuario en un solo paso de "deshacer".
    run(label, fn) {
      if (cur) return fn();
      const g = cur = { l: typeof label === 'function' ? label() : label, w: [] };
      // Antes de cerrar el paso se corren los ajustes que dependen de lo escrito (renumerar sesiones), así entran en el mismo "deshacer".
      const before = async () => { for (const h of beforeCommit) { try { await h(); } catch (e) { console.error(e); } } };
      return Promise.resolve().then(fn).finally(() => before().finally(() => { cur = null; commit(g); }));
    },
    onBeforeCommit(f) { beforeCommit.add(f); },
    active: () => !!cur,
    wrap(label, fn) { return function (...a) { return Undo.run(typeof label === 'function' ? () => label(...a) : label, () => fn.apply(this, a)); }; },
    peek() { const st = load(); return st.length ? st[st.length - 1] : null; },
    count: () => load().length,
    onChange(f) { listeners.add(f); return () => listeners.delete(f); },
    // Deshace la última acción de este usuario. Devuelve { label, ok, skipped }.
    async undo() {
      const g = this.peek(); if (!g) return null;
      let ok = 0, skipped = 0; busy = true;
      try { for (const w of g.w.slice().reverse()) { const [o, s] = await applyWrite(w); ok += o; skipped += s; } }
      finally { busy = false; }
      save(load().filter(x => x.id !== g.id));
      return { label: g.l, ok, skipped, writes: g.w };
    }
  };
})();


/* ================= numeración de sesiones ================= */
// El número de sesión no queda fijo: sale del orden por fecha y hora de las sesiones del tratamiento.
// Llevan número solo las que se hacen o se van a hacer (pendientes y realizadas, recuperos y sobreturnos incluidos).
// Las faltas no ocupan número: se cuentan aparte (f = falta 1, 2, …; una falta recuperada sigue contando como falta).
// Las canceladas no ocupan número ni cuentan como falta. 'last' marca la última sesión con número; nv = versión.
// Cada vez que una acción agrega, saca, mueve o cambia el estado de una sesión, al terminar se renumera su tratamiento
// (dentro del mismo paso de "deshacer"). Los tratamientos cargados antes se renumeran solos en segundo plano.
const numCat = p => { const st = p.status || 'prog'; return st === 'prog' || st === 'asist' ? 'N' : st === 'falto' || st === 'rec-done' ? 'F' : 'C'; };
// Semanas donde buscar las sesiones de un tratamiento (con margen: una sesión pudo moverse antes del inicio o después del final).
function planWeeks(pl) {
  const today = todayStr();
  const from = [pl.start || '', pl.created ? fmt(atBA(pl.created)) : ''].filter(Boolean).sort()[0] || today;
  const to = [pl.lastDate || '', today, pl.until || '', from].sort().pop();
  const weeks = []; for (let d = addDays(mondayOf(parse(from)), -35); fmt(d) <= fmt(addDays(parse(to), 35)); d = addDays(d, 7)) weeks.push(fmt(d));
  return weeks;
}
// Ordena las sesiones de un tratamiento ([{ date, h, m, p }]) y calcula su numeración. Devuelve el resumen.
function numberSessions(list) {
  list.sort((a, b) => a.date.localeCompare(b.date) || a.h - b.h || (a.m || 0) - (b.m || 0) || (a.p.n || 0) - (b.p.n || 0) || String(a.p.id).localeCompare(String(b.p.id)));
  let n = 0, f = 0, fRec = 0, cx = 0;
  list.forEach(x => { const c = numCat(x.p); x.want = { n: null, f: null };
    if (c === 'N') x.want.n = ++n; else if (c === 'F') { x.want.f = ++f; if (x.p.status === 'rec-done') fRec++; } else cx++; });
  for (let i = list.length - 1; i >= 0; i--) if (list[i].want.n) { list[i].want.last = true; break; }
  return { done: n, faltas: f, faltasRec: fRec, cancel: cx };
}
const Renum = (() => {
  const sigs = {}; const pending = new Set(); let timer = null;
  const sigOf = doc => { const m = new Map();
    Object.entries((doc && doc.slots) || {}).forEach(([k, arr]) => (arr || []).forEach(p => { if (p && p.pid && p.tid) m.set(p.id, p.pid + '|' + p.tid + '|' + k + '|' + numCat(p)); }));
    return m; };
  const pk = s => s.split('|').slice(0, 2).join('|');
  const seen = (id, doc) => { sigs[id] = sigOf(doc); };
  // Compara la semana guardada con como se leyó: los tratamientos con sesiones nuevas, quitadas, movidas o que pasaron a falta/cancelada.
  function wrote(id, doc) {
    const old = sigs[id], nw = sigOf(doc); sigs[id] = nw;
    if (!old) { nw.forEach(s => pending.add(pk(s))); }
    else { nw.forEach((s, e) => { const o = old.get(e); if (o !== s) { pending.add(pk(s)); if (o) pending.add(pk(o)); } }); old.forEach((s, e) => { if (!nw.has(e)) pending.add(pk(s)); }); }
    if (pending.size && !Undo.active()) { clearTimeout(timer); timer = setTimeout(() => Undo.run('Renumerar sesiones', flush), 300); }
  }
  // Renumera un tratamiento. raw: sin pasar por "deshacer" y sin avisos de conflicto (para lo que corre de fondo).
  async function plan(pid, tid, raw) {
    const pt = await (raw ? StoreRaw : Store).getPatient(pid);
    const pl = pt && pt.plans && pt.plans[tid]; if (!pl || !pl.proId || !canEditAgenda(pl.proId)) return 0;
    const ids = planWeeks(pl).map(wk => wk + '_' + pl.proId);
    const docs = await (raw ? StoreRaw.getAgendas(ids) : Store.getAgendas(ids));
    const list = [];
    ids.forEach(id => { const doc = docs[id]; if (!doc || !doc.slots) return;
      Object.entries(doc.slots).forEach(([k, arr]) => (arr || []).forEach(p => { if (p.pid === pid && p.tid === tid) { const q = k.split('_'); list.push({ id, date: q[0], h: +q[1], m: q[2] != null ? +q[2] : null, p }); } })); });
    numberSessions(list);
    const dirty = new Set();
    list.forEach(x => { const p = x.p, w = x.want; let ch = false;
      const set = (k, v) => { if (v == null || v === false) { if (k in p) { delete p[k]; ch = true; } } else if (p[k] !== v) { p[k] = v; ch = true; } };
      set('n', w.n); set('f', w.f); set('last', !!w.last); set('nv', 1);
      if (ch) dirty.add(x.id); });
    if (!dirty.size) return 0;
    const writes = [...dirty].map(id => ({ c: 'agenda', id, d: docs[id] }));
    for (let i = 0; i < writes.length; i += 60) {             // el servidor acepta hasta 60 escrituras por pedido
      const part = writes.slice(i, i + 60);
      if (raw) await StoreRaw.saveMany(part, { silent: true }); else await Store.saveMany(part);
    }
    return dirty.size;
  }
  async function flush() {
    while (pending.size) {
      const k = pending.values().next().value; pending.delete(k);
      const [pid, tid] = k.split('|');
      try { await plan(pid, tid, false); } catch (e) { console.error('renumerar', k, e); }
    }
  }
  Undo.onBeforeCommit(flush);
  // Lecturas: se recuerda cómo estaba cada semana. Escrituras: se anotan los tratamientos afectados.
  const g1 = Store.getAgenda, g2 = Store.getAgendas, s1 = Store.setAgenda, s2 = Store.saveMany;
  Store.getAgenda = async id => { const d = await g1(id); seen(id, d); return d; };
  Store.getAgendas = async ids => { const r = await g2(ids); ids.forEach(id => seen(id, r[id])); return r; };
  Store.setAgenda = async (id, d) => { const r = await s1(id, d); wrote(id, d); return r; };
  Store.saveMany = async (list, opts) => { const r = await s2(list, opts); list.forEach(w => { if (w.c === 'agenda') wrote(w.id, w.d); }); return r; };

  // Después de deshacer: se renumeran (de fondo) los tratamientos de las sesiones que tocó lo deshecho.
  async function afterUndo(writes) {
    const keys = new Set(); const add = p => { if (p && p.pid && p.tid) keys.add(p.pid + '|' + p.tid); };
    const ids = [];
    (writes || []).forEach(w => { if (w.c !== 'agenda') return; ids.push(w.d);
      if (w.k === 'del' || w.k === 'new') Object.values(((w.before || w.after) || {}).slots || {}).forEach(a => (a || []).forEach(add));
      else (w.ops || []).forEach(op => { add(op.a); add(op.b); }); });
    if (ids.length) {                                   // cambios de estado: el tratamiento se busca por la sesión
      const docs = await StoreRaw.getAgendas([...new Set(ids)]);
      const eids = new Set(); (writes || []).forEach(w => (w.ops || []).forEach(op => (op.p || []).forEach(s => { if (s && s.id != null) eids.add(s.id); })));
      Object.values(docs).forEach(doc => Object.values((doc && doc.slots) || {}).forEach(a => (a || []).forEach(p => { if (eids.has(p.id)) add(p); })));
    }
    for (const k of keys) { const [pid, tid] = k.split('|'); try { await plan(pid, tid, true); } catch (e) { console.error('renumerar', k, e); } }
  }
  // Tratamientos cargados antes de la numeración por fecha: se renumeran una vez por navegador, de a uno y de fondo.
  let migrating = false;
  async function migrate() {
    if (migrating || !S.me) return; migrating = true;
    const KEY = 'agenda_renum_v1';
    let done = {}; try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    try {
      const todo = [];
      Object.entries(S.patients).forEach(([pid, pt]) => Object.entries((pt && pt.plans) || {}).forEach(([tid, pl]) => {
        if (pl && pl.proId && canEditAgenda(pl.proId) && !done[pid + '|' + tid]) todo.push([pid, tid, pl.lastDate || pl.start || '']); }));
      todo.sort((a, b) => b[2].localeCompare(a[2]));     // primero los más recientes
      let ch = 0;
      for (const [pid, tid] of todo) {
        if (!S.me) break;
        try { ch += await plan(pid, tid, true); done[pid + '|' + tid] = 1; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} }
        catch (e) { console.error('renumerar', pid, tid, e); }
        await new Promise(r => setTimeout(r, 150));
      }
      if (ch && S.tab === 'agenda') renderView(true);
    } finally { migrating = false; }
  }
  return { flush, plan, afterUndo, migrate };
})();

/* ================= estado ================= */
const S = {
  auth: null,
  cfg: DEFAULT_CFG, users: {}, agenda: {}, patients: {}, news: {}, sel: null, hpro: null, q: '', pf: 'all', recover: null, moving: null, pm: fmt(nowBA()).slice(0, 7), ppro: null, pview: 'month', openPat: {}, openSess: {}, fullWeek: false, month: fmt(nowBA()).slice(0, 7), mdet: false, me: null, tab: 'home',
  week: fmt(mondayOf(nowBA())), proId: null, mobDay: null, roleFilter: '*', hourFilter: null,
  ready: { cfg: false, users: false }, sig: ''
};
let M = null;                 // turno abierto en el modal
let unsubAg = null, agKey = '', unsubPat = null, unsubNews = null;
const app = $('#app');
const isSec = () => isAdminU(S.users[S.me]);
const canEditAgenda = proId => isSec() || proId === S.me;
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const occupies = p => p.status !== 'falto' && p.status !== 'rec-done' && p.status !== 'cancel';
const pat = p => (p && p.pid && S.patients[p.pid]) || null;
const pname = p => (pat(p) && pat(p).name) || p.name;
const planOf = p => { const pt = pat(p); return (pt && pt.plans && p.tid && pt.plans[p.tid]) || null; };
const planActive = (pt, proId) => Object.entries(pt.plans || {}).filter(([, pl]) => pl.status === 'activo' && (!proId || pl.proId === proId)).sort((a, b) => (b[1].created || 0) - (a[1].created || 0));
const planAll = pt => Object.entries(pt.plans || {}).sort((a, b) => (b[1].created || 0) - (a[1].created || 0));
const canEditPatient = p => isSec() || (p.pros || []).includes(S.me);
const visiblePatients = () => Object.entries(S.patients).filter(([, p]) => canEditPatient(p)).sort(byName);
const labelDate = date => { const d = parse(date); return `${DAYS_S[d.getDay()]} ${d.getDate()} ${MONTHS_S[d.getMonth()]}`; };
// Semanas a recorrer para ubicar n sesiones (con margen para feriados y turnos completos).
const weeksFor = (n, days) => Math.max(80, Math.ceil(n / Math.max(1, days.length)) * 2 + 10);
function* candidates(startDate, days, maxWeeks) {
  const mon = mondayOf(parse(startDate));
  for (let w = 0; w < maxWeeks; w++) {
    const wm = addDays(mon, 7 * w);
    for (const d of ORDER) { if (!days.includes(d)) continue; const date = fmt(addDays(wm, ORDER.indexOf(d))); if (date >= startDate && !isClosed(date)) yield { d, date }; }
  }
}
// Días definidos de un tratamiento (esquema guardado en pl.pat), de lunes a domingo.
const planDays = pl => (pl && pl.pat) ? ORDER.filter(d => pl.pat[d]) : [];
// Hora de un día del esquema del tratamiento; si el día no está en el esquema, la hora de respaldo.
const patHour = (pl, d, fb, med) => { const o = pl && pl.pat && pl.pat[d]; return o ? { h: o.h, m: med ? (o.m == null ? (fb.m || 0) : o.m) : null } : { h: fb.h, m: med ? fb.m : null }; };
// Primera fecha útil para continuar un tratamiento: un día del esquema desde 'from' (nunca antes del día siguiente
// a la última sesión agendada), salteando feriados, días que el profesional no atiende y días con la agenda cancelada.
async function nextPlanDate(proId, pl, from, days, hourOf) {
  let base = from;
  if (pl && pl.lastDate) { const nx = fmt(addDays(parse(pl.lastDate), 1)); if (nx > base) base = nx; }
  if (!days.length) return base;
  const pro = S.users[proId]; let wk = null, doc = null, first = null, i = 0;
  for (const { d, date } of candidates(base, days, 60)) {
    if (!first) first = date;
    if (++i > 120) break;
    const hr = hourOf(d);
    if (pro && !works(pro, d, hr.h, pl && pl.type)) continue;
    const w = mondayKey(date);
    if (w !== wk) { wk = w; try { doc = await Store.getAgenda(w + '_' + proId); } catch (e) { doc = null; } }
    if (blockAt(doc, date, hr.h)) continue;
    return date;
  }
  return first || base;
}

// El ingreso es con DNI (texto plano). Se compara sin puntos ni espacios.
const normDni = v => String(v || '').replace(/[^0-9a-z]/gi, '').toUpperCase();
const DNI_OK = /^[0-9A-Z]{6,12}$/;
// PIN de acceso (segunda credencial): 6 a 8 números. El servidor además rechaza los muy fáciles.
const PIN_OK = /^\d{6,8}$/;
const pinFieldsHTML = (label, hint) => `
      <label class="fld"><span>${label} <small>${hint || '(6 a 8 números)'}</small></span><input type="password" name="pin" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="new-password" required></label>
      <label class="fld"><span>Repetí el PIN</span><input type="password" name="pin2" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="new-password" required></label>`;
function readNewPin(f) {
  const pin = f.pin.value.trim();
  if (!PIN_OK.test(pin)) throw new Error('El PIN tiene que tener entre 6 y 8 números.');
  if (pin !== f.pin2.value.trim()) throw new Error('Los dos PIN no coinciden.');
  return pin;
}
const dniTaken = (dni, exceptId) => Object.entries(S.users).some(([id, u]) => id !== exceptId && normDni(u.dni) === dni);

function toast(msg) {
  // Si la escritura falló porque otra persona guardó la misma semana, el aviso genérico ("No se pudo…") se
  // reemplaza por la explicación del conflicto, que es lo que le sirve a quien está cargando.
  if (Date.now() - (toast.conflictAt || 0) < 2500 && /^No se pud/.test(msg)) { msg = toast.conflictMsg; toast.conflictAt = 0; }
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), /^Otra persona/.test(msg) ? 7000 : 3200);
}
function conflictToast(msg) {
  toast.conflictMsg = msg || 'Otra persona cambió esta agenda al mismo tiempo. Ya se actualizó con lo último: revisá y volvé a intentarlo.';
  toast(toast.conflictMsg); toast.conflictAt = Date.now();
}

// Cupo de una hora: el del centro, salvo que el profesional lo haya bajado para esa hora (1 a cupo del centro).
// 0 = horario cerrado: no se aceptan ingresos en esa hora.
const capAt = (pro, h) => { const v = pro && pro.hourCap ? pro.hourCap[h] : undefined; if (v === 0) return 0; const c = +v; return c >= 1 ? Math.min(c, S.cfg.cap) : S.cfg.cap; };
// Franja de un día que contiene esa hora: { from, types } (types vacío = admite todos los tipos de sesión), o null.
// Hasta dos franjas por día (ej. 8 a 12 y 17 a 20): las horas del medio quedan cerradas.
function franjaAt(pro, d, h) {
  const sc = pro && pro.schedule && pro.schedule[d];
  if (!sc || !sc.on) return null;
  if (h >= sc.from && h < sc.to) return { from: sc.from, types: sc.types || [] };
  if (sc.from2 != null && sc.to2 != null && h >= sc.from2 && h < sc.to2) return { from: sc.from2, types: sc.types2 || [] };
  return null;
}
const franjaOk = (fr, type) => !!fr && (!type || !fr.types.length || (Array.isArray(type) ? type.some(t => fr.types.includes(t)) : fr.types.includes(type)));
// Sin 'type': si atiende a esa hora. Con 'type' (uno o una lista): si además esa franja admite ese tipo de sesión.
function works(pro, d, h, type) { return franjaOk(franjaAt(pro, d, h), type); }
const typesText = ts => ts.map(t => SESSION_TYPES[t] || t).join(', ');
// Tipos de sesión de una especialidad (las propias del centro cuentan como rehabilitación).
const specTypes = sp => { const t = Object.keys(SPECS_BY_TYPE).filter(k => SPECS_BY_TYPE[k].includes(sp)); return t.length ? t : ['rehabilitacion']; };
// Tipos que busca la secretaría con el filtro de rol (null = sin filtro de tipo).
// Tipos que busca la secretaría con el filtro de rol (null = sin filtro de tipo): un tipo de sesión elegido directamente,
// los de una especialidad, o los de un perfil que tiene especialidades propias (ej. Profesor/a de educación física → Entrenamiento).
function filterTypes() {
  const f = S.roleFilter; if (!isSec() || !f || f === '*' || f === '__med') return null;
  if (f.startsWith('__t:')) return [f.slice(4)];
  if (f.startsWith('__r:')) { const sp = ROLE_SPECS[f.slice(4)]; return sp ? [...new Set(sp.flatMap(specTypes))] : null; }
  return specTypes(f);
}
const admitsSomewhere = (pro, types) => !types || S.cfg.days.some(d => { const sc = pro.schedule && pro.schedule[d]; return sc && sc.on && [sc.types || [], ...(sc.from2 != null ? [sc.types2 || []] : [])].some(ts => franjaOk({ types: ts }, types)); });

function pipsHTML(n, cap, big) {
  const cols = Math.min(Math.ceil(cap / 2), 10);
  let s = `<span class="pips${big ? ' big' : ''}${n >= cap ? ' full' : ''}" style="--pc:${cols}" aria-hidden="true">`;
  for (let i = 0; i < cap; i++) s += `<i class="${i < n ? 'on' : ''}"></i>`;
  return s + '</span>';
}

function hourOpts(from, to, sel) {
  let s = '';
  for (let h = from; h <= to; h++) s += `<option value="${h}"${h === sel ? ' selected' : ''}>${hh(h)}</option>`;
  return s;
}

/* ================= modales ================= */
function openModal(html) {
  $('#modal').innerHTML = `<div class="scrim" data-scrim><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  if (M) presModalWarn();
  const f = $('#modal input:not([type=checkbox]):not([disabled]), #modal select');
  if (f && window.matchMedia('(min-width:721px)').matches) f.focus();
}
function closeModal() {
  const redraw = M && M.draftChanged; $('#modal').innerHTML = ''; M = null;
  if (redraw && S.tab === 'agenda') renderView(true); // muestra u oculta el borrador en la grilla
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#dialog').innerHTML) $('#dialog').innerHTML = ''; else closeModal(); } });
$('#modal').addEventListener('click', e => {
  if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) closeModal();
});
// Diálogo con varias opciones: devuelve el valor de la opción elegida (null si se cierra).
function choiceBox(msg, title, opts) {
  return new Promise(res => {
    $('#dialog').innerHTML = `<div class="scrim" style="z-index:80"><div class="sheet" role="alertdialog" aria-modal="true">
      <h2>${esc(title)}</h2><p class="sub" style="white-space:pre-line">${esc(msg)}</p>
      <div class="actions">${opts.map((o, i) => `<button class="btn${o.ghost ? ' ghost' : ''}" data-c="${i}">${esc(o.label)}</button>`).join('')}</div></div></div>`;
    $('#dialog').onclick = e => {
      const b = e.target.closest('[data-c]');
      if (b) { $('#dialog').innerHTML = ''; res(opts[+b.dataset.c].v); }
      else if (e.target.matches('.scrim')) { $('#dialog').innerHTML = ''; res(null); }
    };
  });
}
const datesList = ds => { const u = [...new Set(ds)]; return u.slice(0, 6).map(labelDate).join(', ') + (u.length > 6 ? ` y ${u.length - 6} más` : ''); };
const fullOpts = (yes, skip, no) => [{ v: 'sob', label: yes }, { v: 'skip', label: skip, ghost: true }, { v: null, label: no, ghost: true }];
const FULL_Q = '¿Las agendo como sobreturno (quedan dos pacientes en el mismo turno) o las salteo y sigo en el próximo día pactado?';

function confirmBox(msg, okLabel, noLabel, title, primary) {
  return new Promise(res => {
    $('#dialog').innerHTML = `<div class="scrim" style="z-index:80"><div class="sheet" role="alertdialog" aria-modal="true">
      <h2>${esc(title || '¿Confirmás?')}</h2><p class="sub">${esc(msg)}</p>
      <div class="actions"><button class="btn${primary ? '' : ' danger'}" data-y>${esc(okLabel || 'Confirmar')}</button><button class="btn ghost" data-n>${esc(noLabel || 'Cancelar')}</button></div></div></div>`;
    $('#dialog').onclick = e => {
      if (e.target.closest('[data-y]')) { $('#dialog').innerHTML = ''; res(true); }
      else if (e.target.closest('[data-n]') || e.target.matches('.scrim')) { $('#dialog').innerHTML = ''; res(false); }
    };
  });
}

/* ================= arranque ================= */
let unsubCfg = null, unsubUsers = null;
async function boot() {
  await Store.init();
  window.addEventListener('agenda:sin-sesion', () => { if (S.me) { logout(); toast('Tu sesión terminó. Ingresá de nuevo con tu DNI y PIN.'); } });
  if (Store.auth) {
    try { S.auth = await Store.auth.state(); }
    catch (e) { app.innerHTML = '<div class="empty"><h2>No se pudo conectar con la agenda. Recargá la página.</h2></div>'; return; }
    if (!S.auth.me) return viewAuth();
    S.me = S.auth.me;
  }
  startData();
}

function startData() {
  unsubCfg = Store.watchCfg(c => { S.cfg = Object.assign({}, DEFAULT_CFG, c || {}); S.cfg.roles = [...new Set([...DEFAULT_ROLES, ...(S.cfg.roles || [])])]; S.ready.cfg = true; render(); });
  unsubUsers = Store.watchUsers(u => { S.users = u; S.ready.users = true; render(); });
}

// Pantalla de ingreso según el estado del servidor: primera cuenta, primer DNI o ingreso.
function viewAuth() {
  const a = S.auth || {};
  if (!a.hasUsers) return viewSetup();
  if (!a.hasDni) return viewClaimDni();
  return viewLogin();
}

function enter(id) {
  S.me = id; S.sig = '';
  if (Store.auth) { app.innerHTML = '<div class="empty"><h2>Cargando agenda…</h2></div>'; startData(); return; }
  try { sessionStorage.setItem('kine_me', id); } catch (er) {}
  render();
}

function render() {
  if (!(S.ready.cfg && S.ready.users)) return;
  if (Store.auth) { if (!S.me || !S.users[S.me]) return logout(); }
  else {
    if (!S.me) {
      let sid = null; try { sid = sessionStorage.getItem('kine_me'); } catch (e) {}
      if (sid && S.users[sid]) S.me = sid;
    }
    if (S.me && !S.users[S.me]) logout(true);
    if (!Object.keys(S.users).length) return viewSetup();
    if (!S.me) return viewLogin();
  }
  const me = S.users[S.me];
  const sig = [S.me, me.name, profilesOf(me).join(',')].join('|');
  if (sig !== S.sig) { S.sig = sig; renderShell(); }
  startBackupTimer();
  if (!unsubNews) unsubNews = Store.watchNews(map => { S.news = map; if (S.tab === 'home') renderNews(); });
  if (!unsubPat) unsubPat = Store.watchPatients(map => { S.patients = map; if (S.tab === 'patients') renderPatientList(); if (S.tab === 'home') renderReminders(); refreshSlot(); if (!S.renumAt) { S.renumAt = 1; setTimeout(() => Renum.migrate(), 3000); } });
  renderView(false);
  startAvisos();
  startPresence();
  usoAlert();
}

function logout(silent) {
  stopAvisos(); stopPresence();
  S.me = null; S.sig = ''; S.renumAt = 0; S.tab = 'home'; S.proId = null; S.pruned = false; S.pins = null; S.uso = null; usoAlert.done = false;
  if (unsubAg) { unsubAg(); unsubAg = null; } agKey = '';
  stopBackupTimer();
  if (unsubPat) { unsubPat(); unsubPat = null; } S.patients = {};
  if (unsubNews) { unsubNews(); unsubNews = null; } S.news = {}; S.recover = null; S.moving = null;
  try { sessionStorage.removeItem('kine_me'); } catch (e) {}
  closeModal();
  if (Store.auth) {
    if (unsubCfg) { unsubCfg(); unsubCfg = null; }
    if (unsubUsers) { unsubUsers(); unsubUsers = null; }
    Store.stopAll(); S.users = {}; S.ready = { cfg: false, users: false };
    app.innerHTML = '<div class="empty"><h2>Saliendo…</h2></div>';
    Store.auth.logout().catch(() => {}).then(() => Store.auth.state()).then(st => { S.auth = st; }).catch(() => {}).then(viewAuth);
    return;
  }
  if (!silent) render();
}

/* ================= acceso ================= */
function brandLogo() { return `<img class="logo" src="${LOGO}" alt="Terapia Física · Rehabilitación y Deporte">`; }

function viewSetup() {
  app.innerHTML = `<main class="auth"><section class="panel">
    ${brandLogo()}
    <h1>${BRAND}</h1>
    <p class="lead">Primer ingreso: creá la cuenta de secretaría. Desde ahí vas a cargar a kinesiólogos y médicos y definir los días de atención.</p>
    <form id="sf" autocomplete="off">
      <label class="fld"><span>Tu nombre</span><input type="text" name="name" required></label>
      <label class="fld"><span>Tu DNI <small>(lo vas a usar para ingresar)</small></span><input type="text" name="dni" inputmode="numeric" maxlength="15" required></label>
      ${Store.auth ? pinFieldsHTML('Elegí tu PIN', '(6 a 8 números: lo vas a pedir junto con el DNI)') : ''}
      <p class="err" id="ferr"></p>
      <button class="btn" type="submit">Crear y entrar</button>
    </form></section></main>`;
  $('#sf').onsubmit = async e => {
    e.preventDefault();
    const f = e.target; const dni = normDni(f.dni.value);
    if (!DNI_OK.test(dni)) { $('#ferr').textContent = 'Revisá el DNI: tiene que tener entre 6 y 12 números.'; return; }
    if (Store.auth) {
      try { const r = await Store.auth.setup(f.name.value.trim(), dni, readNewPin(f), Object.assign({}, DEFAULT_CFG)); enter(r.id); }
      catch (er) { $('#ferr').textContent = er.message || 'No se pudo guardar.'; }
      return;
    }
    const id = 'u' + uid();
    try {
      await Store.setCfg(Object.assign({}, DEFAULT_CFG));
      const user = { name: f.name.value.trim(), title: '', role: 'secretaria', profiles: ['secretaria'], dni, schedule: {} };
      await Store.setUser(id, user);
      S.users[id] = user; S.me = id; S.sig = '';
      try { sessionStorage.setItem('kine_me', id); } catch (er) {}
      render();
    } catch (er) { $('#ferr').textContent = 'No se pudo guardar. Revisá que tengas permiso de edición sobre esta página.'; }
  };
}

function viewLogin() {
  if (!Store.auth && !Object.values(S.users).some(u => normDni(u.dni))) return viewClaimDni();
  app.innerHTML = `<main class="auth"><section class="panel">
    ${brandLogo()}
    <h1>${BRAND}</h1>
    <p class="lead">Agenda semanal de rehabilitación, kinesiología y consultorios.</p>
    ${Store.mode === 'local' ? '<p class="banner">Modo local: los datos se guardan solo en este navegador.</p>' : ''}
    <form id="lf" autocomplete="off">
      <label class="fld"><span>DNI</span><input type="text" name="dni" inputmode="numeric" maxlength="15" required autofocus></label>
      ${Store.auth ? `<label class="fld"><span>PIN <small>(si todavía no tenés, dejalo vacío y lo creás ahora)</small></span><input type="password" name="pin" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="current-password"></label>` : ''}
      <p class="err" id="ferr"></p>
      <button class="btn" type="submit">Ingresar</button>
    </form></section></main>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    const dni = normDni(e.target.dni.value);
    if (Store.auth) {
      const btn = e.target.querySelector('button'); btn.disabled = true;
      try {
        const r = await Store.auth.login(dni, e.target.pin.value.trim());
        if (r.step) return viewNewPin(r.ticket, r.step, r.name);
        enter(r.id);
      }
      catch (er) { $('#ferr').textContent = er.message || 'No se pudo ingresar.'; btn.disabled = false; }
      return;
    }
    const found = dni ? Object.entries(S.users).filter(([, u]) => normDni(u.dni) === dni) : [];
    if (found.length === 1) enter(found[0][0]);
    else { $('#ferr').textContent = found.length ? 'Hay más de un perfil con ese DNI. Pedile a la secretaría que lo corrija.' : 'No hay ningún perfil con ese DNI.'; }
  };
}

// Crear el PIN propio: la primera vez (todavía no tenía) o después de entrar con un PIN temporal de la secretaría.
function viewNewPin(ticket, step, name) {
  const first = step === 'create';
  app.innerHTML = `<main class="auth"><section class="panel">
    ${brandLogo()}
    <h1>${first ? 'Creá tu PIN' : 'Elegí tu PIN'}</h1>
    <p class="lead">${name ? esc(name) + ': ' : ''}${first
      ? 'para que nadie pueda entrar solo con tu DNI, ahora la agenda también pide un PIN. Elegí uno que recuerdes y no compartas.'
      : 'entraste con un PIN temporal. Elegí tu PIN propio para seguir.'}</p>
    <form id="pf" autocomplete="off">
      ${pinFieldsHTML('PIN nuevo')}
      <p class="hint">No uses números repetidos (111111), en escalera (123456) ni parte de tu DNI.</p>
      <p class="err" id="ferr"></p>
      <button class="btn" type="submit">Guardar y entrar</button>
      <button class="btn ghost" type="button" id="pback">Volver</button>
    </form></section></main>`;
  $('#pback').onclick = () => viewLogin();
  $('#pf').onsubmit = async e => {
    e.preventDefault(); const btn = e.target.querySelector('button[type=submit]');
    try { const pin = readNewPin(e.target); btn.disabled = true; const r = await Store.auth.setPin({ ticket, pin }); toast('PIN guardado'); enter(r.id); }
    catch (er) { $('#ferr').textContent = er.message || 'No se pudo guardar.'; btn.disabled = false; }
  };
}

// Perfiles importados sin DNI: la secretaría elige su perfil y carga su DNI la primera vez.
function viewClaimDni() {
  const secs = Object.entries(S.users).filter(([, u]) => isAdminU(u));
  const list = Store.auth ? (S.auth.claim || []).map(u => [u.id, u]) : (secs.length ? secs : Object.entries(S.users)).sort(byName);
  app.innerHTML = `<main class="auth"><section class="panel">
    ${brandLogo()}
    <h1>${BRAND}</h1>
    <p class="lead">Todavía ningún perfil tiene DNI cargado. Elegí tu perfil de secretaría y cargá tu DNI: desde ahí vas a poder cargar el DNI del resto del equipo en Equipo.</p>
    <form id="cf" autocomplete="off">
      <label class="fld"><span>Perfil</span><select name="u">${list.map(([id, u]) => `<option value="${id}">${esc(u.name)} (${esc(roleText(u))})</option>`).join('')}</select></label>
      <label class="fld"><span>Tu DNI</span><input type="text" name="dni" inputmode="numeric" maxlength="15" required></label>
      ${Store.auth ? pinFieldsHTML('Elegí tu PIN') : ''}
      <p class="err" id="ferr"></p>
      <button class="btn" type="submit">Guardar y entrar</button>
    </form></section></main>`;
  $('#cf').onsubmit = async e => {
    e.preventDefault();
    const id = e.target.u.value, u = S.users[id], dni = normDni(e.target.dni.value);
    if (!DNI_OK.test(dni)) { $('#ferr').textContent = 'Revisá el DNI: tiene que tener entre 6 y 12 números.'; return; }
    if (Store.auth) {
      try { const r = await Store.auth.claim(id, dni, readNewPin(e.target)); enter(r.id); }
      catch (er) { $('#ferr').textContent = er.message || 'No se pudo guardar.'; }
      return;
    }
    if (!u) return;
    const nu = Object.assign({}, u, { dni });
    try { await Store.setUser(id, nu); S.users[id] = nu; enter(id); }
    catch (er) { $('#ferr').textContent = 'No se pudo guardar. Probá de nuevo.'; }
  };
}

/* ================= estructura ================= */
/* ================= iconos, fotos y tema ================= */
const ICON = {
  home: '<path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  auto: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'
};
const ico = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`;
const PHOTO_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function avatarHTML(u, size, cls) {
  const c = 'av' + (cls ? ' ' + cls : '');
  if (u && u.photo && PHOTO_OK.test(u.photo)) return `<img class="${c}" src="${u.photo}" width="${size}" height="${size}" alt="">`;
  return `<svg class="${c}" width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="var(--avbg)"/><circle cx="28" cy="22" r="9" fill="var(--avfg)"/><path d="M10 50c2-11 10-16 18-16s16 5 18 16a28 28 0 0 1-36 0z" fill="var(--avfg)"/></svg>`;
}
function readFileDataURL(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file); }); }
async function resizePhoto(file) {
  const url = await readFileDataURL(file);
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const s = 200, c = document.createElement('canvas'); c.width = c.height = s; const m = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s); res(c.toDataURL('image/jpeg', 0.82)); };
    img.onerror = () => rej(new Error('img')); img.src = url;
  });
}
function choosePhoto(cb) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; try { cb(await resizePhoto(f)); } catch (e) { toast('No se pudo leer esa imagen.'); } };
  inp.click();
}
async function pickPhoto(uid) {
  if (!(isSec() || uid === S.me)) return toast('No tenés permiso para cambiar esta foto.');
  choosePhoto(async ph => {
    const u = S.users[uid]; if (!u) return;
    const nu = Object.assign({}, u, { photo: ph });
    try { await Store.setUser(uid, nu); S.users[uid] = nu; toast('Foto actualizada'); S.sig = ''; render(); }
    catch (er) { toast('No se pudo guardar la foto.'); }
  });
}
let THEME = 'auto'; try { THEME = localStorage.getItem('kine_theme') || 'auto'; } catch (e) {}
function applyTheme() { const r = document.documentElement; if (THEME === 'light' || THEME === 'dark') r.setAttribute('data-theme', THEME); else r.removeAttribute('data-theme'); }
function themeLabel() { return { auto: 'Automático', light: 'Día', dark: 'Noche' }[THEME]; }
function cycleTheme() {
  THEME = THEME === 'auto' ? 'light' : THEME === 'light' ? 'dark' : 'auto';
  try { localStorage.setItem('kine_theme', THEME); } catch (e) {}
  applyTheme(); const b = $('#theme');
  if (b) { b.innerHTML = ico(THEME === 'dark' ? 'moon' : THEME === 'light' ? 'sun' : 'auto', 18); b.title = 'Tema: ' + themeLabel(); b.setAttribute('aria-label', 'Tema: ' + themeLabel() + '. Tocá para cambiar'); }
  toast('Tema: ' + themeLabel());
}

function renderShell() {
  const me = S.users[S.me]; const sec = isSec();
  let tabs;
  if (isCoord() && !sec && !isPro(me)) tabs = [['home', 'Inicio', 'home'], ['profile', 'Perfil', 'user']];
  else {
    tabs = [['home', 'Inicio', 'home'], ['agenda', 'Agenda', 'calendar'], ['month', 'Registro', 'file'], ['patients', 'Pacientes', 'users']];
    if (canAvisos()) tabs.push(['avisos', 'Avisos', 'bell']);
    if (sec) tabs.push(['team', 'Equipo', 'userplus'], ['config', 'Ajustes', 'sliders']); else tabs.push(['profile', 'Perfil', 'user']);
  }
  if (!tabs.some(t => t[0] === S.tab)) S.tab = tabs[0][0];
  const nav = b => tabs.map(t => `<button class="tab" data-tab="${t[0]}" ${S.tab === t[0] ? 'aria-current="page"' : ''}>${b ? ico(t[2], 22) : ''}<span>${t[1]}</span></button>`).join('');
  app.innerHTML = `
    <header class="top">
      <div class="brand">${brandLogo()}<h1>${BRAND}<small>Agenda semanal</small></h1></div>
      <div class="who">
        <span id="presbox"></span>
        <button class="ibtn" id="undo" aria-label="Deshacer mi última acción">${ico('undo', 18)}</button>
        <button class="ibtn" id="theme" title="Tema: ${themeLabel()}" aria-label="Tema: ${themeLabel()}. Tocá para cambiar">${ico(THEME === 'dark' ? 'moon' : THEME === 'light' ? 'sun' : 'auto', 18)}</button>
        <div class="usr"><div class="un"><b>${esc(me.name)}</b><small>${esc(roleText(me))}</small></div>${avatarHTML(me, 38)}</div>
        <button class="ibtn" id="out" title="Salir" aria-label="Salir">${ico('logout', 18)}</button>
      </div>
    </header>
    ${Store.mode === 'local' ? '<p class="banner">Modo local: los datos se guardan solo en este navegador.</p>' : ''}
    <nav class="tabs" aria-label="Secciones">${nav(false)}</nav>
    <div id="view"></div>
    <nav class="bnav${tabs.length > 6 ? ' many' : ''}" aria-label="Secciones">${nav(true)}</nav>`;
  $('#out').onclick = () => logout();
  $('#theme').onclick = cycleTheme;
  $('#undo').onclick = doUndo; refreshUndo();
  app.querySelectorAll('.tabs,.bnav').forEach(n => n.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });
  if (AV.unread > 0) setAvBadge(AV.unread);
  renderPresPill();
}

// Botón "Deshacer": cada persona deshace solo su última acción; lo que hicieron los demás queda como está.
function refreshUndo() {
  const b = $('#undo'); if (!b) return;
  const g = Undo.peek(); b.disabled = !g; b.style.opacity = g ? '' : '.4';
  b.title = g ? `Deshacer: ${g.l} (Ctrl+Z)` : 'No hay acciones tuyas para deshacer';
}
Undo.onChange(refreshUndo);
async function doUndo() {
  const g = Undo.peek(); if (!g) return toast('No hay acciones tuyas para deshacer.');
  if (!(await confirmBox(`Se deshace tu última acción: ${g.l}. Lo que hicieron otras personas no se modifica.`, 'Deshacer', 'Cancelar', '¿Deshacer la última acción?', true))) return;
  try {
    const r = await Undo.undo(); if (!r) return;
    try { await Renum.afterUndo(r.writes); } catch (er) { console.error(er); }
    toast(!r.ok && r.skipped ? 'No se pudo deshacer: otra persona ya modificó esos datos.'
      : r.skipped ? `Deshecho: ${r.label}. Algunos cambios se dejaron porque otra persona los modificó después.` : `Deshecho: ${r.label}`);
    if (S.tab === 'patients') loadPatientsMonth(); else renderView(true);
  } catch (er) { console.error(er); toast('No se pudo deshacer. Probá de nuevo.'); }
}
document.addEventListener('keydown', e => {
  if (!S.me || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || (e.key || '').toLowerCase() !== 'z') return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || (e.target && e.target.isContentEditable) || $('#modal').innerHTML || $('#dialog').innerHTML) return;
  e.preventDefault(); doUndo();
});

function renderView(force) {
  if (S.tab === 'home') { if (force || !$('#newsbox')) viewHome(); return; }
  if (S.tab === 'avisos') { if (force || !$('#avlist')) viewAvisos(); return; }   // la bandeja se actualiza sola
  if (!force && (S.tab === 'config' || S.tab === 'profile' || S.tab === 'month')) return;   // no pisar formularios abiertos
  if (S.tab === 'agenda') { const ae = document.activeElement; if (!force && ae && (ae.id === 'rf' || ae.id === 'hf')) return; viewAgenda(); } // no cortar lo que se está tipeando en el filtro
  else if (S.tab === 'patients') { if (force || !$('#plist')) viewPatients(); else renderPatientList(); }
  else if (S.tab === 'month') viewMonth();
  else if (S.tab === 'team' && isSec()) viewTeam();
  else if (S.tab === 'config' && isSec()) viewConfig();
  else if (S.tab === 'profile') viewProfile();
}

/* ================= agenda semanal ================= */
function ensureAgendaSub() {
  const key = S.week + '|' + (isSec() ? '*' : S.me);
  if (key === agKey) return;
  if (unsubAg) unsubAg();
  agKey = key; S.agenda = {};
  unsubAg = Store.watchAgenda(S.week, isSec() ? null : S.me, map => {
    S.agenda = map;
    if (S.tab === 'agenda') { renderGrid(); refreshSlot(); }
  });
}

function weekLabel() {
  const a = parse(S.week), b = addDays(a, 6);
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()} – ${b.getDate()} ${MONTHS_S[b.getMonth()]} ${b.getFullYear()}`
    : `${a.getDate()} ${MONTHS_S[a.getMonth()]} – ${b.getDate()} ${MONTHS_S[b.getMonth()]} ${b.getFullYear()}`;
}

/* ---- cupo por hora (lo fija cada profesional en su agenda) ---- */
function capModal(h) {
  const me = S.users[S.me]; if (!me) return; const cur = capAt(me, h); const max = S.cfg.cap;
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>Cupo de las ${h} h</h2>
    <p class="sub">¿Cuántos pacientes aceptás en esa hora? Vale para todos los días. Los turnos ya cargados no se tocan; solo no se aceptan más ingresos cuando se llega al cupo.</p>
    <div class="capgrid">${Array.from({ length: max }, (_, i) => i + 1).map(n => `<button type="button" class="btn ${n === cur ? '' : 'ghost'}" data-setcap="${n}">${n}</button>`).join('')}</div>
    <p class="hint">${max} es el cupo normal del centro.${cur ? '' : ' Ahora está cerrado: elegí un cupo para volver a abrirlo.'}</p>
    <div class="actions"><button type="button" class="btn danger" data-setcap="0" ${cur ? '' : 'disabled'}>Cerrar horario</button></div>`);
  $('#modal').onclick = async e => {
    if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) return closeModal();
    const b = e.target.closest('[data-setcap]'); if (!b) return;
    const n = +b.dataset.setcap; const u = clone(S.users[S.me]); u.hourCap = { ...(u.hourCap || {}) };
    if (n >= max) delete u.hourCap[h]; else u.hourCap[h] = n;
    try { await Store.setUser(S.me, u); S.users[S.me] = u; closeModal(); renderGrid(); toast(!n ? `Las ${h} h quedan cerradas: no se aceptan ingresos` : n >= max ? `Las ${h} h vuelven al cupo normal (${max})` : `Las ${h} h: se aceptan hasta ${n} pacientes`); }
    catch (er) { toast('No se pudo guardar el cupo.'); }
  };
}

/* ---- filtro de agendas (secretaría): rol con sugerencias y hora ---- */
const roleOptions = () => [['*', 'Todos'], ...Object.entries(SESSION_TYPES).map(([k, v]) => ['__t:' + k, v]), ['__med', 'Médicos'],
  ...['kinesiologo', 'profesor_ef', 'fonoaudiologo', 'terapista_ocupacional', 'nutricionista', 'psicologo'].map(r => ['__r:' + r, ROLE_LABEL[r]]),
  ...S.cfg.roles.map(r => [r, r])];
const roleLabel = v => (roleOptions().find(([k]) => k === v) || [, ''])[1];
// Lugar libre de un profesional a una hora en la semana que se ve (días que trabaja, sin feriados ni bloqueos).
function freeAt(id, h) {
  const pro = S.users[id]; const med = isMed(pro); const doc = S.agenda[S.week + '_' + id]; const slots = (doc && doc.slots) || {};
  const mon = parse(S.week); let free = 0, used = 0, works1 = false;
  S.cfg.days.forEach(d => {
    const date = fmt(addDays(mon, ORDER.indexOf(d)));
    if (!works(pro, d, h, filterTypes()) || closedAt(date, h) || blockAt(doc, date, h) || !capAt(pro, h)) return; works1 = true;
    if (med) { for (let m = 0; m < 60; m += S.cfg.medMin) { const occ = (slots[slotKey(date, h, m)] || []).filter(p => occupies(p) && !p.sob).length; used += occ; free += occ ? 0 : 1; } }
    else { const occ = (slots[slotKey(date, h, null)] || []).filter(occupies).length; used += occ; free += Math.max(0, capAt(pro, h) - occ); }
  });
  return { works: works1, free, used };
}
function bindSuggest(input, box, items, pick) {
  const show = () => {
    const q = norm(input.value).trim(); const list = items().filter(([, l]) => !q || norm(l).includes(q)).slice(0, 12);
    box.innerHTML = list.map(([k, l]) => `<button type="button" class="sugi" data-k="${esc(k)}">${esc(l)}</button>`).join('');
    box.hidden = !list.length;
  };
  input.onfocus = () => { input.select(); show(); };
  input.oninput = show;
  input.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); const f = box.querySelector('[data-k]'); if (f) pick(f.dataset.k); else input.blur(); }
    if (e.key === 'Escape') { box.hidden = true; input.blur(); }
  };
  box.onmousedown = e => e.preventDefault(); // que no se pierda el foco antes del clic
  box.onclick = e => { const b = e.target.closest('[data-k]'); if (b) pick(b.dataset.k); };
  input.onblur = () => setTimeout(() => { box.hidden = true; }, 150);
}

function viewAgenda() {
  const sec = isSec();
  const allPros = Object.entries(S.users).filter(([, u]) => isPro(u));
  let pros = allPros.filter(([, u]) => S.roleFilter === '*' || (S.roleFilter === '__med' ? isMed(u) : S.roleFilter.startsWith('__t:') ? !isMed(u) && admitsSomewhere(u, filterTypes()) : S.roleFilter.startsWith('__r:') ? hasRole(u, S.roleFilter.slice(4)) && admitsSomewhere(u, filterTypes()) : proSpecs(u).includes(S.roleFilter) && admitsSomewhere(u, filterTypes()))).sort(byName);
  // Con hora elegida: solo quienes atienden a esa hora, primero el que tiene menos pacientes (más lugar libre).
  const hf = sec && S.hourFilter != null ? S.hourFilter : null; const fr = {};
  if (hf != null) {
    pros.forEach(([id]) => { fr[id] = freeAt(id, hf); });
    pros = pros.filter(([id]) => fr[id].works).sort((a, b) => fr[a[0]].used - fr[b[0]].used || fr[b[0]].free - fr[a[0]].free || byName(a, b));
  }
  if (sec) { if (!S.proId || !pros.some(p => p[0] === S.proId)) S.proId = pros[0] ? pros[0][0] : null; }
  else S.proId = S.me;
  if (S.sel && S.sel.proId !== S.proId) S.sel = null;
  ensureAgendaSub();
  $('#view').innerHTML = `
    <div class="bar">
      <button class="btn ghost small" id="prev" aria-label="Semana anterior">‹</button>
      <div class="wkpick"><button type="button" class="wk-title" id="wkt" aria-haspopup="dialog" aria-expanded="false" title="Elegir otra semana">${weekLabel()} <span class="caret">▾</span></button><div id="wkcal" class="wkcal" hidden></div></div>
      <button class="btn ghost small" id="next" aria-label="Semana siguiente">›</button>
      <button class="btn ghost small" id="today">Hoy</button>
      ${S.proId && canEditAgenda(S.proId) ? '<button class="btn danger small" id="cancelag">Cancelar agenda</button><button class="btn ghost small" id="selmode">' + (S.sel ? 'Salir de selección' : 'Cancelar tratamiento') + '</button>' : ''}
      <button class="btn ghost small" id="zoom">${document.body.classList.contains('focus') ? 'Salir de ampliar' : 'Ampliar'}</button>
      <button class="btn ghost small only-m" id="fw">${S.fullWeek ? 'Un día' : 'Semana completa'}</button>
    </div>
    ${sec && allPros.length ? `<div class="bar filters"><label class="lbl rolefilter">Rol
        <span class="fsugw"><input type="text" id="rf" class="sel-pro" autocomplete="off" placeholder="Escribí un rol" value="${esc(S.roleFilter === '*' ? '' : roleLabel(S.roleFilter))}" style="max-width:190px"><div id="rfsug" class="sug fsug" hidden></div></span></label>
        <label class="lbl rolefilter">Hora
        <span class="fsugw"><input type="text" id="hf" class="sel-pro" autocomplete="off" inputmode="numeric" placeholder="Ej. 17" value="${hf != null ? hf + ' h' : ''}" style="max-width:90px"><div id="hfsug" class="sug fsug" hidden></div></span></label>
        ${pros.length ? `<label class="lbl rolefilter">Agenda de
        <select id="pro" class="sel-pro">${pros.map(([id, u]) => `<option value="${id}"${id === S.proId ? ' selected' : ''}>${esc(u.name)}${isMed(u) ? ' (médico/a)' : ''}${hf != null ? ` · ${fr[id].used} ${fr[id].used === 1 ? 'paciente' : 'pacientes'}, ${fr[id].free} libres` : ''}</option>`).join('')}</select></label>` : (hf != null ? `<span class="hint">Nadie de ese rol atiende a las ${hf} h esta semana.</span>` : '')}
        <button type="button" class="btn ghost small" id="clrf"${S.roleFilter === '*' && hf == null ? ' disabled' : ''}>Limpiar filtros</button></div>` : ''}
    <p class="rothint">Tip: girá el celular en horizontal para ver toda la semana, como en la planilla.</p>
    <div id="rbar"></div>
    <div id="cxbar"></div>
    <div id="selbar"></div>
    <div id="mdays" class="mdays"></div>
    <div id="grid" class="paper"></div>
    <p class="summary" id="sum"></p>
    <div class="legend"><span><i></i>Primera sesión</span><span><i class="fin"></i>Última sesión</span><span>✓ asistió</span><span>✗ faltó</span><span>○ sin marcar (tocá para marcar)</span><span>↻ recuperada en otra fecha</span><span>R recupero · S sobreturno</span></div>`;
  $('#prev').onclick = () => shiftWeek(-7);
  bindWeekPicker();
  $('#next').onclick = () => shiftWeek(7);
  const ca = $('#cancelag'); if (ca) ca.onclick = openCancelModal;
  const sm = $('#selmode'); if (sm) sm.onclick = toggleSelect;
  $('#cxbar').onclick = async e => {
    const ar = e.target.closest('[data-autores]');
    if (ar) { if (await confirmBox(AUTO_MSG, 'Reprogramar', 'Lo hago a mano', 'Reprogramar turnos', true)) await runAutoReschedule([S.proId]); return; }
    const b = e.target.closest('[data-unblock]'); if (!b) return;
    if (!(await confirmBox('Se vuelve a habilitar la agenda de esta semana y las sesiones canceladas por este motivo se reactivan.', 'Habilitar'))) return;
    try { await removeBlockGroup(S.proId, b.dataset.unblock); toast('Agenda habilitada'); } catch (er) { toast('No se pudo guardar el cambio.'); }
  };
  $('#zoom').onclick = () => { const on = document.body.classList.toggle('focus'); $('#zoom').textContent = on ? 'Salir de ampliar' : 'Ampliar'; };
  $('#fw').onclick = () => { S.fullWeek = !S.fullWeek; $('#fw').textContent = S.fullWeek ? 'Un día' : 'Semana completa'; renderGrid(); };
  $('#today').onclick = () => { S.week = fmt(mondayOf(nowBA())); S.mobDay = null; viewAgenda(); };
  const sp = $('#pro'); if (sp) sp.onchange = () => { S.proId = sp.value; renderGrid(); };
  const clr = $('#clrf'); if (clr) clr.onclick = () => { S.roleFilter = '*'; S.hourFilter = null; viewAgenda(); };
  const rf = $('#rf');
  if (rf) {
    bindSuggest(rf, $('#rfsug'), roleOptions, k => { S.roleFilter = k; S.proId = null; viewAgenda(); });
    rf.addEventListener('change', () => {
      const v = rf.value.trim();
      if (!v) { if (S.roleFilter !== '*') { S.roleFilter = '*'; S.proId = null; viewAgenda(); } return; }
      if (S.roleFilter !== '*' && norm(v) === norm(roleLabel(S.roleFilter))) return;
      // Texto escrito sin elegir de la lista: se usa si coincide con un rol; si no, se avisa en vez de dejar el filtro sin aplicar.
      const hit = roleOptions().filter(([k]) => k !== '*').find(([, l]) => norm(l).includes(norm(v)));
      if (hit) { S.roleFilter = hit[0]; S.proId = null; viewAgenda(); }
      else { toast(`No hay ningún rol o tipo de sesión que coincida con "${v}". Elegilo de la lista.`); rf.value = S.roleFilter === '*' ? '' : roleLabel(S.roleFilter); }
    });
    const hfi = $('#hf');
    const hours = () => [['', 'Cualquier hora'], ...Array.from({ length: S.cfg.close - S.cfg.open }, (_, i) => [String(S.cfg.open + i), `${S.cfg.open + i} h`])];
    bindSuggest(hfi, $('#hfsug'), hours, k => { S.hourFilter = k === '' ? null : +k; S.proId = null; viewAgenda(); });
    hfi.addEventListener('change', () => {
      const v = hfi.value.trim(); const n = parseInt(v, 10);
      const nv = !v ? null : (n >= S.cfg.open && n < S.cfg.close ? n : S.hourFilter);
      if (nv !== S.hourFilter) { S.hourFilter = nv; S.proId = null; viewAgenda(); }
    });
  }
  renderRecoverBar();
  renderSelBar();
  renderGrid();
}
// Calendario mensual para saltar a otra semana (la agenda sigue mostrándose semana a semana).
let calMonth = null;
function weekCalHTML() {
  const [y, m] = calMonth; const first = new Date(y, m, 1); const start = mondayOf(first); const today = todayStr();
  let rows = '';
  for (let w = 0; w < 6; w++) {
    const mon = addDays(start, 7 * w); if (w > 0 && mon.getMonth() !== m && mon > first) break;
    const wk = fmt(mon);
    rows += `<tr class="${wk === S.week ? 'cur' : ''}" data-wk="${wk}">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(mon, i); const ds = fmt(d);
      return `<td class="${d.getMonth() !== m ? 'out' : ''}${ds === today ? ' today' : ''}${isClosed(ds) ? ' hol' : ''}">${d.getDate()}</td>`; }).join('')}</tr>`;
  }
  return `<div class="wkc-head"><button type="button" class="btn ghost small" data-cm="-1" aria-label="Mes anterior">‹</button><b>${MONTHS[m][0].toUpperCase() + MONTHS[m].slice(1)} ${y}</b><button type="button" class="btn ghost small" data-cm="1" aria-label="Mes siguiente">›</button></div>
    <table class="wkc"><thead><tr>${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
    <p class="hint" style="margin:6px 2px 0">Tocá un día para ver esa semana.</p>`;
}
function bindWeekPicker() {
  const btn = $('#wkt'), cal = $('#wkcal'); if (!btn || !cal) return;
  const close = () => { cal.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = e => {
    e.stopPropagation();
    if (!cal.hidden) return close();
    const w = parse(S.week); calMonth = [w.getFullYear(), w.getMonth()];
    cal.innerHTML = weekCalHTML(); cal.hidden = false; btn.setAttribute('aria-expanded', 'true');
  };
  cal.onclick = e => {
    e.stopPropagation();
    const cm = e.target.closest('[data-cm]');
    if (cm) { const d = new Date(calMonth[0], calMonth[1] + +cm.dataset.cm, 1); calMonth = [d.getFullYear(), d.getMonth()]; cal.innerHTML = weekCalHTML(); return; }
    const td = e.target.closest('td'), tr = e.target.closest('[data-wk]');
    if (td && tr) { S.week = tr.dataset.wk; const i = [...tr.children].indexOf(td); S.mobDay = (i + 1) % 7; close(); viewAgenda(); }
  };
  if (!bindWeekPicker.once) {
    bindWeekPicker.once = true;
    document.addEventListener('click', ev => { const c = $('#wkcal'); if (c && !c.hidden && !ev.target.closest('.wkpick')) { c.hidden = true; const b = $('#wkt'); if (b) b.setAttribute('aria-expanded', 'false'); } });
  }
}
function shiftWeek(n) { S.week = fmt(addDays(parse(S.week), n)); viewAgenda(); }

// Filas fijas: dentro de un horario cada paciente conserva la misma fila toda la semana.
// Se ordenan por antigüedad (el turno cargado primero) y cada uno toma la primera fila libre en todos sus días;
// si no hay ninguna, la que le sirve más días, y los días restantes van a la primera fila libre de ese día.
// perDay: los turnos de cada día de ese horario. Devuelve, por día, un arreglo de nrows con el turno o null.
const loadedAt = e => /^[0-9a-z]{13}$/.test(e.id || '') ? parseInt(e.id.slice(0, 8), 36) : Infinity;
function alignRows(perDay, nrows, lim) {
  const pats = new Map(); let seq = 0;
  perDay.forEach((arr, di) => arr.forEach(e => {
    const k = e.pid || pname(e) || e.id;
    let p = pats.get(k); if (!p) pats.set(k, p = { seq: seq++, at: Infinity, byDay: new Map() });
    p.at = Math.min(p.at, loadedAt(e));
    if (!p.byDay.has(di)) p.byDay.set(di, []);
    p.byDay.get(di).push(e);
  }));
  const rows = perDay.map(() => Array(nrows).fill(null));
  const free = di => rows[di].findIndex(x => !x);
  [...pats.values()].sort((a, b) => a.at - b.at || a.seq - b.seq).forEach(p => {
    const ds = [...p.byDay.keys()];
    let best = 0, bs = -1;
    for (let r = 0; r < lim; r++) { const s = ds.filter(di => !rows[di][r]).length; if (s > bs) { bs = s; best = r; } if (s === ds.length) break; }
    ds.forEach(di => p.byDay.get(di).forEach(e => { const r = !rows[di][best] ? best : free(di); if (r >= 0) rows[di][r] = e; }));
  });
  return rows;
}

function renderGrid() {
  const g = $('#grid'); if (!g) return;
  const pro = S.users[S.proId];
  const md = $('#mdays'), sum = $('#sum');
  if (!pro) {
    g.innerHTML = `<div class="empty"><h2>No hay profesionales para mostrar</h2><p>${isSec() ? 'Creá perfiles desde Equipo o cambiá el filtro de rol.' : ''}</p></div>`;
    md.innerHTML = ''; sum.textContent = ''; return;
  }
  const days = ORDER.filter(d => S.cfg.days.includes(d));
  if (!days.length) { g.innerHTML = `<div class="empty"><h2>No hay días de atención</h2><p>Elegí los días en Configuración.</p></div>`; md.innerHTML = ''; return; }
  if (S.mobDay == null || !days.includes(S.mobDay)) { const t = nowBA().getDay(); S.mobDay = days.includes(t) ? t : days[0]; }
  const doc = S.agenda[S.week + '_' + S.proId]; const slots = (doc && doc.slots) || {};
  const ftypes = isMed(pro) ? null : filterTypes();
  renderCxBar(doc);
  const med = isMed(pro); const cap = S.cfg.cap; const mon = parse(S.week); const todayS = fmt(nowBA());
  const dateOf = d => fmt(addDays(mon, ORDER.indexOf(d)));
  const hid = d => (S.fullWeek || d === S.mobDay) ? '' : ' hid';

  // horas que trabaja el profesional (o que ya tienen pacientes cargados)
  const entryHours = new Set(); let total = 0, totalSob = 0;
  Object.entries(slots).forEach(([k, arr]) => {
    if (!arr.length) return; entryHours.add(+k.split('_')[1]);
    const occ = arr.filter(occupies); total += occ.length; totalSob += occ.filter(p => p.sob).length;
  });
  const hours = [];
  for (let h = S.cfg.open; h < S.cfg.close; h++) if (entryHours.has(h) || days.some(d => works(pro, d, h))) hours.push(h);

  md.hidden = S.fullWeek;
  md.innerHTML = days.map(d => { const dt = addDays(mon, ORDER.indexOf(d));
    return `<button class="mday" data-md="${d}" aria-pressed="${d === S.mobDay}"><small>${DAYS_S[d]}</small><b>${dt.getDate()}</b>${holidayOf(fmt(dt)) ? '<i class="hd" title="Feriado o día no laborable"></i>' : ''}</button>`; }).join('');
  md.onclick = e => { const b = e.target.closest('[data-md]'); if (!b) return; S.mobDay = +b.dataset.md; renderGrid(); };

  const roles = med ? `Consultas de ${S.cfg.medMin} minutos` : (pro.roles || []).join(' · ');
  const title = `<div class="ptitle"><div class="phw">${avatarHTML(pro, 60)}${(isSec() || S.proId === S.me) ? `<button class="cam" data-photo="${esc(S.proId)}" aria-label="Cambiar foto de ${esc(pro.name)}">${ico('camera', 14)}</button>` : ''}</div><div><b>${esc(pro.name)}</b>${roles ? `<small>${esc(roles)}</small>` : ''}</div></div>`;
  if (!hours.length) {
    g.innerHTML = title + `<div class="empty"><h2>Sin horarios de trabajo</h2><p>${esc(pro.name)} todavía no cargó sus días y horas. Se definen en su perfil${isSec() ? ' (sección Equipo)' : ' (Mi perfil)'}.</p></div>`;
    sum.textContent = ''; return;
  }

  const mkOf = e => { const st = e.status || 'prog'; return st === 'asist' ? ['✓', 'ok'] : st === 'falto' ? ['✗', 'no'] : st === 'rec-done' ? ['↻', ''] : st === 'cancel' ? ['⊘', 'cx'] : ['○', 'pend']; };
  const entryInner = e => {
    const mk = mkOf(e);
    return `<span class="nm">${esc(pname(e))}</span>${e.n ? `<sup>${e.n}</sup>` : ''}${e.rec ? '<sup class="r">R</sup>' : ''}${e.sob ? '<sup class="r">S</sup>' : ''}${isFinalSes(e) ? '<sup class="fin">FIN</sup>' : ''}<span class="mk ${mk[1]}" data-mk="${e.id}" role="button" aria-label="Asistencia: tocá para cambiar">${mk[0]}</span>`;
  };
  const entryCls = e => { const st = e.status || 'prog'; return (isFirstSes(e) ? ' first' : isFinalSes(e) ? ' fin' : '') + (st === 'falto' || st === 'rec-done' || st === 'cancel' ? ' dim' : '') + (S.sel && S.sel.items[e.id] ? ' selected' : '') + (S.sel && !delOk(st) ? ' nosel' : ''); };

  let html = title + `<div class="pscroll"><div class="psheet${S.fullWeek ? ' fullw' : ' one'}" style="--n:${days.length}"><div class="hcell">HORARIO</div>`;
  days.forEach(d => { const dt = addDays(mon, ORDER.indexOf(d));
    const hol = holidayOf(fmt(dt));
    html += `<div class="hcell${hid(d)}${fmt(dt) === todayS ? ' today' : ''}">${DAYS[d].toUpperCase()}<span>${dt.getDate()}</span>${hol ? `<small class="hl" title="${esc(hol.name)}${isPartial(hol) ? ' · cierra ' + esc(partialTxt(hol)) : ''}">${esc(isPartial(hol) ? 'Cierra ' + partialTxt(hol) : (HOL_TYPES[hol.type] || 'Feriado'))}</small>` : ''}</div>`; });

  const drafts = Drafts.all(); const draftAt = (date, h, m) => drafts[Drafts.key(S.proId, date, h, m)];
  const draftHTML = dr => `<span class="nm">${esc(dr.name || 'Sin nombre')}</span><span class="dtag">borrador</span>`;
  // Franjas: horas seguidas de trabajo. Con más de una (ej. 8 a 12 y 17 a 20) cada franja se puede plegar.
  const bands = []; hours.forEach(h => { const b = bands[bands.length - 1]; if (b && b.to === h) b.to = h + 1; else bands.push({ from: h, to: h + 1 }); });
  const bandOf = h => bands.find(b => h >= b.from && h < b.to);
  hours.forEach(h => {
    if (bands.length > 1) {
      const b = bandOf(h), fk = S.proId + '|' + b.from, folded = Folds.has(fk);
      if (h === b.from) {
        const n = Object.entries(slots).filter(([k]) => { const kh = +k.split('_')[1]; return kh >= b.from && kh < b.to; }).reduce((a, [, arr]) => a + arr.filter(occupies).length, 0);
        html += `<button type="button" class="fband${folded ? ' folded' : ''}" data-fold="${esc(fk)}" aria-expanded="${!folded}"><span class="chev">${folded ? '▸' : '▾'}</span>Franja de ${b.from} a ${b.to} h<small>${n} ${n === 1 ? 'turno' : 'turnos'} en la semana${folded ? ' · tocá para desplegar' : ''}</small></button>`;
      }
      if (folded) return;
    }
    const step = med ? S.cfg.medMin : 60;
    const nrows = med ? Math.floor(60 / step) : Math.max(cap, ...days.map(d => (slots[slotKey(dateOf(d), h, null)] || []).length));
    const hc = capAt(pro, h), mineCap = !med && S.proId === S.me && isPro(S.users[S.me]);
    const capEl = med ? '' : mineCap ? `<button type="button" class="capbtn${hc < S.cfg.cap ? ' lim' : ''}" data-cap="${h}" title="Cupo de las ${h} h: tocá para cambiarlo o cerrar el horario">${hc ? 'Cupo ' + hc : 'Cerrado'}</button>`
      : hc < S.cfg.cap ? `<span class="capbtn lim" title="${hc ? 'Cupo reducido por el profesional' : 'Horario cerrado por el profesional'}">${hc ? 'Cupo ' + hc : 'Cerrado'}</span>` : '';
    html += `<div class="hb" style="grid-row:span ${nrows}">${h}<small>hs</small>${capEl}</div>`;
    const lay = med ? null : alignRows(days.map(d => slots[slotKey(dateOf(d), h, null)] || []), nrows, Math.min(nrows, Math.max(hc, ...days.map(d => (slots[slotKey(dateOf(d), h, null)] || []).length))));
    const firstFree = lay ? lay.map(rs => rs.indexOf(null)) : null;
    const capLab = lay ? lay.map(rs => rs.findIndex((x, i) => !x && i >= hc)) : null;
    for (let r = 0; r < nrows; r++) {
      const m = med ? r * step : null;
      days.forEach(d => {
        const date = dateOf(d); const arr = slots[slotKey(date, h, m)] || [];
        const open = works(pro, d, h, ftypes) && !closedAt(date, h) && !blockAt(doc, date, h);
        const base = `ln${r === 0 ? ' b0' : ''}${hid(d)}${med ? ' med' : ''}`;
        const data = `data-date="${date}" data-h="${h}" data-d="${d}"${med ? ` data-m="${m}"` : ''}`;
        if (!open && !arr.length) {
          const bk = blockAt(doc, date, h); let lab = (r === 0 && (bk || (closedAt(date, h) && (h === hours[0] || !closedAt(date, h - 1))))) ? (bk ? 'Cancelada: ' + (bk.reason || '') : holidayOf(date).name + (isPartial(holidayOf(date)) ? ' · cerrado ' + partialTxt(holidayOf(date)) : '')) : '';
          const fx = ftypes && !bk && !closedAt(date, h) ? franjaAt(pro, d, h) : null; const nofr = !!fx && !franjaOk(fx, ftypes);
          if (nofr && r === 0 && h === fx.from) lab = 'Solo ' + typesText(fx.types);
          html += `<div class="${base} off${nofr ? ' nofr' : ''}"${nofr ? ` title="Esta franja no admite ${esc(typesText(ftypes))}"` : ''}>${lab ? `<span class="cxl">${esc(lab)}</span>` : ''}</div>`; return;
        }
        if (med) {
          const reg = arr.find(p => !p.sob && occupies(p)) || arr.find(p => !p.sob);
          const sobs = arr.filter(p => p.sob && occupies(p));
          const dr = !reg && open && draftAt(date, h, m);
          html += `<div class="${base}${reg ? entryCls(reg) : dr ? ' draft' : ' empty'}" ${data}${reg ? ` data-eid="${reg.id}"` : ''} ${reg || r === 0 ? 'tabindex="0"' : ''}><span class="tm">${tm(h, m)}</span>${reg ? entryInner(reg) : dr ? draftHTML(dr) : '<span class="plus">+</span>'}${sobs.map(p => `<span class="sobchip" data-eid="${p.id}">S: ${esc(pname(p))}</span>`).join('')}</div>`;
        } else {
          const di = days.indexOf(d), e = lay[di][r], ff = firstFree[di];
          if (!e && !open) { html += `<div class="${base} off"></div>`; return; }
          if (!e && r >= hc) { html += `<div class="${base} off capoff">${r === capLab[di] ? `<span class="cxl">${hc ? 'No se aceptan más ingresos' : 'Horario cerrado'}</span>` : ''}</div>`; return; }
          const dr = !e && open && r === ff && draftAt(date, h, null);
          html += `<div class="${base}${e ? entryCls(e) : dr ? ' draft' : ' empty'}" ${data}${e ? ` data-eid="${e.id}"` : ''} ${e || r === ff ? 'tabindex="0"' : ''}>${e ? entryInner(e) : dr ? draftHTML(dr) : (open ? '<span class="plus">+</span>' : '')}</div>`;
        }
      });
    }
  });
  html += '</div></div>';
  g.innerHTML = html;

  g.onclick = e => {
    if (S.justDragged) return;
    const fb = e.target.closest('[data-fold]'); if (fb) { Folds.toggle(fb.dataset.fold); renderGrid(); return; }
    const cb = e.target.closest('[data-cap]'); if (cb) { capModal(+cb.dataset.cap); return; }
    const phb = e.target.closest('[data-photo]'); if (phb) return pickPhoto(phb.dataset.photo);
    const ln = e.target.closest('.ln'); if (!ln || ln.classList.contains('off')) return;
    const date = ln.dataset.date, h = +ln.dataset.h, d = +ln.dataset.d, m = ln.dataset.m != null ? +ln.dataset.m : null;
    if (S.sel) { if (ln.dataset.eid) toggleSel(ln); else toast('Tocá una sesión pendiente para seleccionarla.'); return; }
    if (S.moving) return doMove(date, h, d, m);
    if (S.recover) return doRecover(date, h, d, m);
    const mk = e.target.closest('[data-mk]');
    if (mk) return cycleMark(date, h, m, mk.dataset.mk);
    const chip = e.target.closest('.sobchip[data-eid]');
    openSlot(date, h, d, m, chip ? chip.dataset.eid : (ln.dataset.eid || null));
  };
  g.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ln')) { e.preventDefault(); e.target.click(); } };
  sum.textContent = `${total} ${total === 1 ? 'paciente cargado' : 'pacientes cargados'} esta semana${totalSob ? ' (' + totalSob + ' en sobreturno)' : ''}. Tocá una línea para cargar o ver un paciente y el círculo para marcar asistencia. Para reagendar, arrastrá el nombre a otro turno (en el celular, mantenelo apretado un momento).`;
  presMarkGrid();
}

async function cycleMark(date, h, m, eid) {
  if (!canEditAgenda(S.proId)) return toast('No tenés permiso sobre esta agenda.');
  const key = slotKey(date, h, m);
  const arr = ((S.agenda[mondayKey(date) + '_' + S.proId] || {}).slots || {})[key] || [];
  const e = arr.find(p => p.id === eid); if (!e) return;
  const st = e.status || 'prog';
  if (st === 'rec-done') return toast('Esta sesión ya fue recuperada en otra fecha.');
  if (st === 'cancel') return toast('Sesión cancelada: reagendala (arrastrándola) o tocá el turno para deshacer la cancelación.');
  const next = st === 'prog' ? 'asist' : st === 'asist' ? 'falto' : 'prog';
  try { await setStatus(S.proId, date, key, eid, next); } catch (er) { toast('No se pudo guardar el cambio.'); }
}

/* ================= turno (modal) ================= */
function mondayKey(date) { return fmt(mondayOf(parse(date))); }
function slotData() {
  if (!M) return [];
  const doc = S.agenda[mondayKey(M.date) + '_' + M.proId];
  return (doc && doc.slots && doc.slots[slotKey(M.date, M.h, M.m)]) || [];
}

// Primera sesión (amarillo) y última sesión del tratamiento (verde). Una continuación no vuelve a marcar la primera.
// Sesión que cuenta como realizada en el Registro: asistió, o faltó y se recuperó en otra fecha
// (la falta recuperada cuenta igual que la sesión de recupero; así 8 sesiones + 2 recuperos = 10).
const doneSt = p => p.status === 'asist' || p.status === 'rec-done';
const liveSt = p => { const st = p.status || 'prog'; return st !== 'falto' && st !== 'rec-done' && st !== 'cancel'; };
const isFirstSes = p => p.n === 1 && liveSt(p) && !(planOf(p) || {}).cont;
// Última sesión: la que llega al total del tratamiento, se haya recuperado o no (si se recuperó, la marcada es el recupero).
// Con la numeración por fecha (nv) es la última sesión con número, cuando ya no quedan sesiones por agendar.
const isFinalSes = p => { const pl = planOf(p); if (!pl || !(pl.total > 1)) return false;
  if (p.nv) return !!p.last && liveSt(p) && (pl.placed || 0) >= pl.total;
  return p.n >= pl.total && (p.status || 'prog') !== 'rec-done'; };
// Texto del número de una sesión: "Sesión 3/10", "Falta 1", "Cancelada".
const sesLabel = (p, pl) => p.n ? `Sesión ${p.n}${pl ? '/' + pl.total : ''}` : p.nv && p.f ? `Falta ${p.f}` : (p.status === 'cancel' ? 'Cancelada, sin número' : `Sesión ?${pl ? '/' + pl.total : ''}`);
const hasContinuation = (pt, tid) => Object.values((pt && pt.plans) || {}).some(x => x.cont === tid);
function prowHTML(p) {
  const st = p.status || 'prog'; const first = isFirstSes(p);
  const mk = st === 'asist' ? '✓' : st === 'falto' ? '✗' : st === 'rec-done' ? '↻' : (p.rec ? 'R' : '');
  return `<span class="prow${first ? ' first' : ''}${isFinalSes(p) ? ' fin' : ''}${st === 'falto' || st === 'rec-done' ? ' dim' : ''}"><span class="nm">${esc(pname(p))}</span>${p.n ? `<sup>${p.n}</sup>` : ''}${p.sob ? '<sup>S</sup>' : ''}<span class="mk">${mk}</span></span>`;
}
function entryHTML(p, can) {
  const pt = pat(p), pl = planOf(p), st = p.status || 'prog';
  const tags = [];
  if (isFirstSes(p)) tags.push(['1ª sesión', 'first']);
  if (isFinalSes(p)) tags.push(['Última sesión', 'fin']);
  if (p.sob) tags.push(['Sobreturno', '']);
  if (p.rec) tags.push(['Recupero', '']);
  if (st === 'asist') tags.push(['Asistió', 'ok']);
  if (st === 'falto') tags.push(['Faltó', 'no']);
  if (st === 'rec-done') tags.push(['Recuperada', '']);
  if (st === 'cancel') tags.push(['Cancelada', 'no']);
  if (pl) tags.push([sesLabel(p, pl), '']);
  if (planTypeText(pl)) tags.push([planTypeText(pl), '']);
  const info = [st === 'cancel' && p.cancelReason, pt && pt.insurance, pl && pl.dx, (pt && pt.phone) || p.phone, p.note].filter(Boolean);
  const acts = [];
  if (can) {
    if (st === 'prog') { acts.push(['asist', 'Asistió']); acts.push(['falto', 'Faltó']); }
    else if (st === 'asist' || st === 'falto' || st === 'cancel') acts.push(['undo', 'Deshacer']);
    if (st === 'falto' && p.pid && pl) {
      const left = S.cfg.maxRec - (pl.recUsed || 0);
      acts.push(left > 0 ? ['rec', `Recuperar (${left} disp.)`] : ['norec', 'Sin recuperos']);
    }
    if (M && M.m != null && !p.sob && occupies(p)) acts.push(['sob', 'Asignar sobreturno']);
    if (st === 'cancel' && p.pid && p.tid) acts.push(['autores', 'Reprogramar corriendo']);
    if (st !== 'rec-done') acts.push(['move', 'Reagendar']);
    acts.push(['del', 'Quitar']);
    if (st === 'prog' && pl && pl.total > 1) acts.push(['canctrat', 'Cancelar tratamiento']);
    const left = pl && pl.status === 'activo' ? pl.total - (pl.placed || 0) : 0;
    if (left > 0 && liveSt(p)) acts.unshift(['rest', `Agendar ${left === 1 ? 'la sesión restante' : 'las ' + left + ' restantes'}`]);
    if (isFinalSes(p) && !hasContinuation(pt, p.tid)) acts.unshift(['cont', 'Agendar continuación']);
  }
  if (can && pt && pl && pl.status === 'activo' && p.tid) acts.push(['dias', 'Cambiar días']);
  if (pt) acts.push(['ficha', 'Ficha']);
  else if (can && p.pid) acts.push(['mkficha', 'Crear ficha']); // turno de un paciente cuya ficha se borró
  return `<li class="${st === 'falto' || st === 'rec-done' ? 'dim' : ''}"><div class="pinfo"><b>${esc(pname(p))}</b>${tags.map(t => `<span class="tag ${t[1]}">${esc(t[0])}</span>`).join('')}${pl && p.pid && p.tid ? `<span class="tag" data-faltas="${esc(p.pid)}|${esc(p.tid)}" hidden></span>` : ''}
    ${info.length ? `<small>${info.map(esc).join(' · ')}</small>` : ''}</div>
    <div class="x">${acts.map(a => `<button class="btn ghost small" data-act="${a[0]}" data-id="${p.id}" ${a[0] === 'norec' ? 'disabled' : ''}>${esc(a[1])}</button>`).join('')}</div></li>`;
}

// Contador de faltas del tratamiento en el detalle de una sesión (se completa al abrirla).
const faltasCache = {};
Undo.onBeforeCommit(async () => { Object.keys(faltasCache).forEach(k => delete faltasCache[k]); });
async function fillFaltas(root) {
  for (const el of (root || document).querySelectorAll('[data-faltas]:not([data-ok])')) {
    el.dataset.ok = '1'; const k = el.dataset.faltas; const [pid, tid] = k.split('|');
    try {
      let c = faltasCache[k];
      if (!c || Date.now() - c.at > 15000) { const r = await treatmentSessions(pid, tid); if (!r) continue; c = faltasCache[k] = { at: Date.now(), s: r.sum }; }
      if (!el.isConnected) continue;
      el.textContent = c.s.faltas ? `${c.s.faltas} ${c.s.faltas === 1 ? 'falta' : 'faltas'} en el tratamiento${c.s.faltasRec ? ' (' + c.s.faltasRec + ' recup.)' : ''}` : 'Sin faltas';
      el.className = 'tag' + (c.s.faltas ? ' no' : ''); el.hidden = false;
    } catch (e) { console.error(e); }
  }
}
new MutationObserver(() => { const m = document.getElementById('modal'); if (m && m.querySelector('[data-faltas]:not([data-ok])')) fillFaltas(m); })
  .observe(document.documentElement, { childList: true, subtree: true });

function slotListHTML() {
  const list = slotData(); const cap = capAt(S.users[M.proId], M.h); const can = canEditAgenda(M.proId);
  if (M.eid) {
    const p = list.find(x => x.id === M.eid);
    return p ? `<ul class="plist">${entryHTML(p, can)}</ul>` : '';
  }
  const med = M.m != null; const occ = list.filter(occupies);
  if (med) {
    const reg = occ.filter(p => !p.sob).length, sob = occ.length - reg;
    return `<div class="cap"><strong>${reg ? 'Turno ocupado' : 'Turno libre'}<br><small style="font-weight:400;color:var(--muted)">Sobreturnos: ${sob} de ${S.cfg.sobre}</small></strong></div>`;
  }
  return `<div class="cap ${occ.length >= cap ? 'full' : ''}">${pipsHTML(occ.length, cap, true)}
      <strong>${occ.length >= cap ? 'Turno completo' : `${cap - occ.length} ${cap - occ.length === 1 ? 'lugar libre' : 'lugares libres'}`}<br><small style="font-weight:400;color:var(--muted)">${Math.min(occ.length, cap)} de ${cap} ocupados${occ.some(p => p.sob) ? ` · ${occ.filter(p => p.sob).length} en sobreturno` : ''}</small></strong></div>`;
}
function histListHTML() {
  const p = slotData().find(x => x.id === M.eid); if (!p) return '';
  const pt = p.pid && S.patients[p.pid];
  const notes = ((pt && pt.history) || []).slice().sort((a, b) => b.ts - a.ts);
  const legacy = (!pt && p.note) ? `<div class="hnote"><p>${esc(p.note)}</p></div>` : '';
  if (!notes.length && !legacy) return '<p class="hint">Todavía no hay notas de este paciente.</p>';
  return legacy + notes.map(n => {
    const dt = atBA(n.ts); const when = `${labelDate(fmt(dt))} ${tm(dt.getHours(), dt.getMinutes())}`;
    const canDel = isSec() || n.by === S.me;
    return `<div class="hnote"><div class="hh"><small>${esc(when)}${n.byName ? ' · ' + esc(n.byName) : ''}${n.n ? ' · Sesión ' + n.n : ''}</small>${canDel ? `<button type="button" class="btn ghost small" data-hdel="${n.id}">Borrar</button>` : ''}</div><p>${esc(n.text)}</p></div>`;
  }).join('');
}
function histBlockHTML() {
  const p = slotData().find(x => x.id === M.eid);
  return `<hr class="sep"><div class="lbl" style="margin-bottom:6px">Notas · historia clínica</div>
    ${p && p.pid ? `<form id="hf" autocomplete="off"><textarea name="text" rows="3" maxlength="1000" placeholder="Evolución, indicaciones y observaciones de esta sesión"></textarea><div class="actions"><button class="btn" type="submit">Guardar nota</button></div></form>` : '<p class="hint">Este turno no tiene ficha de paciente asociada.</p>'}
    <div id="histList">${histListHTML()}</div>`;
}
function refreshSlot() {
  if (!M) return;
  if (M.eid && !slotData().some(p => p.id === M.eid)) { closeModal(); return; }
  const b = $('#slotList'); if (b) b.innerHTML = slotListHTML();
  const h = $('#histList'); if (h) h.innerHTML = histListHTML();
  const so = $('#sobchk'); if (so && !so.dataset.touched) { so.checked = slotData().some(p => !p.sob && occupies(p)); syncSobLabel(); }
}
function syncSobLabel() { const so = $('#sobchk'), bt = $('#af button[type=submit]'); if (so && bt) bt.textContent = so.checked ? 'Asignar sobreturno' : 'Agendar'; }

function openSlot(date, h, d, m, eid) {
  const pro = S.users[S.proId]; if (!pro) return;
  M = { date, h, m: m == null ? null : m, proId: S.proId, pid: null, tid: null, eid: null };
  if (eid && slotData().some(p => p.id === eid)) M.eid = eid;
  const med = M.m != null; const dt = parse(date); const can = canEditAgenda(M.proId);
  const days = ORDER.filter(x => S.cfg.days.includes(x));
  const endMin = h * 60 + (m || 0) + (med ? S.cfg.medMin : 60);
  const range = med ? `${tm(h, m)} a ${tm(Math.floor(endMin / 60), endMin % 60)}` : `${hh(h)} a ${hh(h + 1)}`;
  const taken = med && slotData().some(p => !p.sob && occupies(p));
  const unit = med ? 'consultas' : 'sesiones';
  openModal(`
    <button class="btn ghost small close" data-close>Cerrar</button>
    <h2>${DAYS[d]} ${dt.getDate()} de ${MONTHS[dt.getMonth()]}</h2>
    <p class="sub">${range} · ${esc(pro.name)}</p>
    <div id="slotList">${slotListHTML()}</div>
    ${M.eid ? histBlockHTML() : ''}
    ${!M.eid && can ? `<hr class="sep">
    <form id="af" autocomplete="off">
      <p class="hint draftnote" id="draftnote" hidden>Borrador guardado: todavía no es un turno. Completá los datos y confirmá. <button type="button" class="btn ghost small" data-dropdraft>Descartar borrador</button></p>
      <div class="fld"><span>Paciente</span>
        <input type="text" name="name" required maxlength="80" placeholder="Buscar o escribir nombre y apellido">
        <div id="sug" class="sug"></div>
        <div id="plink" class="plink" hidden></div></div>
      <div class="row2">
        <label class="fld"><span>DNI <small>(opcional)</small></span><input type="text" name="dni" inputmode="numeric" maxlength="12"></label>
        <label class="fld"><span>Teléfono</span><input type="tel" name="phone" maxlength="30"></label></div>
      <div class="row2">
        <label class="fld"><span>Obra social</span><input type="text" name="insurance" maxlength="60" placeholder="Ej.: OSDE, particular"></label>
        <label class="fld"><span>N° de afiliado</span><input type="text" name="affiliate" maxlength="30"></label></div>
      <label class="fld"><span>Diagnóstico</span><textarea name="dx" rows="2" maxlength="200" placeholder="Ej.: Lesión de LCA operada"></textarea></label>
      <div id="planBox"></div>
      <div id="typeBox" class="row2">
        <label class="fld"><span>Tipo de sesión</span><select name="stype">${sessionOptions(pro).map(([type, list]) => `<optgroup label="${SESSION_TYPES[type]}">${list.map(sp => `<option value="${type}|${esc(sp)}">${esc(sp)}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <label class="fld" data-for="entrenamiento" hidden><span>Frecuencia</span><select name="freq">${Object.entries(TRAINING_FREQ).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div>
      <p id="typeFixed" class="hint" hidden></p>
      <label class="fld" id="countFld"><span>Cantidad de ${unit}</span><input type="number" name="count" min="1" max="60" value="${med ? 1 : 10}" inputmode="numeric" style="max-width:140px"></label>
      ${med ? `<label class="chk-line"><input type="checkbox" id="sobchk" name="sob" ${taken ? 'checked' : ''}><span>Asignar como sobreturno</span></label>` : ''}
      <div class="fld"><span>Desde <small>(tocá para abrir el calendario)</small></span>
        <div class="dpick"><input type="date" name="from" value="${date}" required></div></div>
      <div class="fld"><span>Días de la semana <small id="dhint"></small></span>
        <div class="chips" id="dchips"></div>
        <small id="prev"></small></div>
      <label class="chk-line" id="ingrow" hidden><input type="checkbox" id="ingchk" checked><span id="inglbl"></span></label>
      <div class="banner" id="absw" role="status" hidden><p id="abstx" style="margin:0 0 8px"></p>
        <button type="button" class="btn ghost small" data-absall hidden>Pasar a todos los días</button>
        <label class="chk-line"><input type="checkbox" name="pact"><span>La pausa ya fue acordada con el paciente</span></label></div>
      <label class="fld"><span>Nota <small>(opcional)</small></span><input type="text" name="note" maxlength="120"></label>
      <div class="actions"><button class="btn" type="submit">${taken ? 'Asignar sobreturno' : 'Agendar'}</button><button class="btn ghost" type="button" data-firstonly>Agendar solo la primera sesión</button></div>
    </form>` : ''}`);

  $('#modal').onclick = async e => {
    if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) return closeModal();
    const hd = e.target.closest('[data-hdel]');
    if (hd) {
      if (!(await confirmBox('Se borra esta nota de la historia del paciente.', 'Borrar'))) return;
      try {
        const e0 = slotData().find(x => x.id === M.eid); const pt = e0 && e0.pid && await Store.getPatient(e0.pid);
        const note = pt && (pt.history || []).find(n => n.id === hd.dataset.hdel);
        if (!note) return;
        if (!(isSec() || note.by === S.me)) return toast('Solo quien la escribió o la secretaría puede borrarla.');
        pt.history = pt.history.filter(n => n.id !== note.id); await Store.setPatient(e0.pid, pt); toast('Nota borrada');
      } catch (er) { toast('No se pudo borrar la nota.'); }
      return;
    }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, id = b.dataset.id;
    const ent = slotData().find(p => p.id === id);
    if (act === 'ficha') { const pid = ent && ent.pid; closeModal(); if (pid) patientModal(pid); return; }
    if (act === 'dias') { const pid = ent && ent.pid, tid = ent && ent.tid; closeModal(); if (pid) { patientModal(pid, tid); setTimeout(() => { const el = document.querySelector(`input[name="pd_${tid}"]`); if (el) { el.closest('.plan').scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus(); } }, 80); } return; }
    if (act === 'mkficha' && ent && ent.pid) {
      // Se recrea con el mismo id, así quedan enlazados todos sus turnos.
      try { await Store.setPatient(ent.pid, { name: pname(ent), phone: ent.phone || '', plans: {}, pros: [M.proId], created: Date.now(), updated: Date.now() }); const pid = ent.pid; closeModal(); toast('Ficha creada'); setTimeout(() => patientModal(pid), 400); }
      catch (er) { toast('No se pudo crear la ficha.'); }
      return;
    }
    if (!canEditAgenda(M.proId)) return toast('No tenés permiso sobre esta agenda.');
    const key = slotKey(M.date, M.h, M.m);
    try {
      if (act === 'del') { await removePatient(M.proId, M.date, key, id, false); toast('Paciente quitado'); }
      else if (act === 'delseries') {
        if (!(await confirmBox('Se van a quitar las sesiones pendientes de este tratamiento desde esta fecha en adelante. Las que ya tienen asistencia o falta no se tocan.', 'Quitar pendientes'))) return;
        await removePatient(M.proId, M.date, key, id, true); toast('Sesiones pendientes quitadas');
      }
      else if (act === 'canctrat' && ent) {
        if (!(await confirmBox('El paciente no continúa: se borran todas sus sesiones pendientes (desde hoy en adelante) y el tratamiento queda finalizado. Las sesiones realizadas y las faltas quedan en el sistema.', 'Cancelar tratamiento'))) return;
        const pr = M.proId, from = M.date < todayStr() ? M.date : todayStr();
        const by = await fetchEntries(pr, from, fmt(addDays(nowBA(), 366))); const items = [];
        Object.entries(by).forEach(([date, list]) => list.forEach(x => { if (x.pid === ent.pid && x.tid === ent.tid && delOk(x.status || 'prog')) items.push({ eid: x.id, date, key: x._k, pid: x.pid, tid: x.tid, name: pname(x), rec: !!x.rec }); }));
        const r = await deleteSessions(pr, items, true); closeModal(); toast(`Tratamiento cancelado: ${r} ${r === 1 ? 'sesión borrada' : 'sesiones borradas'}`);
      }
      else if (act === 'asist') await setStatus(M.proId, M.date, key, id, 'asist');
      else if (act === 'falto') await setStatus(M.proId, M.date, key, id, 'falto');
      else if (act === 'undo') await setStatus(M.proId, M.date, key, id, 'prog');
      else if (act === 'rec' && ent) startRecover(ent, key);
      else if (act === 'move' && ent) startMove(ent, key);
      else if (act === 'autores' && ent) { const pr = M.proId, only = { pid: ent.pid, tid: ent.tid }; closeModal(); await runAutoReschedule([pr], only); }
      else if ((act === 'rest' || act === 'cont') && ent) seriesModal(act, ent, { proId: M.proId, date: M.date, h: M.h, m: M.m });
      else if (act === 'sob') openSlot(M.date, M.h, parse(M.date).getDay(), M.m, null);
    } catch (er) { toast('No se pudo guardar el cambio.'); }
  };

  const hf = $('#hf');
  if (hf) hf.onsubmit = async e => {
    e.preventDefault(); const text = hf.text.value.trim(); if (!text) return;
    const ent = slotData().find(x => x.id === M.eid); if (!ent || !ent.pid) return;
    const btn = hf.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const pt = await Store.getPatient(ent.pid);
      if (!pt) toast('No se encontró la ficha del paciente.');
      else if (!canEditPatient(pt)) toast('No tenés permiso sobre este paciente.');
      else {
        pt.history = pt.history || [];
        pt.history.push({ id: uid(), ts: Date.now(), by: S.me, byName: (S.users[S.me] || {}).name || '', text, date: M.date, n: ent.n || null });
        pt.updated = Date.now(); await Store.setPatient(ent.pid, pt); hf.text.value = ''; toast('Nota guardada');
      }
    } catch (er) { toast('No se pudo guardar la nota.'); }
    btn.disabled = false;
  };
  const af = $('#af'); if (!af) return;
  const f = af.elements; const sug = $('#sug'), plink = $('#plink'), planBox = $('#planBox');
  const so = $('#sobchk'); if (so) so.onchange = () => { so.dataset.touched = '1'; syncSobLabel(); };
  // Días y hora: al continuar un tratamiento se proponen sus días definidos, cada uno a su hora de siempre.
  M.hours = {};
  const hourOf = x => M.hours[x] || { h, m: med ? m : null };
  const fmtH = x => { const o = hourOf(x); return med ? tm(o.h, o.m) : hh(o.h); };
  const renderDays = checked => {
    $('#dchips').innerHTML = days.map(x => { const o = hourOf(x); const ok = works(pro, x, o.h, typeNow()); const diff = o.h !== h || (med && o.m !== m);
      return `<label class="chip"><input type="checkbox" name="d" value="${x}" ${checked.includes(x) && ok ? 'checked' : ''} ${ok ? '' : 'disabled'}><span>${DAYS_S[x]}${diff ? `<small>${fmtH(x)}</small>` : ''}</span></label>`; }).join('');
  };
  const chosenDays = () => [...af.querySelectorAll('input[name=d]:checked')].map(x => +x.value);
  const fromDate = () => (/^\d{4}-\d{2}-\d{2}$/.test(f.from.value) ? f.from.value : M.date);
  // Tipo de sesión vigente: el del tratamiento que se continúa o el elegido para uno nuevo.
  const typeNow = () => { const pl = M.tid && M.pid && S.patients[M.pid] && S.patients[M.pid].plans[M.tid]; return pl ? (pl.type || null) : (f.stype && f.stype.value ? f.stype.value.split('|')[0] : null); };
  // Tipo propuesto: el que busca la secretaría (si esta franja lo admite) o, si el primero no entra, el primero que sí.
  if (f.stype) {
    const opts = [...f.stype.options]; const okOpt = o => works(pro, d, h, o.value.split('|')[0]);
    const want = isSec() && S.roleFilter && !S.roleFilter.startsWith('__') ? S.roleFilter : null;
    const wantT = isSec() && S.roleFilter && S.roleFilter.startsWith('__t:') ? S.roleFilter.slice(4) : null;
    const best = opts.find(o => okOpt(o) && ((want && o.value.split('|')[1] === want) || (wantT && o.value.split('|')[0] === wantT))) || (f.stype.selectedOptions[0] && okOpt(f.stype.selectedOptions[0]) ? null : opts.find(okOpt));
    if (best) f.stype.value = best.value;
  }
  renderDays([d]);
  // Abre el calendario desplegable al tocar el campo (en celulares ya lo abre solo).
  f.from.addEventListener('click', () => { try { f.from.showPicker && f.from.showPicker(); } catch (er) {} });

  // Tipo elegido para un tratamiento nuevo: { type, spec }.
  const chosenType = () => { const [type, spec] = (f.stype.value || 'rehabilitacion|').split('|'); return { type, spec }; };
  const isTraining = () => !M.tid && chosenType().type === 'entrenamiento';
  const maxCount = () => typeNow() === 'practica' ? 999 : 60;
  // Aviso de ausencia larga del profesional: se recalcula en vivo, sin bloquear el formulario.
  let absTok = 0, absTmr = null; M.abs = null;
  const showAbs = a => {
    const box = $('#absw'); if (!box) return; M.abs = a; box.hidden = !a; if (!a) return;
    const out = $('#prev'); if (out && a.after.length) out.textContent = out.textContent.replace(/La última cae aprox\. el .*\.$/, `La última cae aprox. el ${labelDate(a.after[a.after.length - 1])}, por la ausencia.`);
    $('#abstx').textContent = '⚠ ' + absenceText(a, pro, Math.max(1, parseInt(f.count.value, 10) || 1));
    const ba = box.querySelector('[data-absall]'); ba.hidden = !(a.alt && a.alt.ok);
  };
  const refreshAbs = () => {
    clearTimeout(absTmr); const my = ++absTok;
    const ds = chosenDays();
    const n = Math.max(1, parseInt(f.count.value, 10) || 1);
    if (isTraining() || n < 2 || !ds.length) { showAbs(null); return; }
    absTmr = setTimeout(async () => {
      let a = null; try { a = await absenceCheck(M.proId, fromDate(), M.h, ds, n); } catch (e) { a = null; }
      if (M && my === absTok) showAbs(a);
    }, 200);
  };
  // Ingreso: si el día tocado no está entre los días pactados, la primera sesión va en este turno y las demás siguen los días marcados.
  const syncIng = () => {
    const r = $('#ingrow'); if (!r) return; const ds = chosenDays(); const n = parseInt(f.count.value, 10) || 1;
    r.hidden = !!M.tid || isTraining() || n < 2 || !ds.length || ds.includes(d);
    $('#inglbl').textContent = `Ingresa en este turno (${labelDate(M.date)} ${med ? tm(h, m) : hh(h)}) y después sigue los días marcados`;
  };
  const ingOn = () => { const r = $('#ingrow'); return !!r && !r.hidden && $('#ingchk').checked; };
  const contFrom = () => { const nx = fmt(addDays(parse(M.date), 1)); const fr = fromDate(); return fr > nx ? fr : nx; };
  const updatePrev = () => { updatePrev0(); refreshAbs(); };
  const updatePrev0 = () => {
    syncIng();
    const out = $('#prev'); const ds = chosenDays(); const from = fromDate();
    const n = Math.max(1, parseInt(f.count.value, 10) || 1);
    if (!ds.length) { out.textContent = 'Elegí al menos un día.'; return; }
    if (ingOn()) {
      let last = M.date, c = 1;
      for (const x of candidates(contFrom(), ds, weeksFor(n, ds))) { c++; last = x.date; if (c >= n) break; }
      const dl = ds.map(x => `${DAYS_S[x]} ${fmtH(x)}`).join(', ');
      out.textContent = `Ingresa el ${labelDate(M.date)} y sigue con ${n - 1} ${unit} los ${dl}. La última cae aprox. el ${labelDate(last)}.`; return;
    }
    if (isTraining()) {
      const until = monthAfter(from), fq = f.freq.value;
      const n2 = [...candidates(from, ds, 6)].filter(x => x.date < until).length;
      out.textContent = (fq !== 'libre' && ds.length !== +fq ? `Con ${TRAINING_FREQ[fq]} elegí ${fq} ${fq === '1' ? 'día' : 'días'}. ` : '')
        + `Se cargan las sesiones de un mes: del ${labelDate(from)} al ${labelDate(fmt(addDays(parse(until), -1)))} (${n2} ${n2 === 1 ? 'sesión' : 'sesiones'}, sin contar turnos completos).`;
      return;
    }
    updatePrev1(n);
    const xt = extraText(M.tid && M.pid && S.patients[M.pid] && S.patients[M.pid].plans[M.tid], n);
    if (xt) out.textContent += ' ' + xt;
  };
  const updatePrev1 = n => {
    const out = $('#prev'); const ds = chosenDays(); const from = fromDate();
    if (n === 1 && !M.tid) { out.textContent = `Se agenda 1 ${med ? 'consulta' : 'sesión'} el ${labelDate(from)} a las ${fmtH(parse(from).getDay())}.`; return; }
    let first = null, last = from, c = 0;
    for (const x of candidates(from, ds, weeksFor(n, ds))) { c++; if (!first) first = x.date; last = x.date; if (c >= n) break; }
    if (!first) { out.textContent = 'No hay fechas disponibles con esos días.'; return; }
    const dl = ds.map(x => `${DAYS_S[x]} ${fmtH(x)}`).join(', ');
    out.textContent = n === 1 ? `Se agenda 1 ${med ? 'consulta' : 'sesión'} el ${labelDate(first)} (${dl}).`
      : `Se agendan ${n} ${unit} los ${dl}. La primera cae el ${labelDate(first)} y la última aprox. el ${labelDate(last)}.`;
  };
  // Tipo de sesión: se elige al crear el tratamiento; si se continúa uno, se muestra el que tiene.
  const syncType = () => {
    const pl = M.tid && M.pid && S.patients[M.pid] && S.patients[M.pid].plans[M.tid];
    const box = $('#typeBox'), fixed = $('#typeFixed');
    box.hidden = !!pl; fixed.hidden = !pl;
    if (pl) fixed.textContent = 'Tipo de sesión: ' + (planTypeText(pl) || 'sin indicar');
    { const keep = chosenDays(); renderDays(keep.length ? keep : [d]); }
    const { type } = chosenType();
    box.querySelectorAll('[data-for]').forEach(x => { x.hidden = x.dataset.for !== type; });
    // Entrenamiento: la cantidad sale de la frecuencia y del mes; práctica diferenciada: sin tope.
    $('#countFld').hidden = isTraining();
    f.count.max = maxCount();
  };
  const applyPlanSel = () => {
    const sel = af.querySelector('[name=planSel]');
    if (sel && sel.value !== 'new') {
      const pl = S.patients[M.pid].plans[sel.value]; M.tid = sel.value;
      f.dx.value = pl.dx || ''; f.count.max = maxCount(); f.count.value = Math.max(1, pl.total - pl.placed); // se pueden agendar más que las que quedan: el tratamiento se amplía
      const pd = planDays(pl);
      M.hours = {}; pd.forEach(x => { M.hours[x] = patHour(pl, x, { h, m }, med); });
      const ds = pd.length ? pd : [d];
      renderDays(ds);
      $('#dhint').textContent = pd.length ? '(los del tratamiento; podés cambiarlos)' : '';
      syncType(); updatePrev();
      // Inicio propuesto: el primer día del esquema después de la última sesión (sin feriados ni agenda cancelada).
      const tok = M.tid; const cd = chosenDays();
      nextPlanDate(M.proId, pl, M.date, cd.length ? cd : ds, hourOf).then(dt => { if (M && M.tid === tok && f.from) { f.from.value = dt; updatePrev(); } });
      return;
    }
    M.tid = null; M.hours = {}; f.count.max = maxCount(); if (sel) f.count.value = med ? 1 : 10;
    renderDays([d]); f.from.value = M.date; $('#dhint').textContent = '';
    syncType(); updatePrev();
  };
  const refreshPlanBox = () => {
    const pt = M.pid && S.patients[M.pid];
    if (!pt) { planBox.innerHTML = ''; M.tid = null; syncType(); return; }
    const act = planActive(pt, M.proId); const withRem = act.filter(([, pl]) => pl.total - pl.placed > 0);
    planBox.innerHTML = withRem.length
      ? `<label class="fld"><span>Tratamiento</span><select name="planSel">${withRem.map(([tid, pl]) => `<option value="${tid}">Continuar: ${esc(pl.dx || 'sin diagnóstico')}${planTypeText(pl) ? ' · ' + esc(planTypeText(pl)) : ''} (quedan ${pl.total - pl.placed} de ${pl.total})</option>`).join('')}<option value="new">Nuevo tratamiento</option></select></label>`
      : (act.length ? '<p class="hint">Tiene un tratamiento en curso con todas las sesiones ya agendadas. Se crea uno nuevo.</p>' : '<p class="hint">Paciente que vuelve: se crea un nuevo tratamiento y queda en su historial.</p>');
    applyPlanSel();
  };
  const link = pid => {
    const p = S.patients[pid]; if (!p) return;
    M.pid = pid; f.name.value = p.name || ''; f.dni.value = p.dni || ''; f.phone.value = p.phone || ''; f.insurance.value = p.insurance || ''; f.affiliate.value = p.affiliate || '';
    plink.hidden = false; plink.innerHTML = 'Paciente existente: sus datos se actualizan al guardar. <button type="button" class="btn ghost small" data-unlink>Desvincular</button>';
    sug.innerHTML = ''; refreshPlanBox();
  };
  const unlink = () => { M.pid = null; M.tid = null; M.hours = {}; plink.hidden = true; planBox.innerHTML = ''; renderDays([d]); f.from.value = M.date; $('#dhint').textContent = ''; syncType(); updatePrev(); };
  const renderSug = () => {
    if (M.pid) { sug.innerHTML = ''; return; }
    const q = norm(f.name.value).trim(); if (q.length < 2) { sug.innerHTML = ''; return; }
    const res = visiblePatients().filter(([, p]) => norm(p.name + ' ' + (p.dni || '')).includes(q)).slice(0, 5);
    sug.innerHTML = res.map(([id, p]) => `<button type="button" class="sugi" data-sug="${id}"><b>${esc(p.name)}</b><small>${esc([p.dni, p.insurance, planActive(p).length ? 'En tratamiento' : 'Sin tratamiento activo'].filter(Boolean).join(' · '))}</small></button>`).join('');
  };
  af.addEventListener('input', e => { if (e.target.name === 'name') renderSug(); if (e.target.name === 'count') updatePrev(); });
  af.addEventListener('change', e => { if (e.target.name === 'd' || e.target.name === 'from' || e.target.id === 'ingchk') updatePrev(); if (e.target.name === 'planSel') applyPlanSel(); if (e.target.name === 'stype' || e.target.name === 'freq') { syncType(); updatePrev(); } });
  af.addEventListener('click', e => {
    const sg = e.target.closest('[data-sug]'); if (sg) link(sg.dataset.sug);
    if (e.target.closest('[data-unlink]')) unlink();
    if (e.target.closest('[data-absall]') && M.abs && M.abs.alt) { const all = M.abs.alt.days; af.querySelectorAll('input[name=d]').forEach(x => { if (!x.disabled) x.checked = all.includes(+x.value); }); updatePrev(); saveDraft(); }
  });
  syncType(); updatePrev();

  // Borrador: se guarda con cada cambio y se recupera al volver a abrir este horario.
  const dk = Drafts.key(M.proId, M.date, M.h, M.m); const note = $('#draftnote');
  const FIELDS = ['name', 'dni', 'phone', 'insurance', 'affiliate', 'dx', 'note', 'count', 'stype', 'freq'];
  const saveDraft = () => {
    if (!M) return;
    const v = { pid: M.pid, tid: M.tid, days: chosenDays(), sob: !!(so && so.checked), ts: Date.now() };
    FIELDS.forEach(k => { if (f[k]) v[k] = f[k].value; });
    const typed = M.pid || ['name', 'dni', 'phone', 'insurance', 'affiliate', 'dx', 'note'].some(k => (v[k] || '').trim());
    Drafts.set(dk, typed ? v : null); M.draftChanged = true; note.hidden = !typed;
  };
  const dr0 = Drafts.get(dk);
  if (dr0) {
    if (dr0.pid && S.patients[dr0.pid]) link(dr0.pid);
    const ps = af.querySelector('[name=planSel]'); if (ps && dr0.tid && [...ps.options].some(o => o.value === dr0.tid)) { ps.value = dr0.tid; applyPlanSel(); }
    FIELDS.forEach(k => { if (f[k] && dr0[k] != null && (k !== 'stype' || [...f.stype.options].some(o => o.value === dr0.stype))) f[k].value = dr0[k]; });
    if (Array.isArray(dr0.days)) af.querySelectorAll('input[name=d]').forEach(x => { if (!x.disabled) x.checked = dr0.days.includes(+x.value); });
    if (so) so.checked = !!dr0.sob;
    syncType(); updatePrev(); note.hidden = false;
  }
  af.addEventListener('input', saveDraft); af.addEventListener('change', saveDraft);
  af.addEventListener('click', e => {
    if (e.target.closest('[data-sug]') || e.target.closest('[data-unlink]')) setTimeout(saveDraft);
    if (e.target.closest('[data-dropdraft]')) { Drafts.set(dk, null); M.draftChanged = true; af.reset(); unlink(); syncType(); updatePrev(); note.hidden = true; }
  });

  let firstOnly = false;
  af.querySelector('[data-firstonly]').onclick = () => { firstOnly = true; af.requestSubmit(); };
  af.onsubmit = async e => {
    e.preventDefault();
    const only = firstOnly; firstOnly = false;
    if (!canEditAgenda(M.proId)) return toast('No tenés permiso sobre esta agenda.');
    const name = f.name.value.trim(); if (!name) return;
    const chosen = chosenDays();
    if (!chosen.length) { const ty = typeNow(); return toast(ty && works(pro, d, M.h) && !works(pro, d, M.h, ty) ? `La franja de las ${M.h} h de ${pro.name} no admite ${SESSION_TYPES[ty] || ty}. Elegí otro tipo de sesión u otro horario.` : 'Elegí al menos un día.'); }
    const startDate = f.from.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return toast('Elegí la fecha de inicio en el calendario.');
    const hours = Object.fromEntries(chosen.map(x => [x, hourOf(x)]));
    const { type, spec } = chosenType();
    const count = Math.max(1, Math.min(maxCount(), parseInt(f.count.value, 10) || 1));
    const training = isTraining(), freq = type === 'entrenamiento' ? f.freq.value : null, practice = type === 'practica' ? practiceKey(spec) : null;
    if (training && freq !== 'libre' && chosen.length !== +freq) return toast(`Entrenamiento ${TRAINING_FREQ[freq]}: elegí ${freq} ${freq === '1' ? 'día' : 'días'} de la semana.`);
    const pact = !!(f.pact && f.pact.checked);
    let abs = null; let reader = agendaReader(M.proId);
    if (!only && !training && count > 1) { try { abs = await absenceCheck(M.proId, startDate, M.h, chosen, count, reader); } catch (er) { abs = null; } }
    if (abs && !pact && !(await confirmBox(absenceText(abs, pro, count) + ' ¿Agendar igual?', 'Igual agendar', 'Volver', 'Pausa de más de una semana', true))) return;
    if (abs && !pact) reader = agendaReader(M.proId); // después de una pregunta se vuelve a leer la agenda (otra persona pudo agendar en el medio)
    const first = !only && ingOn() ? { date: M.date, d, h: M.h, m: med ? M.m : null } : null;
    const btn = af.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const args = { reader, pause: abs ? { from: abs.from, to: abs.to, days: abs.span, pact, by: S.me, at: Date.now() } : null, proId: M.proId, startDate: first ? contFrom() : startDate, first, h: M.h, m: M.m, hours, sob: !!(so && so.checked), days: chosen, count, pid: M.pid, tid: M.tid,
        name, dni: f.dni.value.trim(), phone: f.phone.value.trim(), insurance: f.insurance.value.trim(), affiliate: f.affiliate.value.trim(), dx: f.dx.value.trim(), note: f.note.value.trim(), type, spec, freq, practice, until: training ? monthAfter(startDate) : null, firstOnly: only };
      // Turnos con el cupo completo: se avisa y se pregunta si van como sobreturno o se saltean.
      const pv = await addSessions(Object.assign({}, args, { dry: true }));
      if (pv.full && pv.full.length) {
        const c = await choiceBox(`${pv.full.length === 1 ? 'Esta fecha tiene' : 'Estas fechas tienen'} el cupo completo: ${datesList(pv.full)}. ${FULL_Q}`, 'Cupo completo',
          fullOpts('Agendar como sobreturno', 'Saltear esas fechas', 'Volver'));
        if (!c) { btn.disabled = false; return; }
        args.sobFull = c === 'sob'; args.reader = agendaReader(M.proId);
      }
      // Apenas están calculados los turnos se muestran en la agenda y se cierra la ventana, sin esperar al servidor.
      // Si el guardado falla, la agenda vuelve a como estaba y el borrador queda para reintentar.
      let undoPaint = null; const draft = Drafts.get(dk), mine = M;
      args.onSave = list => { undoPaint = paintSaved(list); Drafts.set(dk, null); if (M === mine) { M.draftChanged = true; closeModal(); } };
      let r;
      try { r = await addSessions(args); }
      catch (er) {
        if (!undoPaint) throw er;
        console.error(er); undoPaint(); if (draft) Drafts.set(dk, draft); if (S.tab === 'agenda') renderView(true);
        toast('No se pudo guardar el turno. Quedó como borrador: abrí el horario y volvé a confirmarlo.'); return;
      }
      if (!r.ok) toast('No se pudo agendar: los turnos están completos, fuera del horario o en días cerrados.');
      else if (only) toast('Primera sesión agendada. Tocala en la agenda para agendar las restantes.');
      else toast(`${r.ok} ${r.ok === 1 ? 'sesión agendada' : 'sesiones agendadas'}${r.first ? ' desde el ' + labelDate(r.first) : ''}` + (args.sobFull && r.full.length ? ` · ${r.full.length} como sobreturno` : '') + (r.ingSkip ? ' · el turno de ingreso estaba completo o cerrado: arranca en los días pactados' : '') + (r.skipped ? ` · ${r.skipped} fechas salteadas (completas o fuera de horario)` : ''));
      if (r.ok) { if (M === mine) { Drafts.set(dk, null); M.draftChanged = true; closeModal(); } return; } // turno confirmado: se cierra
    } catch (er) { console.error(er); toast('No se pudo guardar. Revisá tu permiso de edición.'); }
    btn.disabled = false;
  };
}

// Muestra en la agenda y en las fichas lo que se está guardando, sin esperar la respuesta del servidor (la próxima
// actualización trae lo mismo desde la base). Devuelve una función que deja todo como estaba, si el guardado falla.
function paintSaved(list) {
  const prevA = {}, prevP = {};
  for (const w of list) {
    if (w.c === 'agenda' && w.d && w.d.week === S.week && (isSec() || w.d.proId === S.me)) { prevA[w.id] = S.agenda[w.id]; S.agenda[w.id] = clone(w.d); }
    else if (w.c === 'patients') { prevP[w.id] = S.patients[w.id]; S.patients[w.id] = clone(w.d); }
  }
  if (S.tab === 'agenda' && Object.keys(prevA).length) renderGrid();
  return () => {
    for (const [id, d] of Object.entries(prevA)) { if (d === undefined) delete S.agenda[id]; else S.agenda[id] = d; }
    for (const [id, d] of Object.entries(prevP)) { if (d === undefined) delete S.patients[id]; else S.patients[id] = d; }
  };
}

/* ---- ausencias del profesional ----
   Un tratamiento no debería quedar en pausa más de una semana por ausencia del profesional (licencia, vacaciones,
   congreso, enfermedad...). Importa la duración, no el motivo: cuenta toda agenda cancelada salvo "Cierre del centro".
   Si al agendar las sesiones quedan a los dos lados de una ausencia de más de 7 días, se avisa (no se bloquea). */
const ABS_MAX_DAYS = 7;
const isProAbsence = b => !!b && !/^(Cierre del centro|Feriado)/i.test(b.reason || '');
// Semanas de agenda de un profesional leídas una sola vez por acción: el aviso de ausencia, la simulación (cupo completo)
// y el alta comparten la misma lectura, y las semanas que se van a usar se piden todas juntas en vez de una por una.
// Quien la usa para escribir no debe tocar el objeto devuelto salvo para guardarlo (la simulación trabaja sobre una copia).
function agendaReader(proId) {
  const m = new Map();
  // Las semanas que faltan se piden todas en un solo pedido (antes, un pedido por semana).
  const load = wks => {
    const need = [...new Set(wks)].filter(wk => !m.has(wk)); if (!need.length) return;
    const all = Store.getAgendas(need.map(wk => wk + '_' + proId));
    need.forEach(wk => { const p = all.then(r => r[wk + '_' + proId] || null); p.catch(() => {}); m.set(wk, p); });
  };
  const span = (from, weeks) => { let x = parse(mondayKey(from)); const l = []; for (let i = 0; i < weeks; i++) { l.push(fmt(x)); x = addDays(x, 7); } return l; };
  // Si falta una semana (el recorrido siguió más allá de lo previsto), se traen también las 7 siguientes.
  const get = wk => { if (!m.has(wk)) load(span(wk, 8)); return m.get(wk); };
  get.prefetch = (from, weeks) => load(span(from, weeks));
  return get;
}
async function absenceCheck(proId, startDate, h, days, count, reader) {
  const pro = S.users[proId]; if (!pro || count < 2 || !days.length) return null;
  const rd = reader || agendaReader(proId);
  rd.prefetch(startDate, Math.min(12, Math.ceil(count / days.length) + 1));
  const docFor = async date => { try { return await rd(mondayKey(date)); } catch (e) { return null; } };
  const absAt = async date => { const b = blockAt(await docFor(date), date, h); return isProAbsence(b) ? b : null; };
  // Mismo recorrido que al agendar (sin mirar el cupo): qué sesiones caen antes y después de cada ausencia.
  const placed = [], hits = [];
  for (const { d, date } of candidates(startDate, days, weeksFor(count, days))) {
    if (placed.length >= count) break;
    if (!works(pro, d, h)) continue;
    if (await absAt(date)) { hits.push({ date, before: placed.length }); continue; }
    placed.push(date);
  }
  // Días que no cortan una ausencia: los que el profesional no atiende a esa hora y los feriados.
  const passive = date => !works(pro, parse(date).getDay(), h) || closedAt(date, h);
  const seen = new Set();
  for (const hit of hits) {
    if (!hit.before || hit.before >= placed.length || seen.has(hit.before)) continue;
    seen.add(hit.before);
    let from = hit.date, to = hit.date; const b0 = await absAt(hit.date);
    for (let i = 1, x = hit.date; i < 120; i++) { x = fmt(addDays(parse(x), -1)); if (await absAt(x)) from = x; else if (!passive(x)) break; }
    for (let i = 1, x = hit.date; i < 120; i++) { x = fmt(addDays(parse(x), 1)); if (await absAt(x)) to = x; else if (!passive(x)) break; }
    const span = Math.round((parse(to) - parse(from)) / 864e5) + 1;
    if (span <= ABS_MAX_DAYS) continue;
    const k = hit.before;
    const res = { from, to, span, reason: (b0 && b0.reason || '').split(':')[0], before: k, total: placed.length, after: placed.slice(k), lastBefore: placed[k - 1] };
    // Alternativa: todos los días que el profesional atiende a esa hora, para terminar antes de la ausencia.
    const all = ORDER.filter(x => S.cfg.days.includes(x) && works(pro, x, h));
    if (all.length > days.length) {
      let n = 0, last = '';
      for (const { d, date } of candidates(startDate, all, weeksFor(count, all))) {
        if (date >= from || n >= count) break;
        if (!works(pro, d, h) || await absAt(date)) continue;
        n++; last = date;
      }
      res.alt = { days: all, fits: n, last, ok: n >= count };
    }
    return res;
  }
  return null;
}
function absenceText(a, pro, count) {
  const per = `del ${labelDate(a.from)} al ${labelDate(a.to)}`;
  let s = `${pro.name} no atiende ${per}${a.reason ? ' (' + a.reason.toLowerCase() + ')' : ''}: son ${a.span} días, más de una semana. `
    + `Con estos días entran ${a.before} de las ${count} sesiones antes; ${a.after.length === 1 ? 'la otra queda' : 'las otras ' + a.after.length + ' quedan'} para después (${a.after.slice(0, 3).map(labelDate).join(', ')}${a.after.length > 3 ? '…' : ''}).`;
  const ix = (a.alt ? a.alt.days : []).map(x => ORDER.indexOf(x)); const seq = ix.length > 2 && ix.every((v, i) => !i || v === ix[i - 1] + 1);
  const dtx = a.alt ? (seq ? `de ${DAYS[a.alt.days[0]].toLowerCase()} a ${DAYS[a.alt.days[a.alt.days.length - 1]].toLowerCase()}` : a.alt.days.map(x => DAYS_S[x].toLowerCase()).join(', ')) : '';
  if (a.alt && a.alt.ok) s += ` Para terminar antes: agendando ${dtx} entran las ${count} y la última es el ${labelDate(a.alt.last)}.`;
  else if (a.alt) s += ` Ni agendando todos los días que atiende entran todas (${a.alt.fits} de ${count}): conviene empezar después de la ausencia o acordar la pausa con el paciente.`;
  else s += ' Conviene empezar después de la ausencia o acordar la pausa con el paciente.';
  return s;
}

/* ---- alta de sesiones según cantidad y días ---- */
// Al continuar un tratamiento se pueden agendar más sesiones que las que le quedan: el total se amplía
// (hasta 200, el mismo tope que "Sesiones totales" en la ficha; sin tope en práctica diferenciada).
// El pase de entrenamiento no se amplía: su cantidad sale del mes.
const PLAN_MAX = 200;
const planRoom = pl => {
  const left = pl.total - (pl.placed || 0);
  if (pl.until) return left;
  return Math.max(left, pl.type === 'practica' ? Infinity : PLAN_MAX - (pl.placed || 0));
};
const extraText = (pl, n) => {
  if (!pl || pl.until) return '';
  const left = Math.max(0, pl.total - (pl.placed || 0)), n2 = Math.min(n, planRoom(pl));
  if (n2 <= left) return '';
  return `El tratamiento pasa de ${pl.total} a ${(pl.placed || 0) + n2} sesiones${n2 < n ? ` (tope ${PLAN_MAX})` : ''}.`;
};
async function addSessions(o) {
  if (!canEditAgenda(o.proId)) throw new Error('permiso');
  const pro = S.users[o.proId]; const med = isMed(pro); const cap = S.cfg.cap; const now = Date.now();
  // Las semanas se empiezan a pedir ya, al mismo tiempo que la ficha (antes la ficha iba primero y después la agenda).
  const rd = o.reader || agendaReader(o.proId);
  { const d0 = o.first ? o.first.date : o.startDate; if (!o.firstOnly && /^\d{4}-\d{2}-\d{2}$/.test(d0 || '')) rd.prefetch(d0, Math.min(12, Math.ceil((o.count || 1) / Math.max(1, o.days.length)) + 1)); }
  // La ficha leída por la simulación de hace un instante (menos de 5 s) se reusa; si no, se vuelve a leer.
  if (o.pid && !(rd.pt && rd.pt.id === o.pid && Date.now() - rd.pt.t < 5000)) rd.pt = { id: o.pid, t: Date.now(), p: Store.getPatient(o.pid) };
  let pid = o.pid; let pt = pid ? clone(await rd.pt.p) : null;
  const isNewPt = !pt;
  if (!pt) { pid = 'p' + uid(); pt = { name: '', plans: {}, pros: [], created: now }; }
  Object.assign(pt, { name: o.name, dni: o.dni, phone: o.phone, insurance: o.insurance, affiliate: o.affiliate, updated: now });
  pt.plans = pt.plans || {}; pt.pros = pt.pros || [];
  if (!pt.pros.includes(o.proId)) pt.pros.push(o.proId);
  let tid = o.tid; let pl = tid && pt.plans[tid]; let count = o.count;
  // Hora de cada día: la del esquema elegido (o.hours) o, si no viene, la del turno tocado.
  const hourOf = d => (o.hours && o.hours[d]) || { h: o.h, m: med ? o.m : null };
  const newPat = Object.fromEntries(o.days.map(d => { const x = hourOf(d); return [d, { h: x.h, m: med ? x.m : null }]; }));
  // Continuación (de un tratamiento existente o uno nuevo que sigue a otro): se buscan los días del esquema desde la fecha
  // de inicio, aunque sea una sola sesión, en vez de tomar esa fecha tal cual (que podría ser un sábado o un feriado).
  const cont = !!pl || !!o.cont;
  if (pl) { count = Math.min(count, planRoom(pl)); if (count <= 0) return { ok: 0, skipped: 0 }; if (o.dx) pl.dx = o.dx; }
  else { tid = 't' + uid(); pl = pt.plans[tid] = { proId: o.proId, total: count, placed: 0, recUsed: 0, dx: o.dx || '', status: 'activo', type: o.type || 'rehabilitacion', ...(o.spec ? { spec: o.spec } : {}), ...(o.freq ? { freq: o.freq } : {}), ...(o.practice ? { practice: o.practice } : {}), ...(o.until ? { until: o.until } : {}), ...(o.cont ? { cont: o.cont } : {}), start: o.first ? o.first.date : o.startDate, created: now, pat: newPat }; }
  const fresh = !o.tid;
  const monthDates = () => [...candidates(o.startDate, o.days, 6)].filter(x => x.date < pl.until);
  let cands;
  if (o.firstOnly) {
    // Solo la primera sesión: el tratamiento queda con el total previsto y el resto se agenda después desde esa sesión.
    if (fresh) pl.total = Math.max(1, pl.until ? monthDates().length : o.count);
    count = 1; cands = [{ d: parse(o.startDate).getDay(), date: o.startDate }];
  } else if (pl.until) {
    // Entrenamiento: todas las fechas de los días elegidos dentro del mes (lo que no entra se saltea).
    if (fresh) count = 999;
    cands = monthDates();
  } else if (o.first) {
    // Ingreso: la primera sesión va en el turno tocado (aunque ese día no sea de los pactados); las demás siguen el esquema.
    cands = [{ d: o.first.d, date: o.first.date, hr: { h: o.first.h, m: o.first.m }, ing: true }, ...candidates(o.startDate, o.days, weeksFor(count, o.days))];
  } else cands = count === 1 && !cont ? [{ d: parse(o.startDate).getDay(), date: o.startDate }] : candidates(o.startDate, o.days, weeksFor(count, o.days));
  let ok = 0, skipped = 0, n = pl.placed, lastPlaced = '', firstPlaced = '', ingSkip = false; const full = [];
  // o.dry: solo calcula (fechas con cupo completo, primera y última) sin guardar nada, sobre una copia de cada semana.
  // Las semanas se leen con o.reader (compartido con la simulación y el aviso de ausencia) y se guardan todas juntas al final.
  if (!o.firstOnly) rd.prefetch(o.first ? o.first.date : o.startDate, pl.until ? 6 : Math.min(12, Math.ceil(count / Math.max(1, o.days.length)) + (count > 1 ? 1 : 0)));
  const wdocs = new Map(), dirty = new Set();
  const weekDoc = async wk => {
    if (!wdocs.has(wk)) { const raw = await rd(wk); const doc = (o.dry ? clone(raw) : raw) || { week: wk, proId: o.proId, slots: {} }; doc.slots = doc.slots || {}; wdocs.set(wk, doc); }
    return wdocs.get(wk);
  };
  for (const c of cands) {
    const { d, date } = c;
    if (ok >= count) break;
    const wk = mondayKey(date); const curDoc = await weekDoc(wk);
    const hr = c.hr || hourOf(d); const key = slotKey(date, hr.h, med ? hr.m : null); const arr = curDoc.slots[key] || [];
    const occ = arr.filter(occupies); const reg = occ.filter(p => !p.sob).length, sobN = occ.length - reg;
    let fits = med ? (o.sob ? sobN < S.cfg.sobre : reg < 1) : occ.length < capAt(pro, hr.h); let asSob = med && o.sob;
    const shut = !works(pro, d, hr.h, pl.type) || closedAt(date, hr.h) || blockAt(curDoc, date, hr.h) || (!med && capAt(pro, hr.h) === 0);
    // Cupo completo: se anota para avisar; si se eligió sobreturno, entra como sobreturno (mientras queden sobreturnos).
    if (!shut && !fits && !(med && o.sob)) { full.push(date); if (o.sobFull && sobN < S.cfg.sobre) { fits = true; asSob = true; } }
    if (shut || !fits) { if (c.ing) ingSkip = true; else skipped++; continue; }
    n++;
    const entry = { id: uid(), name: o.name, phone: o.phone, note: o.note, pid, tid, n, series: tid, status: 'prog', by: S.me };
    if (asSob) entry.sob = true;
    arr.push(entry); curDoc.slots[key] = arr; ok++; dirty.add(wk); if (date > lastPlaced) lastPlaced = date; if (!firstPlaced || date < firstPlaced) firstPlaced = date;
  }
  if (o.dry) return { ok, skipped, pid, first: firstPlaced, last: lastPlaced, ingSkip, full };
  // Se pidieron más sesiones que las que quedaban: el tratamiento se amplía hasta cubrirlas.
  if (!fresh && !pl.until && !o.firstOnly && ok > 0 && pl.placed + count > pl.total) pl.total = pl.placed + count;
  if (pl.until && !fresh && !o.firstOnly) pl.total = (pl.placed || 0) + ok; // restantes del pase: lo que entró
  if (pl.until && fresh && !o.firstOnly) pl.total = ok; // el pase del mes queda con las sesiones que se pudieron cargar
  if (ok > 0 && o.pause) { pl.pauses = (pl.pauses || []).filter(x => x.from !== o.pause.from); pl.pauses.push(o.pause); }
  if (ok > 0) {
    pl.placed += ok; if (lastPlaced > (pl.lastDate || '')) pl.lastDate = lastPlaced;
    if (o.tid && !o.firstOnly) pl.pat = newPat;   // si se cambiaron los días, queda el nuevo esquema del tratamiento
    // Semanas y ficha en un solo pedido y una sola transacción: se guarda todo o nada.
    const list = [...dirty].map(wk => ({ c: 'agenda', id: wk + '_' + o.proId, d: wdocs.get(wk) })).concat([{ c: 'patients', id: pid, d: pt }]);
    // o.onSave: la pantalla puede mostrar los turnos ya mismo, sin esperar la respuesta del servidor.
    if (o.onSave) { try { o.onSave(list); } catch (e) { console.error(e); } }
    await Store.saveMany(list);
  }
  return { ok, skipped, pid, first: firstPlaced, last: lastPlaced, ingSkip, full };
}

/* ---- sesiones restantes y continuación, desde una sesión ya agendada ---- */
async function seriesModal(kind, ent, ctx) {
  const pt = await Store.getPatient(ent.pid); const pl = pt && pt.plans && pt.plans[ent.tid];
  if (!pt || !pl) return toast('No se encontró el tratamiento.');
  const pro = S.users[ctx.proId]; const med = isMed(pro); const training = pl.type === 'entrenamiento';
  const left = pl.total - (pl.placed || 0);
  // Restantes: desde el día siguiente a la última sesión agendada. Continuación: desde el día siguiente a esta sesión
  // (en entrenamiento, el mes que sigue al pase actual).
  const after = d => fmt(addDays(parse(d), 1));
  const base = kind === 'rest' ? [ctx.date, pl.lastDate || ''].sort().pop() : ctx.date;
  const start = kind === 'cont' && training && pl.until && pl.until > ctx.date ? pl.until : after(base);
  const untilFor = from => training ? (kind === 'rest' ? pl.until : monthAfter(from)) : null;
  const patDays = planDays(pl);
  const days = ORDER.filter(x => S.cfg.days.includes(x) || patDays.includes(x));
  const pre = patDays.length ? patDays : [parse(ctx.date).getDay()];
  // Cada día se agenda a la hora de su esquema (misma hora de siempre); un día nuevo, a la hora de esta sesión.
  const hourOf = x => patHour(pl, x, { h: ctx.h, m: ctx.m }, med);
  const fmtH = x => { const o = hourOf(x); return med ? tm(o.h, o.m) : hh(o.h); };
  const sameH = patDays.every(x => { const o = hourOf(x); return o.h === hourOf(pre[0]).h && (!med || o.m === hourOf(pre[0]).m); });
  const unit = med ? 'consultas' : 'sesiones';
  const title = kind === 'rest' ? 'Agendar sesiones restantes' : 'Agendar continuación';
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>${title}</h2>
    <p class="sub">${esc(pt.name)} · ${esc(planTypeText(pl) || pl.dx || 'Tratamiento')}${sameH ? ` · ${fmtH(pre[0])} h` : ''}</p>
    <form id="sf" autocomplete="off">
      ${training ? `<p class="hint" id="trh"></p>`
        : `<label class="fld"><span>Cantidad de ${unit}</span><input type="number" name="count" min="1" max="${pl.type === 'practica' ? 999 : 60}" value="${kind === 'rest' ? Math.max(1, left) : pl.total}" inputmode="numeric" style="max-width:140px"></label>`}
      <div class="fld"><span>Desde <small>(tocá para abrir el calendario)</small></span>
        <div class="dpick"><input type="date" name="from" value="${start}" required></div></div>
      <div class="fld"><span>Días de la semana ${patDays.length ? '<small>(los del tratamiento; podés cambiarlos)</small>' : ''}</span>
        <div class="chips">${days.map(x => { const ok = works(pro, x, hourOf(x).h, pl.type); return `<label class="chip"><input type="checkbox" name="d" value="${x}" ${pre.includes(x) && ok ? 'checked' : ''} ${ok ? '' : 'disabled'}><span>${DAYS_S[x]}${sameH ? '' : `<small>${fmtH(x)}</small>`}</span></label>`; }).join('')}</div>
        <small id="sprev"></small></div>
      <button class="btn" type="submit">${title}</button>
    </form>`);
  $('#modal').onclick = e => { if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) closeModal(); };
  const f = $('#sf');
  const chosenDays = () => [...f.querySelectorAll('input[name=d]:checked')].map(x => +x.value);
  const fromDate = () => (/^\d{4}-\d{2}-\d{2}$/.test(f.elements.from.value) ? f.elements.from.value : start);
  const prev = () => {
    const out = $('#sprev'); if (!out) return; const ds = chosenDays(); const from = fromDate();
    if (!ds.length) { out.textContent = 'Elegí al menos un día.'; return; }
    const dl = ds.map(x => `${DAYS_S[x]} ${fmtH(x)}`).join(', ');
    if (training) {
      const u = untilFor(from); const n2 = [...candidates(from, ds, 6)].filter(x => x.date < u);
      const th = $('#trh'); if (th) th.textContent = `${kind === 'rest' ? 'Se cargan las sesiones que faltan del pase' : 'Se carga el mes siguiente del pase'} (${TRAINING_FREQ[pl.freq] || ''}), hasta el ${labelDate(fmt(addDays(parse(u), -1)))}.`;
      out.textContent = n2.length ? `Los ${dl}. La primera cae el ${labelDate(n2[0].date)} y la última aprox. el ${labelDate(n2[n2.length - 1].date)}.` : 'No hay fechas disponibles con esos días.';
      return;
    }
    const n = Math.max(1, parseInt(f.elements.count.value, 10) || 1);
    let first = null, last = from, c = 0;
    for (const x of candidates(from, ds, weeksFor(n, ds))) { c++; if (!first) first = x.date; last = x.date; if (c >= n) break; }
    if (!first) { out.textContent = 'No hay fechas disponibles con esos días.'; return; }
    out.textContent = n === 1 ? `Se agenda 1 ${med ? 'consulta' : 'sesión'} el ${labelDate(first)} (${dl}).`
      : `Se agendan ${n} ${unit} los ${dl}. La primera cae el ${labelDate(first)} y la última aprox. el ${labelDate(last)}.`;
    if (kind === 'rest') { const xt = extraText(pl, n); if (xt) out.textContent += ' ' + xt; }
  };
  f.elements.from.addEventListener('click', () => { try { f.elements.from.showPicker && f.elements.from.showPicker(); } catch (er) {} });
  f.addEventListener('change', prev); f.addEventListener('input', e => { if (e.target.name === 'count') prev(); });
  prev();
  // Inicio propuesto: el primer día del esquema (no el día siguiente a secas, que puede ser sábado), salteando feriados
  // y días con la agenda cancelada. En el pase de entrenamiento se arranca donde termina el pase actual.
  if (!(kind === 'cont' && training && pl.until && pl.until > ctx.date)) {
    nextPlanDate(ctx.proId, kind === 'rest' ? pl : null, start, pre, hourOf).then(dt => {
      if (f.isConnected && !f.dataset.touched) { f.elements.from.value = dt; prev(); }
    });
  }
  f.elements.from.addEventListener('change', () => { f.dataset.touched = '1'; });
  f.onsubmit = async e => {
    e.preventDefault();
    const chosen = chosenDays();
    if (!chosen.length) return toast('Elegí al menos un día.');
    const start = f.elements.from.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return toast('Elegí la fecha de inicio en el calendario.');
    const until = untilFor(start);
    const hours = Object.fromEntries(chosen.map(x => [x, hourOf(x)]));
    if (training && pl.freq && pl.freq !== 'libre' && chosen.length !== +pl.freq) return toast(`Entrenamiento ${TRAINING_FREQ[pl.freq]}: elegí ${pl.freq} ${pl.freq === '1' ? 'día' : 'días'} de la semana.`);
    const count = training ? 999 : Math.max(1, Math.min(+f.count.max, parseInt(f.count.value, 10) || 1));
    let abs = null; let reader = agendaReader(ctx.proId);
    if (!training && count > 1) { try { abs = await absenceCheck(ctx.proId, start, ctx.h, chosen, count, reader); } catch (er) { abs = null; } }
    if (abs && !(await confirmBox(absenceText(abs, pro, count) + ' ¿Agendar igual?', 'Igual agendar', 'Volver', 'Pausa de más de una semana', true))) return;
    if (abs) reader = agendaReader(ctx.proId);
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    const common = { reader, pause: abs ? { from: abs.from, to: abs.to, days: abs.span, pact: false, by: S.me, at: Date.now() } : null, proId: ctx.proId, startDate: start, h: ctx.h, m: ctx.m, hours, days: chosen, count, pid: ent.pid,
      name: pt.name, dni: pt.dni, phone: pt.phone, insurance: pt.insurance, affiliate: pt.affiliate, note: '' };
    try {
      const r = kind === 'rest'
        ? await addSessions({ ...common, tid: ent.tid })
        : await addSessions({ ...common, tid: null, cont: ent.tid, dx: pl.dx, type: pl.type, spec: pl.spec, freq: pl.freq, practice: pl.practice, until });
      if (!r.ok) { toast('No se pudo agendar: los turnos están completos, fuera del horario o en días cerrados.'); btn.disabled = false; return; }
      closeModal();
      toast(`${r.ok} ${r.ok === 1 ? 'sesión agendada' : 'sesiones agendadas'}${r.first ? ' desde el ' + labelDate(r.first) : ''}` + (r.skipped ? ` · ${r.skipped} fechas salteadas (completas o fuera de horario)` : ''));
    } catch (er) { console.error(er); toast('No se pudo guardar. Revisá tu permiso de edición.'); btn.disabled = false; }
  };
}

async function adjustPlan(pid, tid, dPlaced, dRec, finalize) {
  if (!pid || !tid || (!dPlaced && !dRec && !finalize)) return;
  const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid]; if (!pl) return;
  pl.placed = Math.max(0, (pl.placed || 0) + dPlaced); pl.recUsed = Math.max(0, (pl.recUsed || 0) + dRec);
  if (finalize) { pl.status = 'finalizado'; pl.endNote = 'Abandono: se borraron las sesiones no realizadas'; pl.endAt = Date.now(); }
  await Store.setPatient(pid, pt);
}

async function setStatus(proId, date, key, eid, status) {
  if (!canEditAgenda(proId)) throw new Error('permiso');
  const id = mondayKey(date) + '_' + proId; const doc = await Store.getAgenda(id); if (!doc) return;
  const ent = ((doc.slots || {})[key] || []).find(p => p.id === eid); if (!ent) return;
  ent.status = status; await Store.setAgenda(id, doc);
}

async function removePatient(proId, date, key, pid, whole) {
  if (!canEditAgenda(proId)) throw new Error('permiso');
  const wk0 = mondayKey(date); const id0 = wk0 + '_' + proId;
  const doc0 = await Store.getAgenda(id0);
  const ent = ((doc0 && doc0.slots && doc0.slots[key]) || []).find(p => p.id === pid);
  const sid = ent ? ent.series : '';
  if (!whole || !sid) {
    if (!doc0 || !ent) return;
    doc0.slots[key] = (doc0.slots[key] || []).filter(p => p.id !== pid);
    if (!doc0.slots[key].length) delete doc0.slots[key];
    await Store.setAgenda(id0, doc0);
    if (ent.rec) await adjustPlan(ent.pid, ent.tid, 0, -1); else await adjustPlan(ent.pid, ent.tid, -1, 0);
    return;
  }
  let dP = 0, dR = 0;
  const start = mondayOf(parse(date));
  for (let w = 0; w < 60; w++) {
    const id = fmt(addDays(start, 7 * w)) + '_' + proId;
    const cur = w === 0 ? doc0 : await Store.getAgenda(id);
    if (!cur || !cur.slots) continue;
    let ch = false;
    Object.keys(cur.slots).forEach(k => {
      if (k.split('_')[0] < date) return;
      const arr = cur.slots[k];
      const n = arr.filter(p => !(p.series === sid && (p.status || 'prog') === 'prog'));
      arr.forEach(p => { if (p.series === sid && (p.status || 'prog') === 'prog') { if (p.rec) dR++; else dP++; } });
      if (n.length !== arr.length) { ch = true; if (n.length) cur.slots[k] = n; else delete cur.slots[k]; }
    });
    if (ch) await Store.setAgenda(id, cur);
  }
  await adjustPlan(ent.pid, ent.tid, -dP, -dR);
}

/* ---- recuperos ---- */
function startRecover(ent, key) {
  S.sel = null;
  S.recover = { proId: M.proId, date: M.date, key, eid: ent.id, pid: ent.pid, tid: ent.tid, n: ent.n, f: ent.f, name: pname(ent), phone: ent.phone || '', note: ent.note || '' };
  closeModal(); renderRecoverBar(); toast('Elegí en la agenda el turno donde se recupera la sesión.');
}
function renderRecoverBar() {
  const b = $('#rbar'); if (!b) return;
  if (S.moving) {
    b.innerHTML = `<div class="rbar"><span><b>Reagendando a ${esc(S.moving.name)}.</b> Tocá el turno nuevo (podés cambiar de semana con las flechas).</span><button class="btn ghost small" id="rcancel">Cancelar</button></div>`;
    $('#rcancel').onclick = () => { S.moving = null; renderRecoverBar(); };
    return;
  }
  const r = S.recover;
  if (!r) { b.innerHTML = ''; return; }
  const pt = S.patients[r.pid]; const pl = pt && pt.plans && pt.plans[r.tid];
  b.innerHTML = `<div class="rbar"><span><b>Recuperando ${r.f ? 'la falta ' + r.f : 'la sesión' + (r.n ? ' ' + r.n : '')} de ${esc(r.name)}.</b> Tocá un turno libre de esta agenda${pl ? ` (recuperos usados: ${pl.recUsed || 0} de ${S.cfg.maxRec})` : ''}.</span><button class="btn ghost small" id="rcancel">Cancelar</button></div>`;
  $('#rcancel').onclick = () => { S.recover = null; renderRecoverBar(); };
}
async function doRecover(date, h, d, m) {
  const r = S.recover; if (!r) return;
  if (S.proId !== r.proId) { toast('Volvé a la agenda de ' + ((S.users[r.proId] || {}).name || 'ese profesional') + ' para elegir el turno.'); return; }
  if (!canEditAgenda(r.proId)) return toast('No tenés permiso sobre esta agenda.');
  const pro = S.users[r.proId]; const med = isMed(pro);
  try {
    const dest = slotKey(date, h, med ? m : null);
    const docs = {};
    const get = async wk => { const id = wk + '_' + r.proId; if (!docs[id]) { docs[id] = (await Store.getAgenda(id)) || { week: wk, proId: r.proId, slots: {} }; docs[id].slots = docs[id].slots || {}; } return docs[id]; };
    const dd = await get(mondayKey(date)); const arr = dd.slots[dest] || [];
    const occ = arr.filter(occupies);
    const fits = med ? occ.filter(p => !p.sob).length < 1 : occ.length < capAt(pro, h);
    if (!works(pro, d, h) || closedAt(date, h) || blockAt(dd, date, h) || !fits) return toast('Ese turno no está disponible.');
    if (date === r.date && dest === r.key) return toast('Elegí un turno distinto al original.');
    const pt = await Store.getPatient(r.pid); const pl = pt && pt.plans && pt.plans[r.tid];
    if (!pl) return toast('No se encontró el tratamiento del paciente.');
    if ((pl.recUsed || 0) >= S.cfg.maxRec) { S.recover = null; renderRecoverBar(); return toast('Ya se usaron todos los recuperos de este tratamiento.'); }
    arr.push({ id: uid(), name: r.name, phone: r.phone, note: r.note, pid: r.pid, tid: r.tid, n: r.n, series: r.tid, rec: true, recFrom: r.date, status: 'prog', by: S.me });
    dd.slots[dest] = arr;
    const sd = await get(mondayKey(r.date)); const se = (sd.slots[r.key] || []).find(p => p.id === r.eid); if (se) { se.status = 'rec-done'; se.recTo = dest; }
    for (const id of Object.keys(docs)) await Store.setAgenda(id, docs[id]);
    pl.recUsed = (pl.recUsed || 0) + 1; if (date > (pl.lastDate || '')) pl.lastDate = date; pt.updated = Date.now(); await Store.setPatient(r.pid, pt);
    toast(`Sesión recuperada el ${labelDate(date)} a las ${med ? tm(h, m) : hh(h)}. Recuperos usados: ${pl.recUsed} de ${S.cfg.maxRec}.`);
    S.recover = null; renderRecoverBar();
  } catch (er) { console.error(er); toast('No se pudo guardar el recupero.'); }
}

/* ---- reagendar: arrastrar o tocar el nuevo turno ---- */
// Desde Pacientes → Sesiones: abre la agenda del profesional en la semana de la sesión, lista para tocar el turno nuevo.
function moveFromSessions(pid, tid, date, key, eid) {
  const pt = S.patients[pid]; const pl = pt && pt.plans && pt.plans[tid]; if (!pl) return toast('No se encontró el tratamiento.');
  if (!canEditAgenda(pl.proId)) return toast('No tenés permiso sobre esa agenda.');
  S.recover = null;
  S.moving = { proId: pl.proId, date, key, eid, name: pt.name || 'paciente' };
  if (isSec()) S.proId = pl.proId;
  S.week = mondayKey(date); S.mobDay = parse(date).getDay();
  goTab('agenda'); renderRecoverBar();
  toast('Tocá el turno nuevo donde querés pasar la sesión del ' + labelDate(date) + '.');
}
function startMove(ent, key) {
  S.moving = { proId: M.proId, date: M.date, key, eid: ent.id, name: pname(ent) };
  closeModal(); renderRecoverBar(); toast('Tocá el turno nuevo donde querés pasarlo.');
}
async function doMove(date, h, d, m) {
  const mv = S.moving; if (!mv) return;
  if (S.proId !== mv.proId) { toast('Volvé a la agenda de ' + ((S.users[mv.proId] || {}).name || 'ese profesional') + ' para elegir el turno.'); return; }
  const ok = await moveEntry(mv, date, h, d, m);
  if (ok) { S.moving = null; renderRecoverBar(); }
}
async function moveEntry(src, date, h, d, m) {
  if (!canEditAgenda(src.proId)) { toast('No tenés permiso sobre esta agenda.'); return false; }
  const pro = S.users[src.proId]; const med = isMed(pro);
  const destKey = slotKey(date, h, med ? m : null);
  if (date === src.date && destKey === src.key) { toast('Ya está en ese turno.'); return false; }
  try {
    const docs = {};
    const get = async wk => { const id = wk + '_' + src.proId; if (!docs[id]) { docs[id] = (await Store.getAgenda(id)) || { week: wk, proId: src.proId, slots: {} }; docs[id].slots = docs[id].slots || {}; } return docs[id]; };
    const sd = await get(mondayKey(src.date)); const arrS = sd.slots[src.key] || [];
    const idx = arrS.findIndex(p => p.id === src.eid);
    if (idx < 0) { toast('No se encontró el turno original.'); return false; }
    const ent = arrS[idx];
    const dd = await get(mondayKey(date)); const arr = dd.slots[destKey] || [];
    const occ = arr.filter(occupies);
    let fits = true;
    if (occupies(ent) || ent.status === 'cancel') fits = med ? (ent.sob ? occ.filter(p => p.sob).length < S.cfg.sobre : occ.filter(p => !p.sob).length < 1) : occ.length < capAt(pro, h);
    if (!works(pro, d, h) || closedAt(date, h) || blockAt(dd, date, h) || !fits) { toast('Ese turno no está disponible (completo, fuera de horario, feriado o agenda cancelada).'); return false; }
    if (ent.status === 'cancel') { ent.status = 'prog'; delete ent.cancelReason; delete ent.cancelGid; }
    arrS.splice(idx, 1);
    if (arrS.length) sd.slots[src.key] = arrS; else delete sd.slots[src.key];
    arr.push(ent); dd.slots[destKey] = arr;
    for (const id of Object.keys(docs)) await Store.setAgenda(id, docs[id]);
    if (ent.pid && ent.tid) await bumpLast(ent.pid, ent.tid, date);
    toast(`${pname(ent)} reagendado: ${labelDate(date)} a las ${med ? tm(h, m) : hh(h)}.`);
    return true;
  } catch (er) { console.error(er); toast('No se pudo reagendar.'); return false; }
}

const DR = { st: null };
function initDrag() {
  const clearHint = st => { if (st.target) st.target.classList.remove('drop'); st.target = null; };
  const cancel = () => {
    const st = DR.st; if (!st) return;
    clearTimeout(st.timer); clearHint(st);
    if (st.ghost) st.ghost.remove();
    st.ln.classList.remove('dragsrc'); document.body.classList.remove('dragging'); DR.st = null;
  };
  const start = () => {
    const st = DR.st; if (!st || st.active) return;
    st.active = true; document.body.classList.add('dragging'); st.ln.classList.add('dragsrc');
    const nm = st.ln.querySelector('.nm');
    st.ghost = document.createElement('div'); st.ghost.className = 'dragghost'; st.ghost.textContent = nm ? nm.textContent : ''; document.body.appendChild(st.ghost);
    try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {}
  };
  document.addEventListener('pointerdown', e => {
    cancel();
    const g = $('#grid'); if (!g || S.recover || S.moving || S.sel || (e.button != null && e.button > 0)) return;
    const ln = e.target.closest('.ln[data-eid]'); if (!ln || !g.contains(ln) || e.target.closest('.mk')) return;
    if (!canEditAgenda(S.proId)) return;
    const st = DR.st = { ln, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', active: false, timer: null, ghost: null, target: null };
    if (st.touch) st.timer = setTimeout(start, 300);
  });
  document.addEventListener('pointermove', e => {
    const st = DR.st; if (!st) return;
    if (!st.active) {
      const dist = Math.hypot(e.clientX - st.x, e.clientY - st.y);
      if (st.touch) { if (dist > 10) cancel(); return; }
      if (dist > 6) start(); else return;
    }
    st.ghost.style.left = e.clientX + 'px'; st.ghost.style.top = e.clientY + 'px';
    if (e.clientY < 70) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 14);
    const el = document.elementFromPoint(e.clientX, e.clientY); const t = el && el.closest && el.closest('.ln');
    const ok = t && !t.classList.contains('off') && t !== st.ln && $('#grid') && $('#grid').contains(t);
    clearHint(st); if (ok) { t.classList.add('drop'); st.target = t; }
  });
  document.addEventListener('pointerup', async () => {
    const st = DR.st; if (!st) return;
    if (!st.active) { cancel(); return; }
    const t = st.target; const src = { proId: S.proId, date: st.ln.dataset.date, key: slotKey(st.ln.dataset.date, +st.ln.dataset.h, st.ln.dataset.m != null ? +st.ln.dataset.m : null), eid: st.ln.dataset.eid };
    cancel(); S.justDragged = true; setTimeout(() => { S.justDragged = false; }, 350);
    if (t) await moveEntry(src, t.dataset.date, +t.dataset.h, +t.dataset.d, t.dataset.m != null ? +t.dataset.m : null);
  });
  document.addEventListener('pointercancel', cancel);
  document.addEventListener('touchmove', e => { if (DR.st && DR.st.active && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (DR.st) e.preventDefault(); });
}

/* ================= pacientes (base de datos) ================= */
let PD = null;   // sesiones del mes del profesional elegido en Pacientes
function viewPatients() {
  const sec = isSec();
  const pros = Object.entries(S.users).filter(([, u]) => isPro(u)).sort(byName);
  if (sec) { if (!S.ppro || !pros.some(p => p[0] === S.ppro)) S.ppro = (S.proId && pros.some(p => p[0] === S.proId)) ? S.proId : (pros[0] ? pros[0][0] : null); } else S.ppro = S.me;
  const proName = (S.users[S.ppro] || {}).name || '';
  $('#view').innerHTML = `<section class="panel">
    <div class="head-row"><h2>Pacientes</h2><button class="btn" id="newp">Nuevo paciente</button></div>
    ${sec ? `<div class="chips" id="ppros" style="margin-bottom:12px">${pros.map(([id, u]) => `<button type="button" class="pchoice" data-pro="${id}" aria-pressed="${id === S.ppro}">${avatarHTML(u, 24)}${esc(u.name)}</button>`).join('')}</div>` : ''}
    ${S.ppro ? `<p class="hint">${sec ? 'Lista de' : 'Tus pacientes,'} <b>${esc(proName)}</b>. Cada profesional tiene su propia lista.</p>` : '<p class="hint">Todavía no hay profesionales cargados.</p>'}
    <div class="bar">
      <div class="seg"><button type="button" data-pv="month" aria-pressed="${S.pview === 'month'}">Por mes</button><button type="button" data-pv="all" aria-pressed="${S.pview === 'all'}">Todos los pacientes</button></div>
      <span class="grow"></span><button class="btn ghost small" id="prefresh">Actualizar</button>
    </div>
    ${S.pview === 'month' ? `<div class="bar">
      <button class="btn ghost small" id="pmprev" aria-label="Mes anterior">‹</button>
      <div class="wk-title" style="min-width:170px">${esc(ymLabel(S.pm))}</div>
      <button class="btn ghost small" id="pmnext" aria-label="Mes siguiente">›</button>
      <button class="btn ghost small" id="pmtoday">Este mes</button></div>` : ''}
    <div class="bar"><input type="text" id="pq" placeholder="Buscar por nombre, DNI u obra social" value="${esc(S.q)}" style="flex:1;min-width:200px"></div>
    <div id="plist"></div></section>`;
  $('#newp').onclick = () => patientModal(null);
  const q = $('#pq'); q.oninput = () => { S.q = q.value; renderPatientList(); };
  $('#prefresh').onclick = () => loadPatientsMonth();
  const pp = $('#ppros'); if (pp) pp.onclick = e => { const b = e.target.closest('[data-pro]'); if (b) { S.ppro = b.dataset.pro; viewPatients(); } };
  app.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-pv]'); if (b) { S.pview = b.dataset.pv; viewPatients(); } };
  if (S.pview === 'month') {
    $('#pmprev').onclick = () => { S.pm = ymShift(S.pm, -1); viewPatients(); };
    $('#pmnext').onclick = () => { S.pm = ymShift(S.pm, 1); viewPatients(); };
    $('#pmtoday').onclick = () => { S.pm = fmt(nowBA()).slice(0, 7); viewPatients(); };
  }
  $('#plist').onclick = e => {
    const b = e.target.closest('[data-pt]'); if (b) return patientModal(b.dataset.pt);
    const sb = e.target.closest('[data-sess]');
    if (sb) { const k = sb.dataset.sess; if (S.openSess[k]) delete S.openSess[k]; else S.openSess[k] = 1; return renderPatientList(); }
    const am = e.target.closest('[data-addmiss]');
    if (am) { const [pid, tid, n, prev] = am.dataset.addmiss.split('|'); missingModal(pid, tid, +n, prev); }
    const sm = e.target.closest('[data-smove]');
    if (sm) { const [pid, tid, date, key, eid] = sm.dataset.smove.split('|'); moveFromSessions(pid, tid, date, key, eid); }
  };
  $('#plist').onchange = async e => {
    const sel = e.target.closest('[data-bm]'); if (!sel) return;
    const [pid, tid] = sel.dataset.bm.split('|');
    try { await setBillMonth(pid, tid, sel.value); renderPatientList(); } catch (er) { toast('No se pudo guardar.'); }
  };
  loadPatientsMonth();
}

async function loadPatientsMonth() {
  const box = $('#plist'); if (!box) return;
  if (S.pview !== 'month' || !S.ppro) { PD = null; renderPatientList(); return; }
  const tok = S.ptoken = (S.ptoken || 0) + 1;
  box.innerHTML = '<div class="empty"><p>Cargando pacientes del mes…</p></div>';
  try {
    const byDate = await fetchEntries(S.ppro, ymStart(S.pm), ymEnd(S.pm));
    if (tok !== S.ptoken || !$('#plist')) return;
    PD = { proId: S.ppro, month: S.pm, byDate };
  } catch (e) { box.innerHTML = '<div class="empty"><h2>No se pudo cargar</h2><p>Probá con Actualizar.</p></div>'; return; }
  renderPatientList();
}

function planEnded(pl, last, pend) {
  return pl.status === 'finalizado' || ((pl.placed || 0) >= pl.total && (pl.lastDate ? pl.lastDate <= last : pend === 0));
}

function renderPatientList() {
  const box = $('#plist'); if (!box) return;
  const q = norm(S.q); const match = o => !q || norm([o.name, o.dni, o.insurance, o.phone].join(' ')).includes(q);
  let rows = [];
  if (S.pview === 'month') {
    if (!PD || PD.month !== S.pm || PD.proId !== S.ppro) return;
    const first = ymStart(S.pm), last = ymEnd(S.pm); const map = {};
    Object.values(PD.byDate).forEach(list => list.forEach(p => {
      const key = entryKey(p);
      const o = map[key] = map[key] || { key, pid: p.pid || '', name: pname(p), prog: 0, real: 0, falt: 0, pend: 0, tids: {} };
      if (p.status !== 'cancel') o.prog++;
      if (doneSt(p)) o.real++; else if (p.status === 'falto') o.falt++; else if ((p.status || 'prog') === 'prog') o.pend++;
      if (p.tid) o.tids[p.tid] = 1;
    }));
    rows = Object.values(map).map(o => {
      const pt = o.pid && S.patients[o.pid]; o.pt = pt;
      o.dni = pt && pt.dni; o.insurance = pt && pt.insurance; o.phone = pt && pt.phone;
      let best = null, bt = null;
      Object.keys(o.tids).forEach(t => { const x = pt && pt.plans && pt.plans[t]; if (x && (!best || (x.created || 0) > (best.created || 0))) { best = x; bt = t; } });
      o.pl = best; o.tid = bt;
      o.fin = best ? planEnded(best, last, o.pend) : o.pend === 0;
      o.fromPrev = !!(best && best.start && best.start < first);
      return o;
    }).filter(match);
  } else {
    rows = visiblePatients().filter(([, p]) => (p.pros || []).includes(S.ppro)).map(([id, p]) => {
      const plans = planAll(p).filter(([, pl]) => pl.proId === S.ppro);
      const act = plans.filter(([, pl]) => pl.status === 'activo'); const cur = act[0] || plans[0] || [];
      return { key: id, pid: id, name: p.name, dni: p.dni, insurance: p.insurance, phone: p.phone, pt: p, pl: cur[1] || null, tid: cur[0] || null, fin: !act.length, all: true };
    }).filter(match);
  }
  if (!rows.length) { box.innerHTML = `<div class="empty"><h2>${S.pview === 'month' ? 'Sin sesiones en ' + esc(ymMonthName(S.pm)) : 'Sin pacientes'}</h2><p>${S.pview === 'month' ? 'No hay pacientes con sesiones este mes para este profesional.' : 'Los pacientes se crean al agendar un turno o con el botón Nuevo paciente.'}</p></div>`; return; }
  const byN = (a, b) => a.name.localeCompare(b.name, 'es');
  const inTr = rows.filter(o => !o.fin).sort(byN), done = rows.filter(o => o.fin).sort(byN);
  const next = ymMonthName(ymShift(S.pm, 1));
  const rowHTML = o => {
    const pl = o.pl; const line1 = [o.dni && 'DNI ' + o.dni, o.insurance, o.phone].filter(Boolean).join(' · ');
    let badge;
    if (!pl) badge = '<span class="badge">Sin tratamiento</span>';
    else if (pl.status === 'finalizado') badge = '<span class="badge">Finalizado</span>';
    else if (o.fin) badge = `<span class="badge med">${o.all ? 'Sesiones completas' : 'Termina este mes'}</span>`;
    else badge = '<span class="badge sec">En tratamiento</span>';
    const lines = [];
    if (pl) lines.push(`${pl.dx ? esc(pl.dx) + '. ' : ''}Tratamiento: ${pl.placed || 0} de ${pl.total} sesiones agendadas, recuperos ${pl.recUsed || 0} de ${S.cfg.maxRec}.`);
    if (!o.all) lines.unshift(`<b>${o.prog}</b> ${o.prog === 1 ? 'sesión' : 'sesiones'} en ${esc(ymMonthName(S.pm))}: ${o.real} realizadas${o.falt ? ', ' + o.falt + (o.falt === 1 ? ' falta' : ' faltas') : ''}${o.pend ? ', ' + o.pend + ' pendientes' : ''}.`);
    const tags = [];
    if (o.fromPrev) tags.push(`Viene de ${esc(ymMonthName(ymOf(pl.start)))}`);
    if (!o.all && pl && !o.fin) tags.push(`Continúa en ${esc(next)}`);
    if (pl && pl.billMonth) tags.push(`Se factura en ${esc(ymLabel(pl.billMonth))}`);
    return `<div class="person"><div><h3>${esc(o.name)}${badge}</h3>${line1 ? `<p>${esc(line1)}</p>` : ''}${lines.map(l => `<p>${l}</p>`).join('')}${tags.length ? `<p class="ptags">${tags.map(t => `<span>${t}</span>`).join('')}</p>` : ''}</div>
      <div class="rowbtns">${pl && o.pid && canEditPatient(o.pt) ? `<label class="catsel"><span>Se factura en</span><select data-bm="${esc(o.pid)}|${esc(o.tid)}">${billMonthOptionsHTML(pl, S.pview === 'month' ? S.pm : fmt(nowBA()).slice(0, 7))}</select></label>` : ''}
      ${pl && o.pid && o.tid ? `<button class="btn ghost small" data-sess="${esc(o.pid)}|${esc(o.tid)}" aria-expanded="${!!S.openSess[o.pid + '|' + o.tid]}">Sesiones</button>` : ''}
      ${o.pid ? `<button class="btn ghost small" data-pt="${esc(o.pid)}">Ficha</button>` : ''}</div></div>
      ${pl && o.pid && o.tid && S.openSess[o.pid + '|' + o.tid] ? `<div class="sesbox" data-sb="${esc(o.pid)}|${esc(o.tid)}"><p class="hint">Cargando sesiones…</p></div>` : ''}`;
  };
  const paintSess = () => box.querySelectorAll('[data-sb]').forEach(el => fillSessBox(el));
  setTimeout(paintSess, 0);
  box.innerHTML = (inTr.length ? `<div class="grp">En tratamiento · ${inTr.length}</div>${inTr.slice(0, 120).map(rowHTML).join('')}` : '')
    + (done.length ? `<div class="grp">${S.pview === 'month' ? 'Terminan este mes o ya finalizaron' : 'Finalizados o sin tratamiento activo'} · ${done.length}</div>${done.slice(0, 120).map(rowHTML).join('')}` : '');
}

// only: si viene, la ficha muestra solo ese tratamiento (botón "Cambiar días" del turno).
function patientModal(pid, only) {
  // Si la ficha todavía no está en memoria (por ejemplo, un paciente que ya terminó), se busca en la base.
  if (pid && !S.patients[pid]) {
    Store.getPatient(pid).then(pt => { if (pt) { S.patients[pid] = pt; patientModal(pid, only); } else toast('No se encontró la ficha del paciente.'); }).catch(() => toast('No se pudo abrir la ficha.'));
    return;
  }
  const isNew = !pid; const p = isNew ? { name: '', plans: {}, pros: [] } : S.patients[pid];
  if (!p) return;
  M = null;
  // Tratamientos: desde un turno, solo el de ese turno. En la ficha se ocultan los que quedaron sin ninguna sesión
  // (se borraron o cancelaron todas antes de marcar asistencia), estén finalizados o no.
  const plans = planAll(p).filter(([tid, pl]) => only ? tid === only : (pl.placed || 0) > 0);
  let prosState = (p.pros || []).slice(); if (isNew && !isSec() && !prosState.includes(S.me)) prosState.push(S.me);
  const prosBoxHTML = () => {
    const others = Object.entries(S.users).filter(([id, u]) => isPro(u) && !prosState.includes(id)).sort(byName);
    return `<div class="lbl" style="margin:4px 0 6px">Profesionales que lo atienden</div>
      <div class="chips" style="margin-bottom:8px">${prosState.length ? prosState.map(id => `<span class="pchip">${esc((S.users[id] || {}).name || 'Profesional')}${isSec() ? `<button type="button" data-rmpro="${esc(id)}" aria-label="Quitar profesional">×</button>` : ''}</span>`).join('') : '<small>Ninguno todavía</small>'}</div>
      ${others.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select id="addprosel" style="flex:1;min-width:180px">${others.map(([id, u]) => `<option value="${esc(id)}">${esc(u.name)}</option>`).join('')}</select><button type="button" class="btn ghost small" data-addpro>Agregar profesional</button></div>` : ''}
      <p class="hint" style="margin-top:6px">Si el paciente pasa a otro profesional, agregalo acá: queda en la lista de los dos y se conserva todo su historial. Después se agenda su nuevo tratamiento desde la agenda del nuevo profesional.</p>`;
  };
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button>
    <h2>${isNew ? 'Nuevo paciente' : esc(p.name)}</h2><p class="sub">${isNew ? 'Completá la ficha. Después lo agendás desde la Agenda.' : 'Todos los datos se pueden editar.'}</p>
    <form id="pf2" autocomplete="off">
      <label class="fld"><span>Nombre y apellido</span><input type="text" name="name" required maxlength="80" value="${esc(p.name)}"></label>
      <div class="row2">
        <label class="fld"><span>DNI</span><input type="text" name="dni" inputmode="numeric" maxlength="12" value="${esc(p.dni || '')}"></label>
        <label class="fld"><span>Teléfono</span><input type="tel" name="phone" maxlength="30" value="${esc(p.phone || '')}"></label></div>
      <div class="row2">
        <label class="fld"><span>Obra social</span><input type="text" name="insurance" maxlength="60" value="${esc(p.insurance || '')}"></label>
        <label class="fld"><span>N° de afiliado</span><input type="text" name="affiliate" maxlength="30" value="${esc(p.affiliate || '')}"></label></div>
      ${isSec() ? `<div id="prosBox" class="fld">${prosBoxHTML()}</div>` : ''}
      <label class="fld"><span>Notas</span><textarea name="notes" rows="2" maxlength="300">${esc(p.notes || '')}</textarea></label>
      ${plans.length ? '<div class="lbl" style="margin:6px 0 8px">Tratamientos</div>' : ''}
      ${plans.map(([tid, pl]) => `<div class="plan">
        <div class="head-row" style="margin-bottom:6px"><b>Desde ${esc(labelDate(pl.start || fmt(atBA(pl.created || Date.now()))))}, ${esc((S.users[pl.proId] || {}).name || 'profesional')}</b></div>
        <label class="fld"><span>Diagnóstico</span><input type="text" name="dx_${tid}" maxlength="200" value="${esc(pl.dx || '')}"></label>
        <label class="fld"><span>Tipo de sesión</span><select name="ty_${tid}">${TYPE_OPTS.some(([k]) => k === typeOptValue(pl)) ? '' : `<option value="">${esc(planTypeText(pl) || 'Sin indicar')}</option>`}${TYPE_OPTS.map(([k, v]) => `<option value="${esc(k)}"${typeOptValue(pl) === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
        <div class="row2">
          <label class="fld"><span>Sesiones totales <small>(${pl.placed || 0} agendadas)</small></span><input type="number" name="tot_${tid}" min="1" max="200" value="${pl.total}"></label>
          <label class="fld"><span>Recuperos usados <small>(máx. ${S.cfg.maxRec})</small></span><input type="number" name="rec_${tid}" min="0" max="${S.cfg.maxRec}" value="${pl.recUsed || 0}"></label></div>
        ${pl.status === 'activo' ? planDaysHTML(tid, pl) : ''}
        <label class="fld"><span>Se factura en</span><select name="bm_${tid}">${billMonthOptionsHTML(pl, fmt(nowBA()).slice(0, 7))}</select></label>
        <label class="fld" style="margin-bottom:0"><span>Estado</span><select name="st_${tid}"><option value="activo"${pl.status === 'activo' ? ' selected' : ''}>En curso</option><option value="finalizado"${pl.status !== 'activo' ? ' selected' : ''}>Finalizado</option></select></label></div>`).join('')}
      ${isNew ? '' : `<div class="lbl" style="margin:10px 0 6px">Historia clínica</div>
      <label class="fld"><span>Agregar nota</span><textarea name="newnote" rows="2" maxlength="1000" placeholder="Evolución, indicaciones u observaciones"></textarea></label>
      ${(p.history || []).slice().sort((a, b) => b.ts - a.ts).map(n => { const dt = atBA(n.ts || Date.now()); const mine = isSec() || n.by === S.me;
        return `<div class="hnote"><div class="hh"><small>${esc(labelDate(fmt(dt)))} ${tm(dt.getHours(), dt.getMinutes())}${n.byName ? ' · ' + esc(n.byName) : ''}${n.n ? ' · Sesión ' + n.n : ''}</small></div>
          ${mine ? `<textarea name="hn_${esc(n.id)}" rows="2" maxlength="1000" aria-label="Nota">${esc(n.text || '')}</textarea>` : `<p>${esc(n.text || '')}</p>`}</div>`; }).join('')}
      ${(p.history || []).length ? '<p class="hint">Para borrar una nota tuya, dejala vacía y guardá.</p>' : ''}`}
      <p class="err" id="ferr"></p>
      <div class="actions"><button class="btn" type="submit">Guardar</button>${!isNew && canEditPatient(p) ? '<button class="btn danger" type="button" data-delp>Eliminar paciente</button>' : ''}</div>
    </form>`);
  $('#modal').onclick = async e => {
    if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) return closeModal();
    const ad = e.target.closest('[data-addpro]'), rm = e.target.closest('[data-rmpro]');
    if (ad) { const v = $('#addprosel') && $('#addprosel').value; if (v && !prosState.includes(v)) { prosState.push(v); $('#prosBox').innerHTML = prosBoxHTML(); } return; }
    if (rm) { prosState = prosState.filter(x => x !== rm.dataset.rmpro); $('#prosBox').innerHTML = prosBoxHTML(); return; }
    if (e.target.closest('[data-delp]')) {
      // Se quitan también sus turnos pendientes (desde hoy) de las agendas que puede editar quien borra.
      const from = todayStr(), to = fmt(addDays(nowBA(), 400));
      const pros = [...new Set([...(p.pros || []), ...Object.values(p.plans || {}).map(pl => pl.proId)])].filter(pr => pr && S.users[pr] && canEditAgenda(pr));
      const pending = {};
      for (const pr of pros) {
        const by = await fetchEntries(pr, from, to); const items = [];
        Object.entries(by).forEach(([date, list]) => list.forEach(x => { if (x.pid === pid && delOk(x.status || 'prog')) items.push({ eid: x.id, date, key: x._k }); }));
        if (items.length) pending[pr] = items;
      }
      const n = Object.values(pending).reduce((a, l) => a + l.length, 0);
      const msg = `Se elimina la ficha de ${p.name} con sus tratamientos y notas.`
        + (n ? ` También se ${n === 1 ? 'quita su turno pendiente' : 'quitan sus ' + n + ' turnos pendientes'} desde hoy.` : '')
        + ' Las sesiones ya realizadas y las faltas quedan en la agenda como registro.';
      if (!(await confirmBox(msg, 'Eliminar'))) return;
      try {
        await Undo.run('Eliminar paciente ' + p.name, async () => {
          for (const [pr, items] of Object.entries(pending)) await deleteSessions(pr, items, false);
          await Store.delPatient(pid);
        });
        delete S.patients[pid]; toast('Paciente eliminado'); closeModal();
      } catch (er) { console.error(er); toast((er && er.status === 403 && er.message) || 'No se pudo eliminar.'); }
    }
  };
  $('#pf2').onsubmit = async e => {
    e.preventDefault(); const f = e.target.elements; const name = f.name.value.trim(); if (!name) return;
    try {
      const id = pid || 'p' + uid();
      const cur = (pid && await Store.getPatient(pid)) || { plans: {}, pros: [], created: Date.now() };
      cur.plans = cur.plans || {}; cur.pros = cur.pros || [];
      cur.pros = isSec() ? prosState.slice() : [...new Set([...cur.pros, ...prosState])];
      Object.assign(cur, { name, dni: f.dni.value.trim(), phone: f.phone.value.trim(), insurance: f.insurance.value.trim(), affiliate: f.affiliate.value.trim(), notes: f.notes.value.trim(), updated: Date.now() });
      const changes = [], counts = [];
      Object.entries(cur.plans).forEach(([tid, pl]) => {
        if (!f['dx_' + tid]) return;
        pl.dx = f['dx_' + tid].value.trim();
        if (f['ty_' + tid]) setPlanType(pl, f['ty_' + tid].value);
        // Cantidad de sesiones: si sube se ofrece agendar las nuevas; si baja por debajo de las agendadas, se ofrece sacar las últimas pendientes.
        const oldTot = pl.total, want = Math.max(1, parseInt(f['tot_' + tid].value, 10) || pl.total), plc = pl.placed || 0;
        pl.total = want;
        if (want !== oldTot && f['st_' + tid].value === 'activo') {
          if (want > oldTot && want > plc) counts.push({ tid, add: true });
          else if (want < plc) counts.push({ tid, trim: plc - want, oldTot });
        } else if (want < plc) pl.total = plc;
        pl.recUsed = Math.max(0, Math.min(S.cfg.maxRec, parseInt(f['rec_' + tid].value, 10) || 0));
        pl.status = f['st_' + tid].value;
        pl.billMonth = f['bm_' + tid].value || null;
        // Días y horario pactados: si cambian, después se ofrece reacomodar las sesiones pendientes.
        const pdIn = [...e.target.querySelectorAll(`input[name="pd_${tid}"]`)];
        const pds = pdIn.filter(x => x.checked).map(x => +x.value);
        if (pdIn.length && pds.length) {
          const np = Object.fromEntries(pds.map(x => { const [hv, mv] = String(f[`ph_${tid}_${x}`].value).split(':'); return [x, { h: +hv, m: mv == null ? null : +mv }]; }));
          if (patKey(np) !== patKey(pl.pat)) {
            const fr = f['pf_' + tid] && f['pf_' + tid].value;
            // En curso: el esquema nuevo se guarda junto con el reacomodo (así "deshacer" vuelve todo junto).
            if (f['st_' + tid].value === 'activo') changes.push({ tid, pat: np, from: /^\d{4}-\d{2}-\d{2}$/.test(fr || '') ? fr : fmt(addDays(nowBA(), 1)) });
            else pl.pat = np;
          }
        }
      });
      // Historia clínica: se editan las notas propias (o todas, desde administración); vacía = se borra.
      if (Array.isArray(cur.history)) cur.history = cur.history.map(n => { const el = f['hn_' + n.id]; return el ? { ...n, text: el.value.trim() } : n; }).filter(n => (n.text || '').trim());
      const nn = f.newnote && f.newnote.value.trim();
      if (nn) (cur.history = cur.history || []).push({ id: uid(), ts: Date.now(), by: S.me, byName: (S.users[S.me] || {}).name || '', text: nn });
      await Undo.run((isNew ? 'Crear paciente ' : 'Editar ficha de ') + name, () => Store.setPatient(id, cur));
      if ((changes.length || counts.length) && !isNew) {
        closeModal();
        for (const c of changes) await offerRepattern(id, c.tid, c.pat, c.from, name);
        for (const c of counts) { if (c.add) await offerExtend(id, c.tid, name); else await offerTrim(id, c.tid, c.trim, c.oldTot, name); }
        return;
      }
      toast(isNew ? 'Paciente creado' : 'Cambios guardados'); closeModal();
    } catch (er) { $('#ferr').textContent = 'No se pudo guardar. Revisá tu permiso de edición.'; }
  };
}

/* ================= días pactados y cantidad de sesiones de un tratamiento ================= */
const patKey = pat => ORDER.filter(d => pat && pat[d]).map(d => d + '@' + pat[d].h + ':' + (pat[d].m == null ? '' : pat[d].m)).join(',');
const patLabel = (pat, med) => ORDER.filter(d => pat && pat[d]).map(d => `${DAYS_S[d]} ${med ? tm(pat[d].h, pat[d].m) : hh(pat[d].h)}`).join(', ');
// Opciones de horario para un día: las horas en que el profesional atiende (en médicos, cada turno de consulta).
function patTimeOpts(pro, d, sel, type) {
  const med = isMed(pro); const step = med ? (S.cfg.medMin || 20) : 60; let s = '', found = false;
  for (let t = S.cfg.open * 60; t < S.cfg.close * 60; t += step) {
    const h = Math.floor(t / 60), m = t % 60; if (!works(pro, d, h, type)) continue;
    const v = med ? h + ':' + m : String(h);
    const on = !!sel && sel.h === h && (!med || (sel.m || 0) === m); if (on) found = true;
    s += `<option value="${v}"${on ? ' selected' : ''}>${med ? tm(h, m) : hh(h)}</option>`;
  }
  if (sel && !found) s = `<option value="${med ? sel.h + ':' + (sel.m || 0) : sel.h}" selected>${med ? tm(sel.h, sel.m) : hh(sel.h)} (fuera de horario)</option>` + s;
  return s || `<option value="${S.cfg.open}">${hh(S.cfg.open)}</option>`;
}
function planDaysHTML(tid, pl) {
  const pro = S.users[pl.proId]; const pat = pl.pat || {}; const base = pat[planDays(pl)[0]] || null;
  const days = ORDER.filter(x => S.cfg.days.includes(x) || pat[x]);
  return `<div class="fld"><span>Días y horario pactados <small>(si los cambiás, las sesiones pendientes se reacomodan solas)</small></span>
    <div class="pdays">${days.map(x => `<div class="pday"><label class="chip"><input type="checkbox" name="pd_${tid}" value="${x}" ${pat[x] ? 'checked' : ''} onchange="this.closest('.pday').querySelector('select').disabled=!this.checked"><span>${DAYS_S[x]}</span></label>
      <select name="ph_${tid}_${x}" aria-label="Horario del ${DAYS[x]}" ${pat[x] ? '' : 'disabled'}>${patTimeOpts(pro, x, pat[x] || base, pl.type)}</select></div>`).join('')}</div></div>
    <label class="fld"><span>Reacomodar las pendientes desde</span><input type="date" name="pf_${tid}" value="${fmt(addDays(nowBA(), 1))}" min="${todayStr()}" style="max-width:200px"></label>`;
}

// Reacomoda las sesiones pendientes de un tratamiento al nuevo esquema de días, desde 'from'.
// No toca realizadas, faltas, canceladas ni recuperos. Un día con licencia, feriado o fuera de horario se saltea;
// un turno completo se saltea o, si se eligió (sob), la sesión entra como sobreturno. apply=false: solo vista previa.
async function repatternPlan(pid, tid, pat, from, apply, sob) {
  const res = { total: 0, moved: 0, unplaced: 0, full: 0, fullDates: [], sob: 0, lic: 0, closed: 0, off: 0, first: '', last: '', oldLast: '' };
  const pt = await Store.getPatient(pid); const plan = pt && pt.plans && pt.plans[tid]; if (!plan) return res;
  const proId = plan.proId; const pro = S.users[proId]; if (!pro || !canEditAgenda(proId)) return res;
  const med = isMed(pro);
  const today = todayStr(); if (from < today) from = today;
  const byDate = await fetchEntries(proId, from, fmt(addDays(parse(from), 420)));
  const pend = []; let keptLast = '';
  Object.entries(byDate).forEach(([date, list]) => list.forEach(p => {
    if (p.pid !== pid || p.tid !== tid) return;
    if ((p.status || 'prog') === 'prog' && !p.rec) pend.push({ date, id: p.id, k: p._k, n: p.n || 0 });
    else if (occupies(p) && date > keptLast) keptLast = date;
  }));
  pend.sort((a, b) => a.date.localeCompare(b.date) || (a.n - b.n) || a.k.localeCompare(b.k, undefined, { numeric: true }));
  res.total = pend.length; if (!pend.length) return res;
  res.oldLast = pend[pend.length - 1].date;
  const docs = {}; const dirty = new Set();
  const getDoc = async wk => { const id = wk + '_' + proId; if (!docs[id]) { docs[id] = (await Store.getAgenda(id)) || { week: wk, proId, slots: {} }; docs[id].slots = docs[id].slots || {}; } return docs[id]; };
  const ents = [];
  for (const x of pend) {                                                        // se sacan de su lugar actual
    const wk = mondayKey(x.date); const doc = await getDoc(wk); const arr = doc.slots[x.k] || [];
    const i = arr.findIndex(p => p.id === x.id); if (i < 0) continue;
    const ent = arr.splice(i, 1)[0]; if (arr.length) doc.slots[x.k] = arr; else delete doc.slots[x.k];
    dirty.add(wk + '_' + proId); ents.push({ ent, x, wasSob: !!ent.sob }); delete ent.sob;
  }
  let cursor = 0; const start = parse(from);
  for (const it of ents) {                                                       // cada una al próximo día del nuevo esquema con lugar
    let placed = false;
    while (cursor <= 420 && !placed) {
      const dt = addDays(start, cursor); cursor++;
      const d = dt.getDay(); const slot = pat[d]; if (!slot) continue;
      const date = fmt(dt);
      if (plan.until && date >= plan.until) { cursor = 1e9; break; }        // entrenamiento: no se pasa del mes del pase
      if (closedAt(date, slot.h)) { res.closed++; continue; }
      const wk = mondayKey(date); const doc = await getDoc(wk);
      if (blockAt(doc, date, slot.h)) { res.lic++; continue; }
      if (!works(pro, d, slot.h, plan.type) || (!med && capAt(pro, slot.h) === 0)) { res.off++; continue; }
      const key = slotKey(date, slot.h, med ? (slot.m || 0) : null); const arr = doc.slots[key] || [];
      const occ = arr.filter(occupies); const reg = occ.filter(p => !p.sob).length, sobN = occ.length - reg;
      if (!(med ? reg < 1 : occ.length < capAt(pro, slot.h))) {
        res.fullDates.push(date);
        if (sob && sobN < S.cfg.sobre) { it.ent.sob = true; res.sob++; } else { res.full++; continue; }
      }
      arr.push(it.ent); doc.slots[key] = arr; dirty.add(wk + '_' + proId); placed = true;
      if (date !== it.x.date || key !== it.x.k || !!it.ent.sob !== it.wasSob) res.moved++;
      if (!res.first) res.first = date; if (date > res.last) res.last = date;
    }
    if (!placed) { if (it.wasSob) it.ent.sob = true; const wk = mondayKey(it.x.date); const doc = await getDoc(wk); (doc.slots[it.x.k] = doc.slots[it.x.k] || []).push(it.ent); res.unplaced++; if (it.x.date > res.last) res.last = it.x.date; }
  }
  if (!apply) return res;
  await Undo.run('Reacomodar días de ' + (pt.name || 'paciente'), async () => {
    for (const id of dirty) await Store.setAgenda(id, docs[id]);
    const pt2 = await Store.getPatient(pid); const pl2 = pt2 && pt2.plans && pt2.plans[tid];
    if (pl2) { pl2.pat = pat; const nl = [res.last, keptLast].sort().pop(); if (nl) pl2.lastDate = nl; await Store.setPatient(pid, pt2); }
  });
  return res;
}
// Guarda solo el esquema de días de un tratamiento (cuando no se reacomoda nada).
async function savePlanPat(pid, tid, pat, name) {
  await Undo.run('Días de ' + (name || 'paciente'), async () => { const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid]; if (pl) { pl.pat = pat; await Store.setPatient(pid, pt); } });
}
async function offerRepattern(pid, tid, pat, from, name) {
  const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid]; const pro = pl && S.users[pl.proId];
  if (!pro || !canEditAgenda(pl.proId)) { await savePlanPat(pid, tid, pat, name); toast('Días guardados. Las sesiones ya agendadas no se movieron porque no tenés permiso sobre esa agenda.'); return; }
  const med = isMed(pro);
  let pv; try { pv = await repatternPlan(pid, tid, pat, from, false); } catch (e) { console.error(e); await savePlanPat(pid, tid, pat, name); toast('Días guardados, pero no se pudo calcular el reacomodo.'); return; }
  if (!pv.total) { await savePlanPat(pid, tid, pat, name); toast(`Días guardados (${patLabel(pat, med)}). No hay sesiones pendientes desde el ${labelDate(from)} para reacomodar.`); return; }
  const sk = [pv.lic && `${pv.lic} por licencia o agenda cancelada`, pv.closed && `${pv.closed} por feriado`, pv.off && `${pv.off} por estar fuera del horario de ${pro.name}`].filter(Boolean);
  const msg = `${name}: ${pv.total} ${pv.total === 1 ? 'sesión pendiente' : 'sesiones pendientes'} desde el ${labelDate(from)} pasan a ${patLabel(pat, med)}. `
    + `La primera queda el ${labelDate(pv.first || from)} y la última el ${labelDate(pv.last)}${pv.oldLast && pv.oldLast !== pv.last ? ` (antes terminaba el ${labelDate(pv.oldLast)})` : ''}${pv.fullDates.length ? ', si se saltean los turnos completos' : ''}. `
    + (sk.length ? `Se saltean fechas: ${sk.join(', ')}. ` : '')
    + (pv.unplaced ? `Atención: ${pv.unplaced} no encontraron lugar${pl.until ? ' antes del fin del pase (' + labelDate(fmt(addDays(parse(pl.until), -1))) + ')' : ''} y se dejan en su fecha actual. ` : '')
    + 'Las sesiones realizadas, faltas y recuperos no se tocan.';
  const keep = async () => { await savePlanPat(pid, tid, pat, name); toast('Días guardados. Las sesiones ya agendadas quedaron en sus fechas.'); };
  let sob = false;
  if (pv.fullDates.length) {
    const c = await choiceBox(msg + `\n\nCupo completo ${pv.fullDates.length === 1 ? 'en esta fecha' : 'en estas fechas'}: ${datesList(pv.fullDates)}. ${FULL_Q}`, 'Reacomodar sesiones',
      fullOpts('Reacomodar con sobreturno', 'Reacomodar salteando esas fechas', 'Dejarlas como están'));
    if (!c) return keep();
    sob = c === 'sob';
  } else if (!(await confirmBox(msg, 'Reacomodar', 'Dejarlas como están', 'Reacomodar sesiones', true))) return keep();
  try {
    const r = await repatternPlan(pid, tid, pat, from, true, sob);
    toast(`${r.moved} ${r.moved === 1 ? 'sesión reacomodada' : 'sesiones reacomodadas'}. Termina el ${labelDate(r.last)}` + (r.sob ? `. ${r.sob} como sobreturno` : '') + (r.unplaced ? `. ${r.unplaced} sin lugar quedaron en su fecha` : ''));
  } catch (e) { console.error(e); toast('No se pudo reacomodar. Probá de nuevo.'); }
}
// Agrega al final de un tratamiento en curso las sesiones que le faltan agendar, en sus días pactados.
async function offerExtend(pid, tid, name) {
  const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid]; if (!pl) return;
  const n = pl.total - (pl.placed || 0); if (n <= 0) return;
  const pro = S.users[pl.proId]; const days = planDays(pl);
  const later = `Quedan ${n} ${n === 1 ? 'sesión' : 'sesiones'} por agendar: se cargan desde la agenda con "Agendar las restantes".`;
  if (!pro || !canEditAgenda(pl.proId) || !days.length || pl.until) { toast('Cantidad guardada. ' + later); return; }
  const med = isMed(pro); const d0 = pl.pat[days[0]]; const hourOf = x => patHour(pl, x, { h: d0.h, m: d0.m }, med);
  const startDate = await nextPlanDate(pl.proId, pl, fmt(addDays(nowBA(), 1)), days, hourOf);
  const args = { proId: pl.proId, startDate, h: d0.h, m: med ? d0.m : null, hours: Object.fromEntries(days.map(x => [x, hourOf(x)])), sob: false, days, count: n, pid, tid,
    name: pt.name, dni: pt.dni || '', phone: pt.phone || '', insurance: pt.insurance || '', affiliate: pt.affiliate || '', dx: '', note: '' };
  const pv = await addSessions(Object.assign({}, args, { dry: true }));
  if (!pv.ok) { toast('Cantidad guardada, pero no hay fechas libres con sus días. ' + later); return; }
  const msg = `${name}: el tratamiento pasa a ${pl.total} sesiones. ¿Agendo ${n === 1 ? 'la que falta' : 'las ' + n + ' que faltan'} a continuación (${patLabel(pl.pat, med)})? Irían del ${labelDate(pv.first)} al ${labelDate(pv.last)}.`;
  if (pv.full.length) {
    const c = await choiceBox(msg + `\n\nCupo completo ${pv.full.length === 1 ? 'en esta fecha' : 'en estas fechas'}: ${datesList(pv.full)}. ${FULL_Q}`, 'Agregar sesiones',
      fullOpts('Agendar con sobreturno', 'Agendar salteando esas fechas', 'Después'));
    if (!c) { toast('Cantidad guardada. ' + later); return; }
    args.sobFull = c === 'sob';
  } else if (!(await confirmBox(msg, 'Agendar', 'Después', 'Agregar sesiones', true))) { toast('Cantidad guardada. ' + later); return; }
  try {
    const r = await addSessions(args);
    toast(`${r.ok} ${r.ok === 1 ? 'sesión agregada' : 'sesiones agregadas'}, hasta el ${labelDate(r.last)}` + (args.sobFull && r.full.length ? ` · ${r.full.length} como sobreturno` : ''));
  } catch (e) { console.error(e); toast('No se pudo agendar. Probá de nuevo.'); }
}
// Saca las últimas k sesiones pendientes de un tratamiento (nunca realizadas, faltas ni recuperos).
async function trimPlan(pid, tid, k, apply) {
  const res = { n: 0, dates: [], last: '' };
  const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid]; if (!pl) return res;
  const proId = pl.proId; if (!S.users[proId] || !canEditAgenda(proId)) return res;
  const today = todayStr();
  const byDate = await fetchEntries(proId, today, fmt(addDays(nowBA(), 420)));
  const pend = []; const keep = [];
  Object.entries(byDate).forEach(([date, list]) => list.forEach(p => {
    if (p.pid !== pid || p.tid !== tid) return;
    if ((p.status || 'prog') === 'prog' && !p.rec) pend.push({ date, id: p.id, k: p._k, n: p.n || 0 }); else if (occupies(p)) keep.push(date);
  }));
  pend.sort((a, b) => b.date.localeCompare(a.date) || (b.n - a.n));
  const take = pend.slice(0, k); res.n = take.length; res.dates = take.map(x => x.date).reverse();
  res.last = [...keep, ...pend.slice(k).map(x => x.date)].sort().pop() || '';
  if (!apply || !take.length) return res;
  await Undo.run('Bajar sesiones de ' + (pt.name || 'paciente'), async () => {
    const docs = {};
    for (const x of take) {
      const id = mondayKey(x.date) + '_' + proId; if (!(id in docs)) docs[id] = await Store.getAgenda(id);
      const doc = docs[id]; const arr = (doc && doc.slots && doc.slots[x.k]) || []; const i = arr.findIndex(p => p.id === x.id); if (i < 0) continue;
      arr.splice(i, 1); if (!arr.length) delete doc.slots[x.k];
    }
    for (const id in docs) if (docs[id]) await Store.setAgenda(id, docs[id]);
    const pt2 = await Store.getPatient(pid); const pl2 = pt2 && pt2.plans && pt2.plans[tid];
    if (pl2) { pl2.placed = Math.max(0, (pl2.placed || 0) - take.length); pl2.total = Math.max(pl2.total, pl2.placed, 1); pl2.lastDate = res.last || (pl2.lastDate && pl2.lastDate < today ? pl2.lastDate : ''); await Store.setPatient(pid, pt2); }
  });
  return res;
}
async function offerTrim(pid, tid, k, oldTot, name) {
  const restore = async () => { const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid]; if (pl) { pl.total = Math.max(oldTot, pl.placed || 0); await Store.setPatient(pid, pt); } };
  let pv; try { pv = await trimPlan(pid, tid, k, false); } catch (e) { console.error(e); pv = { n: 0 }; }
  if (!pv.n) { await restore(); toast('No se pudo bajar la cantidad: no hay sesiones pendientes para sacar (las realizadas y las faltas no se borran).'); return; }
  const msg = `${name}: para bajar la cantidad se ${pv.n === 1 ? 'saca la última sesión pendiente' : 'sacan las últimas ' + pv.n + ' sesiones pendientes'} (${datesList(pv.dates)}).`
    + (pv.n < k ? ` Solo se pueden sacar ${pv.n}: las realizadas y las faltas no se borran.` : '') + (pv.last ? ` El tratamiento termina el ${labelDate(pv.last)}.` : '');
  if (!(await confirmBox(msg, 'Sacar sesiones', 'Dejar como estaba', 'Bajar cantidad de sesiones'))) { await restore(); toast('La cantidad de sesiones quedó como estaba.'); return; }
  try { const r = await trimPlan(pid, tid, k, true); toast(`${r.n} ${r.n === 1 ? 'sesión quitada' : 'sesiones quitadas'} de la agenda`); }
  catch (e) { console.error(e); await restore(); toast('No se pudo quitar. Probá de nuevo.'); }
}

/* ================= meses (ym = 'AAAA-MM') ================= */
const ymOf = date => date.slice(0, 7);
const ymMonthName = ym => MONTHS[+ym.slice(5) - 1];
const ymLabel = ym => { const n = ymMonthName(ym); return n[0].toUpperCase() + n.slice(1) + ' ' + ym.slice(0, 4); };
const ymShift = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const ymStart = ym => ym + '-01';
const ymEnd = ym => ym + '-' + pad(new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate());
const carryNames = o => Object.keys(o.carryMonths || {}).sort().map(ymMonthName).join(' y ');

async function fetchEntries(proId, from, to) {
  const weeks = []; for (let d = mondayOf(parse(from)); fmt(d) <= to; d = addDays(d, 7)) weeks.push(fmt(d));
  const got = await Store.getAgendas(weeks.map(wk => wk + '_' + proId)); const docs = weeks.map(wk => got[wk + '_' + proId]);
  const byDate = {};
  docs.forEach(doc => { if (!doc || !doc.slots) return; Object.entries(doc.slots).forEach(([k, arr]) => {
    const date = k.split('_')[0]; if (date < from || date > to) return;
    (byDate[date] = byDate[date] || []).push(...arr.map(p => Object.assign({ _k: k }, p)));
  }); });
  return byDate;
}
/* ---- sesiones de un tratamiento: pasadas, de hoy y futuras, con las que faltan en el esquema ---- */
const SESS_ST = { prog: 'Pendiente', asist: 'Asistió', falto: 'Faltó', 'rec-done': 'Recuperada en otra fecha', cancel: 'Cancelada' };
async function treatmentSessions(pid, tid) {
  const pt = S.patients[pid] || await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid];
  if (!pl) return null;
  const today = todayStr();
  const ids = planWeeks(pl).map(wk => wk + '_' + pl.proId); const docs = await Store.getAgendas(ids);
  const list = [];
  ids.forEach(id => { const doc = docs[id]; if (!doc || !doc.slots) return;
    Object.entries(doc.slots).forEach(([k, arr]) => (arr || []).forEach(p => { if (p.pid === pid && p.tid === tid) { const q = k.split('_'); list.push({ date: q[0], h: +q[1], m: q[2] != null ? +q[2] : null, p: Object.assign({ _k: k }, p) }); } })); });
  // La numeración se calcula acá por fecha, así se ve bien aunque la agenda todavía tenga la numeración vieja.
  const sum = numberSessions(list);
  const stale = list.some(x => (x.p.n || null) !== x.want.n || (x.p.f || null) !== x.want.f || !x.p.nv);
  if (stale && canEditAgenda(pl.proId)) Renum.plan(pid, tid, true).catch(e => console.error('renumerar', e));
  // Sin agendar: lo que falta para llegar al total contando cada sesión original una vez (los recuperos reemplazan a su falta).
  const missing = Math.max(0, (pl.total || 0) - list.filter(x => !x.p.rec).length);
  return { pt, pl, list, sum, missing, today };
}
async function fillSessBox(el) {
  const [pid, tid] = el.dataset.sb.split('|');
  try {
    const r = await treatmentSessions(pid, tid);
    if (!r || !el.isConnected) return;
    const { pl, list, sum, missing, today } = r; const med = isMed(S.users[pl.proId]); const can = canEditAgenda(pl.proId);
    const rows = list.map(x => sessRowHTML(x, today, med, can, pid, tid));
    const last = list.length ? list[list.length - 1].date : '';
    for (let i = 1; i <= missing; i++) {
      const n = sum.done + i;
      rows.push(`<div class="sesrow miss"><span class="sn">Sesión ${n}</span><span class="sd">Sin agendar</span>${can ? `<button type="button" class="btn small" data-addmiss="${esc(pid)}|${esc(tid)}|${n}|${esc(last)}">Agendar esta sesión</button>` : ''}</div>`);
    }
    const parts = [`${sum.done} ${sum.done === 1 ? 'sesión' : 'sesiones'} de ${pl.total} (hechas y agendadas)`,
      `${sum.faltas} ${sum.faltas === 1 ? 'falta' : 'faltas'}${sum.faltasRec ? ` (${sum.faltasRec} ${sum.faltasRec === 1 ? 'recuperada' : 'recuperadas'})` : ''}`];
    if (sum.cancel) parts.push(`${sum.cancel} ${sum.cancel === 1 ? 'cancelada' : 'canceladas'}`);
    if (missing) parts.push(`faltan ${missing} sin agendar`);
    el.innerHTML = `<div class="sesh"><b>Sesiones del tratamiento</b><small>${parts.join(' · ')}</small></div>`
      + `<p class="hint" style="margin:4px 0 8px">El número de sesión sigue el orden de las fechas: si una sesión se reagenda, todas se renumeran solas. Las faltas no ocupan número y se cuentan aparte; las canceladas tampoco cuentan.</p>`
      + (rows.length ? rows.join('') : '<p class="hint">Este tratamiento no tiene sesiones agendadas.</p>');
  } catch (er) { console.error(er); if (el.isConnected) el.innerHTML = '<p class="hint">No se pudieron cargar las sesiones.</p>'; }
}
function sessRowHTML(x, today, med, can, pid, tid) {
  const p = x.p; const st = p.status || 'prog'; const w = x.want || { n: p.n, f: p.f };
  const when = x.date < today ? 'Pasada' : x.date === today ? 'Hoy' : 'Futura';
  const lab = w.n ? (p.rec ? 'Recupero · sesión ' : 'Sesión ') + w.n : w.f ? 'Falta ' + w.f : st === 'cancel' ? 'Cancelada' : 'Sesión ·';
  const mv = can && (st === 'prog' || st === 'cancel') ? `<button type="button" class="btn ghost small" data-smove="${esc(pid)}|${esc(tid)}|${esc(x.date)}|${esc(p._k)}|${esc(p.id)}">Reagendar</button>` : '';
  return `<div class="sesrow ${x.date === today ? 'today' : x.date < today ? 'past' : 'fut'}${w.n ? '' : ' nonum'}"><span class="sn">${esc(lab)}</span><span class="sd">${esc(labelDate(x.date))} · ${med ? tm(x.h, x.m) : hh(x.h)}</span><span class="badge ${st === 'asist' ? 'sec' : st === 'falto' || st === 'cancel' ? 'med' : ''}">${esc(SESS_ST[st] || st)}</span><small>${when}</small>${mv}</div>`;
}
// Agenda una sola sesión que quedó sin lugar en el esquema (por ejemplo, una borrada por error), con su número original.
async function addMissingSession({ pid, tid, n, date, h, m, status }) {
  const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid];
  if (!pl) return { ok: false, why: 'No se encontró el tratamiento.' };
  const proId = pl.proId; if (!canEditAgenda(proId)) throw new Error('permiso');
  const pro = S.users[proId]; const med = isMed(pro); const d = parse(date).getDay();
  const wk = mondayKey(date); const id = wk + '_' + proId;
  const doc = (await Store.getAgenda(id)) || { week: wk, proId, slots: {} }; doc.slots = doc.slots || {};
  const key = slotKey(date, h, med ? m : null); const arr = doc.slots[key] || [];
  const occ = arr.filter(occupies);
  const fits = med ? occ.filter(p => !p.sob).length < 1 : occ.length < capAt(pro, h);
  if (!works(pro, d, h) || closedAt(date, h) || blockAt(doc, date, h) || !fits) return { ok: false, why: 'Ese turno no está disponible (completo, fuera de horario, feriado o agenda cancelada).' };
  arr.push({ id: uid(), name: pt.name, phone: pt.phone || '', note: '', pid, tid, n, series: tid, status: status || 'prog', by: S.me });
  doc.slots[key] = arr; await Store.setAgenda(id, doc);
  pl.placed = (pl.placed || 0) + 1; if (date > (pl.lastDate || '')) pl.lastDate = date; pt.updated = Date.now();
  await Store.setPatient(pid, pt); S.patients[pid] = clone(pt);
  return { ok: true };
}
function missingModal(pid, tid, n, prevDate) {
  const pt = S.patients[pid]; const pl = pt && pt.plans && pt.plans[tid]; if (!pl) return toast('No se encontró el tratamiento.');
  const pro = S.users[pl.proId]; const med = isMed(pro); const today = todayStr();
  // Fecha sugerida: el próximo día del esquema original después de la sesión anterior, nunca antes de hoy.
  const pat = pl.pat || {}; let date = prevDate && prevDate >= today ? fmt(addDays(parse(prevDate), 1)) : today;
  for (let i = 0; i < 14 && Object.keys(pat).length && !pat[parse(date).getDay()]; i++) date = fmt(addDays(parse(date), 1));
  const slot = pat[parse(date).getDay()] || Object.values(pat)[0] || {};
  const h0 = slot.h != null ? slot.h : S.cfg.open;
  const mins = []; for (let x = 0; x < 60; x += S.cfg.medMin || 20) mins.push(x);
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>Agendar sesión ${n}</h2>
    <p class="sub">${esc(pt.name)} · ${esc(planTypeText(pl) || pl.dx || 'Tratamiento')} · con ${esc((pro || {}).name || 'profesional')}</p>
    <form id="mf" autocomplete="off">
      <div class="row2"><label class="fld"><span>Fecha</span><input type="date" name="date" value="${date}" required></label>
        <label class="fld"><span>Hora</span><select name="h">${hourOpts(S.cfg.open, S.cfg.close - 1, h0)}</select></label></div>
      ${med ? `<label class="fld"><span>Minuto</span><select name="m">${mins.map(x => `<option value="${x}"${x === (slot.m || 0) ? ' selected' : ''}>${pad(x)}</option>`).join('')}</select></label>` : ''}
      <label class="fld"><span>Estado</span><select name="st"><option value="prog">Pendiente</option><option value="asist">Asistió</option><option value="falto">Faltó</option></select></label>
      <p class="hint">Se agenda solo esta sesión. Su número sale de la fecha que elijas (las sesiones se numeran por orden de fecha); el resto del esquema no se toca.</p>
      <p class="err" id="ferr"></p><button class="btn" type="submit">Agendar sesión ${n}</button>
    </form>`);
  const f = $('#mf'); const st = f.elements.st; if (date < today) st.value = 'asist';
  f.elements.date.onchange = () => { st.value = f.elements.date.value < todayStr() ? 'asist' : 'prog'; };
  $('#modal').onclick = e => { if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) closeModal(); };
  f.onsubmit = async e => {
    e.preventDefault(); const btn = f.querySelector('button[type=submit]'); btn.disabled = true; $('#ferr').textContent = '';
    try {
      const r = await addMissingSession({ pid, tid, n, date: f.elements.date.value, h: +f.elements.h.value, m: med ? +f.elements.m.value : null, status: st.value });
      if (!r.ok) { $('#ferr').textContent = r.why; btn.disabled = false; return; }
      closeModal(); toast(`Sesión ${n} agendada`);
      if (S.tab === 'patients') { if (PD && PD.proId === pl.proId) loadPatientsMonth(); else renderPatientList(); }
    } catch (er) { console.error(er); $('#ferr').textContent = 'No se pudo guardar. Revisá tu permiso de edición.'; btn.disabled = false; }
  };
}
// mes en el que se factura una sesión: si el tratamiento tiene "facturar en" y la sesión es de ese mes o anterior, va a ese mes
function effBillMonth(p, entYm) {
  const pt = p.pid && S.patients[p.pid]; const pl = pt && pt.plans && p.tid && pt.plans[p.tid];
  const bm = pl && pl.billMonth; return (bm && entYm <= bm) ? bm : entYm;
}
function billMonthOptionsHTML(pl, curYm) {
  const start = pl.start ? ymOf(pl.start) : curYm;
  let from = start < curYm ? start : curYm; const min = ymShift(curYm, -6); if (from < min) from = min;
  const to = ymShift(curYm, 2); const vals = [];
  for (let ym = from; ym <= to; ym = ymShift(ym, 1)) vals.push(ym);
  if (pl.billMonth && !vals.includes(pl.billMonth)) vals.push(pl.billMonth);
  return `<option value="">Cada mes por separado</option>` + vals.map(ym => `<option value="${ym}"${pl.billMonth === ym ? ' selected' : ''}>${esc(ymLabel(ym))}</option>`).join('');
}
async function setBillMonth(pid, tid, ym) {
  const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid];
  if (!pl) { toast('No se encontró el tratamiento.'); return false; }
  if (!canEditPatient(pt)) { toast('No tenés permiso sobre este paciente.'); return false; }
  pl.billMonth = ym || null; pt.updated = Date.now();
  await Store.setPatient(pid, pt); S.patients[pid] = clone(pt);
  toast(ym ? `Se factura en ${ymLabel(ym)}` : 'Se factura cada mes por separado');
  return true;
}
async function bumpLast(pid, tid, date) {
  try { const pt = await Store.getPatient(pid); const pl = pt && pt.plans && pt.plans[tid];
    if (pl && date > (pl.lastDate || '')) { pl.lastDate = date; await Store.setPatient(pid, pt); } } catch (e) {}
}

/* ================= dinero ================= */
const MONEY = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });
const money = n => MONEY.format(n || 0);
const numFmt = n => n == null ? '' : n.toLocaleString('es-AR', { maximumFractionDigits: 2 });
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
function parseMoney(v) {
  let t = String(v == null ? '' : v).replace(/[^\d.,-]/g, '');
  if (!t) return null;
  if (t.includes(',') && t.includes('.')) t = t.replace(/\./g, '').replace(',', '.');
  else if (t.includes(',')) t = t.replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = parseFloat(t); return isFinite(n) ? n : null;
}
const entryKey = p => p.pid || ('n_' + norm(p.name).replace(/[^a-z0-9]/g, '_'));
function priceFor(b, c) { const pr = b.prices || {}; if (pr[c] > 0) return pr[c]; const cp = S.cfg.catPrices || {}; if (cp[c] > 0) return cp[c]; return (!b.prices && b.price > 0) ? b.price : 0; }
let MD = null;   // datos del mes cargado
function catOf(p) {
  const c = (MD.bill.cats || {})[entryKey(p)]; if (c != null) return c;
  const pt = p.pid && S.patients[p.pid]; return (pt && pt.payCat) || 0;
}
function billCalc(b, byCat) {
  let auto = 0, real = 0;
  for (let c = 0; c <= 4; c++) { auto += (byCat[c] || 0) * priceFor(b, c); real += byCat[c] || 0; }
  auto = round2(auto);
  const billed = b.billed != null ? b.billed : auto;
  const pct = b.pct != null ? Math.max(0, Math.min(100, b.pct)) : 100;
  const expected = round2(billed * pct / 100);
  const paid = b.paid != null ? b.paid : null;
  return { real, auto, billed, manual: b.billed != null, pct, expected, paid, diff: paid == null ? null : round2(paid - expected) };
}
function verdictHTML(c, byCat, b) {
  let rows = `<div class="brow"><span>Sesiones realizadas</span><b>${c.real}</b></div>`;
  for (let k = 1; k <= 4; k++) if (byCat[k]) rows += `<div class="brow sub"><span>Categoría ${k}: ${byCat[k]} × ${money(priceFor(b, k))}</span><b>${money(byCat[k] * priceFor(b, k))}</b></div>`;
  if (byCat[0]) rows += `<div class="brow sub"><span>Sin categoría asignada: ${byCat[0]} ${byCat[0] === 1 ? 'sesión' : 'sesiones'}${priceFor(b, 0) ? '' : ' (no se valorizan)'}</span><b>${money(byCat[0] * priceFor(b, 0))}</b></div>`;
  rows += `
    <div class="brow"><span>Facturado${c.manual ? ' (monto cargado a mano)' : ''}</span><b>${money(c.billed)}</b></div>
    <div class="brow"><span>Corresponde al profesional (${numFmt(c.pct)}%)</span><b>${money(c.expected)}</b></div>
    <div class="brow"><span>Liquidado</span><b>${c.paid == null ? 'sin cargar' : money(c.paid)}</b></div>`;
  let cls, msg;
  if (c.paid == null) { cls = 'warn'; msg = c.expected > 0 ? `Pendiente de liquidar ${money(c.expected)}` : 'Cargá lo facturado y lo liquidado'; }
  else if (Math.abs(c.diff) < 0.01) { cls = 'ok'; msg = '✓ Pago correcto'; }
  else if (c.diff < 0) { cls = 'bad'; msg = `Falta liquidar ${money(-c.diff)}`; }
  else { cls = 'bad'; msg = `Se liquidó de más ${money(c.diff)}`; }
  return { cls, html: rows + `<div class="bverdict">${msg}</div>` };
}

/* ================= registro mensual ================= */
function goTab(t) {
  S.tab = t;
  app.querySelectorAll('.tab').forEach(x => x.dataset.tab === t ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  renderView(true);
}
function viewMonth() {
  const sec = isSec();
  const pros = Object.entries(S.users).filter(([, u]) => isPro(u)).sort(byName);
  if (sec) { if (!S.proId || !pros.some(p => p[0] === S.proId)) S.proId = pros[0] ? pros[0][0] : null; } else S.proId = S.me;
  const [y, mo] = S.month.split('-').map(Number);
  $('#view').innerHTML = `
    <div class="bar">
      <button class="btn ghost small" id="mprev" aria-label="Mes anterior">‹</button>
      <div class="wk-title" style="min-width:170px">${MONTHS[mo - 1][0].toUpperCase() + MONTHS[mo - 1].slice(1)} ${y}</div>
      <button class="btn ghost small" id="mnext" aria-label="Mes siguiente">›</button>
      <button class="btn ghost small" id="mtoday">Este mes</button>
      <span class="grow"></span>
      ${sec && pros.length ? `<label class="lbl rolefilter">Registro de <select id="mpro" class="sel-pro">${pros.map(([id, u]) => `<option value="${id}"${id === S.proId ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>` : ''}
    </div>
    <div class="bar"><label class="chk-line" style="min-height:36px"><input type="checkbox" id="mdet" ${S.mdet ? 'checked' : ''}><span>Mostrar pacientes de cada día</span></label><span class="grow"></span><button class="btn ghost small" id="mrefresh">Actualizar</button></div>
    <div id="mbody"><div class="empty"><p>Cargando registro…</p></div></div>`;
  const shift = n => { const d = new Date(y, mo - 1 + n, 1); S.month = d.getFullYear() + '-' + pad(d.getMonth() + 1); viewMonth(); };
  $('#mprev').onclick = () => shift(-1); $('#mnext').onclick = () => shift(1);
  $('#mtoday').onclick = () => { const t = nowBA(); S.month = t.getFullYear() + '-' + pad(t.getMonth() + 1); viewMonth(); };
  const sp = $('#mpro'); if (sp) sp.onchange = () => { S.proId = sp.value; viewMonth(); };
  $('#mdet').onchange = e => { S.mdet = e.target.checked; if (MD) drawMonth(); };
  $('#mrefresh').onclick = () => loadMonth();
  loadMonth();
}

async function loadMonth() {
  const box = $('#mbody'); if (!box) return;
  const pro = S.users[S.proId];
  if (!pro) { box.innerHTML = '<div class="empty"><h2>No hay profesionales</h2></div>'; return; }
  const ym = S.month; const first = ymStart(ym), last = ymEnd(ym);
  const token = S.mtoken = (S.mtoken || 0) + 1;
  let byDate, bill, prevByDate = {};
  try {
    let prevStart = null;
    Object.values(S.patients).forEach(pt => Object.values(pt.plans || {}).forEach(pl => {
      if (pl.proId === S.proId && pl.billMonth === ym && pl.start && pl.start < first) { const s0 = fmt(addDays(parse(pl.start), -14)); if (!prevStart || s0 < prevStart) prevStart = s0; }
    }));
    [byDate, bill, prevByDate] = await Promise.all([fetchEntries(S.proId, first, last), Store.getBilling(S.proId + '_' + ym), prevStart ? fetchEntries(S.proId, prevStart, fmt(addDays(parse(first), -1))) : Promise.resolve({})]);
  } catch (e) { box.innerHTML = '<div class="empty"><h2>No se pudo cargar</h2><p>Probá con Actualizar.</p></div>'; return; }
  if (token !== S.mtoken || !$('#mbody')) return;
  MD = { proId: S.proId, month: ym, byDate, prevByDate, bill: bill || {} };
  drawMonth();
}

async function saveBill() {
  const b = MD.bill;
  await Store.setBilling(MD.proId + '_' + MD.month, { proId: MD.proId, month: MD.month, prices: b.prices || {}, billed: b.billed != null ? b.billed : null, pct: b.pct != null ? b.pct : null, paid: b.paid != null ? b.paid : null, note: b.note || '', cats: b.cats || {}, pats: b.pats || {}, updated: Date.now() });
}

function patDetailHTML(o) {
  const ym = MD.month; const items = [];
  const pull = (src, isPrev) => Object.entries(src || {}).forEach(([date, list]) => list.forEach(p => {
    if (entryKey(p) !== o.key) return;
    if (isPrev && effBillMonth(p, ymOf(date)) !== ym) return;
    items.push({ date, p, prev: isPrev });
  }));
  pull(MD.byDate, false); pull(MD.prevByDate, true);
  items.sort((a, b) => a.date.localeCompare(b.date) || a.p._k.localeCompare(b.p._k, undefined, { numeric: true }));
  const pt = o.pid && S.patients[o.pid];
  const planOfIt = it => (pt && pt.plans && it.p.tid && pt.plans[it.p.tid]) || null;
  const when = it => { const parts = it.p._k.split('_'); return `${labelDate(it.date)} · ${tm(+parts[1], parts[2] != null ? +parts[2] : 0)}`; };
  const info = p => {
    const st = p.status || 'prog'; const ex = []; let cls, txt;
    if (st === 'asist') { cls = 'ok'; txt = '✓ Asistió'; }
    else if (st === 'falto') { cls = 'no'; txt = '✗ Faltó'; }
    else if (st === 'rec-done') { cls = 'rec'; txt = '↻ Faltó y se recuperó' + (p.recTo ? ' el ' + labelDate(p.recTo.split('_')[0]) : ''); ex.push('cuenta como realizada'); }
    else if (st === 'cancel') { cls = 'no'; txt = '⊘ Cancelada'; if (p.cancelReason) ex.push(p.cancelReason); }
    else { cls = 'pend'; txt = p.rec ? '○ Recupero pendiente' : '○ Pendiente'; }
    if (p.rec && st !== 'prog') ex.push('Es un recupero');
    if (p.rec && p.recFrom) ex.push('de la falta del ' + labelDate(p.recFrom));
    if (p.sob) ex.push('Sobreturno');
    return { cls, txt, ex };
  };
  const tids = [...new Set(items.map(i => i.p.tid).filter(Boolean))];
  const head = pt ? tids.map(t => ({ t, pl: pt.plans && pt.plans[t] })).filter(x => x.pl).map(({ t, pl }) => `<div class="plhead"><p class="hint" style="margin:0 0 6px">Tratamiento: ${esc(pl.dx || 'sin diagnóstico')}${planTypeText(pl) ? ' (' + esc(planTypeText(pl)) + ')' : ''}. Sesiones agendadas ${pl.placed || 0} de ${pl.total}. Recuperos usados ${pl.recUsed || 0} de ${S.cfg.maxRec}.</p>
    <label class="bmsel"><span>Se factura en</span><select data-bm="${esc(o.pid)}|${esc(t)}" ${canEditPatient(pt) ? '' : 'disabled'}>${billMonthOptionsHTML(pl, ym)}</select></label></div>`).join('') : '';
  return `<div class="pdetail">${head}<ul class="dl">${items.map(it => { const i = info(it.p); const pl = planOfIt(it);
    return `<li><span class="dt">${esc(when(it))}</span><span class="st ${i.cls}">${esc(i.txt)}</span>${it.p.n || (it.p.nv && it.p.f) ? `<span class="ex">${esc(sesLabel(it.p, pl))}</span>` : ''}${it.prev ? '<span class="ex">del mes anterior, se factura este mes</span>' : ''}${i.ex.map(x => `<span class="ex">${esc(x)}</span>`).join('')}</li>`; }).join('')}</ul></div>`;
}

function monthCompute() {
  const { byDate, bill } = MD; const prevByDate = MD.prevByDate || {}; const pats = bill.pats || {}; const ym = MD.month;
  const pct = 100;
  const map = {};
  const row = p => { const key = entryKey(p); return map[key] = map[key] || { key, pid: p.pid || '', name: pname(p), cat: catOf(p), prog: 0, real: 0, falt: 0, pend: 0, recs: 0, bReal: 0, carry: 0, carryMonths: {}, defer: '' }; };
  Object.values(byDate).forEach(list => list.forEach(p => {
    const o = row(p);
    if (p.status !== 'cancel') o.prog++;
    if (p.rec) o.recs++;
    if (doneSt(p)) o.real++; else if (p.status === 'falto') o.falt++; else if ((p.status || 'prog') === 'prog') o.pend++;
    const eff = effBillMonth(p, ym);
    if (eff === ym) { if (doneSt(p)) o.bReal++; } else if (eff > o.defer) o.defer = eff;
  }));
  Object.entries(prevByDate).forEach(([date, list]) => list.forEach(p => {
    if (!doneSt(p)) return;
    const eY = ymOf(date); if (effBillMonth(p, eY) !== ym) return;
    const o = row(p); o.bReal++; o.carry++; o.carryMonths[eY] = (o.carryMonths[eY] || 0) + 1;
  }));
  const rows = Object.values(map).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const tot = { prog: 0, real: 0, billed: 0, expected: 0, paid: 0, paidAny: false, nocat: 0 };
  rows.forEach(o => {
    const pp = pats[o.key] || {};
    o.deferred = !!o.defer && o.bReal === 0;
    o.shown = o.carry > 0 ? o.bReal : o.real;
    o.auto = round2(o.bReal * priceFor(bill, o.cat));
    o.ov = pp.billed != null;
    o.billed = o.deferred ? 0 : (o.ov ? pp.billed : o.auto);
    o.expected = round2(o.billed * pct / 100);
    o.paid = o.deferred ? null : (pp.paid != null ? pp.paid : null);
    o.diff = o.paid == null ? null : round2(o.paid - o.expected);
    tot.prog += o.prog; tot.real += o.shown; tot.billed += o.billed; tot.expected += o.expected;
    if (o.paid != null) { tot.paid += o.paid; tot.paidAny = true; }
    if (o.bReal && !o.cat && !priceFor(bill, 0)) tot.nocat++;
  });
  tot.billed = round2(tot.billed); tot.expected = round2(tot.expected); tot.paid = round2(tot.paid);
  return { rows, tot, pct };
}
function totStatus(t) {
  if (!t.paidAny) return { cls: '', txt: '' };
  const d = round2(t.paid - t.expected);
  if (Math.abs(d) < 0.01) return { cls: 'ok', txt: '✓ Correcto' };
  return d < 0 ? { cls: 'no', txt: 'Falta ' + money(-d) } : { cls: 'no', txt: 'De más ' + money(d) };
}
function rowStatus(o) {
  if (o.paid == null) return o.expected > 0 ? { cls: 'pend', txt: 'Pendiente' } : { cls: '', txt: '' };
  if (Math.abs(o.diff) < 0.01) return { cls: 'ok', txt: '✓ Correcto' };
  return o.diff < 0 ? { cls: 'no', txt: 'Falta ' + money(-o.diff) } : { cls: 'no', txt: 'De más ' + money(o.diff) };
}

function drawMonth() {
  const box = $('#mbody'); if (!box || !MD) return;
  MD.bill.pats = MD.bill.pats || {};
  const { byDate, bill } = MD;
  const [y, mo] = MD.month.split('-').map(Number); const ym = MD.month;
  const ndays = new Date(y, mo, 0).getDate(); const todayS = fmt(nowBA()); const prefix = y + '-' + pad(mo) + '-';
  const showF = [0, 1, 2, 3, 4].some(c => priceFor(bill, c) > 0); const cols = showF ? 7 : 6;
  const T = { prog: 0, real: 0, falt: 0, pend: 0, rec: 0 }; let acum = 0; let rows = '';
  for (let day = 1; day <= ndays; day++) {
    const date = prefix + pad(day); const dow = parse(date).getDay();
    const list = (byDate[date] || []).slice().sort((a, b) => a._k.localeCompare(b._k, undefined, { numeric: true }));
    const prog = list.filter(p => p.status !== 'cancel').length;
    const real = list.filter(doneSt).length;
    const falt = list.filter(p => p.status === 'falto').length;
    const pend = list.filter(p => (p.status || 'prog') === 'prog').length;
    const rec = list.filter(p => p.rec).length;
    let fact = 0; list.forEach(p => { if (doneSt(p) && effBillMonth(p, ym) === ym) fact += priceFor(bill, catOf(p)); });
    acum += real; T.prog += prog; T.real += real; T.falt += falt; T.pend += pend; T.rec += rec;
    const off = (!S.cfg.days.includes(dow) || isClosed(date)) && !list.length; const hol = holidayOf(date);
    rows += `<tr class="${off ? 'off' : ''} ${date === todayS ? 'today' : ''}" data-date="${date}"><td><b>${day}</b> <small>${DAYS_S[dow]}</small>${hol ? `<small class="hl2">${esc(hol.name)}</small>` : ''}</td><td>${prog || '·'}</td><td>${real || '·'}</td><td>${falt || '·'}</td><td>${rec || '·'}</td><td><b>${acum}</b></td>${showF ? `<td>${fact ? money(fact) : '·'}</td>` : ''}</tr>`;
    if (S.mdet && list.length) rows += `<tr class="det"><td colspan="${cols}">${list.map(p => { const st = p.status || 'prog'; const mk = st === 'asist' ? '✓' : st === 'falto' ? '✗' : st === 'rec-done' ? '↻' : '·'; return `<span class="dp${isFirstSes(p) ? ' first' : isFinalSes(p) ? ' fin' : ''}">${esc(pname(p))}${p.n ? `<sup>${p.n}</sup>` : ''} ${mk}</span>`; }).join('')}</td></tr>`;
  }
  const C = monthCompute();
  const canBill = isSec() || MD.proId === S.me; const dis = canBill ? '' : 'disabled';
  const prow = C.rows.map(o => { const open = !!S.openPat[o.key]; const st = rowStatus(o);
    return `<tr class="pr"><td class="nmc" data-ptoggle="${esc(o.key)}" role="button" tabindex="0" aria-expanded="${open}"><span class="chev">${open ? '▾' : '▸'}</span> <b>${esc(o.name)}</b>${o.falt || o.recs ? `<small>${o.falt ? o.falt + (o.falt === 1 ? ' falta' : ' faltas') : ''}${o.falt && o.recs ? ' · ' : ''}${o.recs ? o.recs + (o.recs === 1 ? ' recupero' : ' recuperos') : ''}</small>` : ''}</td>
      <td>${o.prog}</td><td>${o.shown}${o.carry ? `<small class="cp">${o.real} de ${esc(ymMonthName(ym))} + ${o.carry} de ${esc(carryNames(o))}</small>` : ''}</td>
      ${o.deferred ? `<td colspan="2" class="dfr">Se factura en <b>${esc(ymLabel(o.defer))}</b></td>` : `<td><input class="mi${o.ov ? '' : ' auto'}" type="text" inputmode="decimal" data-f="billed" data-key="${esc(o.key)}" placeholder="$ 0" value="${esc(numFmt(o.billed || null))}" ${dis} aria-label="Monto facturado de ${esc(o.name)}"></td>
      <td><input class="mi" type="text" inputmode="decimal" data-f="paid" data-key="${esc(o.key)}" placeholder="Sin cargar" value="${esc(numFmt(o.paid))}" ${dis} aria-label="Monto liquidado de ${esc(o.name)}"><div class="rs ${st.cls}" data-rs="${esc(o.key)}">${esc(st.txt)}</div></td>`}
      <td><select data-cat="${esc(o.key)}" data-pid="${esc(o.pid)}" ${dis} aria-label="Categoría de ${esc(o.name)}"><option value="0">Sin cat.</option>${[1, 2, 3, 4].map(c => `<option value="${c}"${o.cat === c ? ' selected' : ''}>${c}</option>`).join('')}</select></td></tr>
      ${open ? `<tr class="det2"><td colspan="6">${patDetailHTML(o)}</td></tr>` : ''}`; }).join('');

  box.innerHTML = `
    <div class="stats">
      <div class="stat"><b>${T.real}</b><span>Sesiones realizadas</span></div>
      <div class="stat"><b>${T.falt}</b><span>Faltas</span></div>
      <div class="stat"><b>${T.pend}</b><span>Pendientes de marcar</span></div>
      <div class="stat"><b>${T.rec}</b><span>Recuperos</span></div>
    </div>
    <section class="panel" style="margin-bottom:14px"><h2 style="font-size:19px;margin-bottom:4px">Pacientes del mes</h2>
      <p class="hint">Tocá el nombre para ver el detalle de sus sesiones. Cargá el monto facturado y el liquidado de cada paciente: la planilla te indica si el pago es correcto. Si un tratamiento empezó el mes anterior, abrí el paciente y elegí "Se factura en": sus sesiones se suman al mes que corresponda.</p>
      ${C.rows.length ? `<div class="gridbox"><table class="mt ptab"><thead><tr><th>Nombre</th><th>Sesiones programadas</th><th>Sesiones realizadas</th><th>Monto facturado</th><th>Monto liquidado</th><th>Categoría</th></tr></thead>
        <tbody>${prow}<tr class="tot"><td>Total</td><td id="t-prog">${C.tot.prog}</td><td id="t-real">${C.tot.real}</td><td id="t-billed">${money(C.tot.billed)}</td><td><span id="t-paid">${C.tot.paidAny ? money(C.tot.paid) : '·'}</span><div class="rs ${totStatus(C.tot).cls}" id="t-rs">${totStatus(C.tot).txt}</div></td><td></td></tr></tbody></table></div>` : '<p class="hint">No hay sesiones cargadas este mes.</p>'}
    </section>
    <section class="panel" style="margin-top:14px"><h2 style="font-size:19px;margin-bottom:8px">Registro diario</h2>
      <div class="gridbox"><table class="mt dtab"><thead><tr><th>Día</th><th>Prog.</th><th>Realiz.</th><th>Faltas</th><th>Recup.</th><th>Acum.</th>${showF ? '<th>Facturado</th>' : ''}</tr></thead>
        <tbody>${rows}<tr class="tot"><td>Total del mes</td><td>${T.prog}</td><td>${T.real}</td><td>${T.falt}</td><td>${T.rec}</td><td>${T.real}</td>${showF ? `<td>${money(C.tot.billed)}</td>` : ''}</tr></tbody></table></div>
      <p class="summary">Prog. = sesiones programadas. Realiz. = con asistencia marcada, más las faltas que se recuperaron en otra fecha (cuentan igual que la sesión de recupero). Tocá un día para abrirlo en la agenda.</p></section>`;

  const updateLive = skip => {
    const L = monthCompute();
    L.rows.forEach(o => {
      const st = rowStatus(o); const rs = box.querySelector(`[data-rs="${o.key}"]`); if (rs) { rs.className = 'rs ' + st.cls; rs.textContent = st.txt; }
      const bi = box.querySelector(`[data-f=billed][data-key="${o.key}"]`);
      if (bi && bi !== skip && bi !== document.activeElement) { bi.value = numFmt(o.billed || null); bi.classList.toggle('auto', !o.ov); }
    });
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set('#t-prog', L.tot.prog); set('#t-real', L.tot.real); set('#t-billed', money(L.tot.billed)); set('#t-paid', L.tot.paidAny ? money(L.tot.paid) : '·');
    const ts = totStatus(L.tot); const tr = $('#t-rs'); if (tr) { tr.className = 'rs ' + ts.cls; tr.textContent = ts.txt; }
  };
  const persist = async () => { try { await saveBill(); toast('Guardado'); } catch (er) { toast('No se pudo guardar. Revisá tu permiso de edición.'); } };

  box.oninput = e => {
    const t = e.target; if (!canBill) return;
    if (t.matches('[data-f]')) { const pp = MD.bill.pats[t.dataset.key] = MD.bill.pats[t.dataset.key] || {}; pp[t.dataset.f] = parseMoney(t.value); t.classList.remove('auto'); updateLive(t); }
  };
  box.onchange = async e => {
    const t = e.target; if (!canBill) return;
    if (t.matches('[data-cat]')) {
      const v = +t.value, key = t.dataset.cat, pid = t.dataset.pid;
      MD.bill.cats = Object.assign({}, MD.bill.cats); MD.bill.cats[key] = v;
      drawMonth();
      try {
        await saveBill();
        if (pid) { const pt = await Store.getPatient(pid); if (pt) { pt.payCat = v; pt.updated = Date.now(); await Store.setPatient(pid, pt); } }
        toast('Categoría guardada');
      } catch (er) { toast('No se pudo guardar la categoría.'); }
    } else if (t.matches('[data-bm]')) {
      const [pid, tid] = t.dataset.bm.split('|');
      try { if (await setBillMonth(pid, tid, t.value)) loadMonth(); } catch (er) { toast('No se pudo guardar.'); }
    } else if (t.matches('[data-f]')) {
      const pp = MD.bill.pats[t.dataset.key] = MD.bill.pats[t.dataset.key] || {};
      if (t.dataset.f === 'billed' && pp.billed != null) { const o = monthCompute().rows.find(r => r.key === t.dataset.key); if (o && Math.abs(pp.billed - o.auto) < 0.01) pp.billed = null; }
      updateLive(); await persist();
    }
  };
  box.onclick = e => {
    const t = e.target.closest('[data-ptoggle]'); if (!t) return;
    S.openPat[t.dataset.ptoggle] = !S.openPat[t.dataset.ptoggle]; drawMonth();
  };
  box.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-ptoggle]')) { e.preventDefault(); e.target.click(); } };
  box.querySelector('.dtab tbody').onclick = e => {
    const tr = e.target.closest('tr[data-date]'); if (!tr) return;
    S.week = mondayKey(tr.dataset.date); S.mobDay = parse(tr.dataset.date).getDay(); goTab('agenda');
  };
}

/* ================= copias de seguridad ================= */
const BK_EVERY = 12 * 3600 * 1000, BK_KEEP = 14, BK_LEAVE = 3, BK_TAB = uid(); // BK_LEAVE: las que quedan al tocar "Borrar las viejas"
let bkBusy = false, bkTimer = null, DLC;
function b64FromBuf(buf) { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
async function packJSON(str) {
  if (window.CompressionStream) { try { const cs = new CompressionStream('gzip'); const w = cs.writable.getWriter(); w.write(new TextEncoder().encode(str)); w.close(); return 'z:' + b64FromBuf(await new Response(cs.readable).arrayBuffer()); } catch (e) {} }
  return 'r:' + btoa(unescape(encodeURIComponent(str)));
}
async function unpackJSON(s) {
  if (s.startsWith('r:')) return decodeURIComponent(escape(atob(s.slice(2))));
  const bin = atob(s.slice(2)); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const ds = new DecompressionStream('gzip'); const w = ds.writable.getWriter(); w.write(u); w.close();
  return await new Response(ds.readable).text();
}
function whenTxt(ts) {
  const d = atBA(ts), t = nowBA(); const hm = tm(d.getHours(), d.getMinutes());
  const dd = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  return dd === 0 ? 'hoy ' + hm : dd === 1 ? 'ayer ' + hm : `${d.getDate()} ${MONTHS_S[d.getMonth()]} ${hm}`;
}
async function runBackup(kind) {
  const data = await Store.dump();
  const str = JSON.stringify(data); const packed = await packJSON(str);
  const chunks = []; for (let i = 0; i < packed.length; i += 180000) chunks.push(packed.slice(i, i + 180000));
  const meta = { id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now(), kind, by: S.me || '', byName: (S.users[S.me] || {}).name || '', n: chunks.length, bytes: str.length,
    counts: { users: Object.keys(data.users).length, patients: Object.keys(data.patients).length, agenda: Object.keys(data.agenda).length, billing: Object.keys(data.billing).length } };
  await Store.bkPut(meta, chunks);
  const list = await Store.bkList();
  for (const m of list.slice(BK_KEEP)) { try { await Store.bkDel(m); } catch (e) {} }
  return meta;
}
async function maybeAutoBackup() {
  if (bkBusy || !S.me || !isSec()) return; bkBusy = true;
  try {
    const last = await Store.bkLast();
    if (last && Date.now() - last.at < BK_EVERY) return;
    if (!(await Store.bkLock(S.me + ':' + BK_TAB))) return;
    const again = await Store.bkLast(); if (again && Date.now() - again.at < BK_EVERY) return;
    await runBackup('auto');
    if ($('#bkp')) renderBackups();
  } catch (e) { console.warn('copia automática', e); } finally { bkBusy = false; }
}
function startBackupTimer() { if (bkTimer) return; setTimeout(maybeAutoBackup, 5000); bkTimer = setInterval(maybeAutoBackup, 30 * 60 * 1000); }
function stopBackupTimer() { if (bkTimer) { clearInterval(bkTimer); bkTimer = null; } }
async function saveFile(filename, text) {
  try { if (DLC === undefined) DLC = (window.claude && window.claude.use) ? await window.claude.use('downloads') : null; } catch (e) { DLC = null; }
  if (DLC) { try { await DLC.save({ filename, data: text }); toast('Archivo listo para guardar'); } catch (e) { if (!e || e.code !== 'declined') toast('No se pudo guardar el archivo.'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const stamp = ts => { const d = atBA(ts || Date.now()); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`; };
async function restoreData(data, label) {
  if (!isSec()) return toast('Solo la secretaría puede restaurar copias.');
  if (!data || data.v !== 1 || !data.users || !data.agenda) return toast('Ese archivo no parece una copia válida de la agenda.');
  const msg = `Se reemplazan los datos actuales por los de la copia ${label}: ${Object.keys(data.users).length} perfiles, ${Object.keys(data.patients || {}).length} pacientes y ${Object.keys(data.agenda).length} semanas de agenda. Antes se guarda una copia de lo que hay ahora.`;
  if (!(await confirmBox(msg, 'Restaurar'))) return;
  try { await runBackup('pre-restore'); await Store.restoreAll(data); toast('Copia restaurada'); if ($('#bkp')) renderBackups(); }
  catch (e) { console.error(e); toast('No se pudo restaurar por completo. Probá de nuevo.'); }
}
async function renderBackups() {
  const box = $('#bkp'); if (!box) return;
  let list = []; try { list = await Store.bkList(); } catch (e) {}
  const last = list[0]; const kindTxt = { auto: 'Automática', manual: 'Manual', 'pre-restore': 'Antes de restaurar' };
  box.innerHTML = `<h2 style="font-size:19px;margin-bottom:4px">Copias de seguridad</h2>
    <p class="hint">${last ? `Última copia: <b>${esc(whenTxt(last.at))}</b> (${esc(kindTxt[last.kind] || '')}).` : 'Todavía no hay copias.'} La agenda hace una copia sola cada 12 horas mientras alguien la esté usando y guarda las últimas ${BK_KEEP}. ${Store.mode === 'local' ? 'En modo local las copias quedan solo en este navegador.' : ''}</p>
    <div class="actions" style="margin:0 0 8px"><button class="btn" id="bk-now" type="button">Hacer copia ahora</button><button class="btn ghost" id="bk-dl" type="button">Descargar copia actual</button><button class="btn ghost" id="bk-file" type="button">Restaurar desde archivo</button>${list.length > BK_LEAVE ? `<button class="btn danger" id="bk-old" type="button">Borrar las viejas (quedan las ${BK_LEAVE} últimas)</button>` : ''}</div>
    <p class="hint" style="margin-bottom:6px">Tip: descargá una copia cada tanto y guardala en tu Drive o tu computadora, por si algún día se pierde la base de datos completa.</p>
    ${list.map(m => `<div class="person"><div><h3 style="font-size:15px">${esc(whenTxt(m.at))}</h3><p>${esc(kindTxt[m.kind] || '')} · ${m.counts.patients} pacientes, ${m.counts.users} perfiles, ${m.counts.agenda} semanas de agenda</p></div>
      <div class="rowbtns"><button class="btn ghost small" data-bkdl="${esc(m.id)}">Descargar</button><button class="btn ghost small" data-bkrs="${esc(m.id)}">Restaurar</button><button class="btn ghost small" data-bkrm="${esc(m.id)}">Borrar</button></div></div>`).join('')}`;
  const byId = id => list.find(m => m.id === id);
  $('#bk-now').onclick = async e => { e.target.disabled = true; try { await runBackup('manual'); toast('Copia guardada'); await renderBackups(); } catch (er) { toast('No se pudo guardar la copia.'); e.target.disabled = false; } };
  $('#bk-dl').onclick = async () => { try { const d = await Store.dump(); await saveFile(`copia-finochietto-${stamp()}.json`, JSON.stringify(d)); } catch (er) { toast('No se pudo preparar la copia.'); } };
  $('#bk-file').onclick = () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; try { await restoreData(JSON.parse(await f.text()), 'del archivo'); } catch (er) { toast('No se pudo leer ese archivo.'); } };
    inp.click();
  };
  const bo = $('#bk-old');
  if (bo) bo.onclick = async () => {
    const old = list.slice(BK_LEAVE);
    if (!(await confirmBox(`Se borran ${old.length} copias de seguridad, desde la del ${whenTxt(old[0].at)} hacia atrás. Quedan las ${BK_LEAVE} más recientes. Las copias borradas no se pueden recuperar.`, 'Borrar copias', 'Cancelar', 'Borrar copias viejas'))) return;
    bo.disabled = true; let n = 0;
    for (const m of old) { try { await Store.bkDel(m); n++; } catch (er) {} }
    toast(n === old.length ? `${n} copias borradas` : `Se borraron ${n} de ${old.length} copias. Probá de nuevo.`); await renderBackups();
  };
  box.onclick = async e => {
    const rm = e.target.closest('[data-bkrm]');
    if (rm) {
      const m = byId(rm.dataset.bkrm); if (!m) return;
      if (!(await confirmBox(`Se borra la copia del ${whenTxt(m.at)}. No se puede recuperar.`, 'Borrar copia', 'Cancelar', 'Borrar copia de seguridad'))) return;
      try { await Store.bkDel(m); toast('Copia borrada'); } catch (er) { toast('No se pudo borrar la copia.'); }
      return renderBackups();
    }
    const dl = e.target.closest('[data-bkdl]'), rs = e.target.closest('[data-bkrs]');
    const m = byId((dl || rs || {}).dataset && (dl || rs).dataset[dl ? 'bkdl' : 'bkrs']); if (!m) return;
    try { const data = JSON.parse(await unpackJSON(await Store.bkGet(m))); if (dl) await saveFile(`copia-finochietto-${stamp(m.at)}.json`, JSON.stringify(data)); else await restoreData(data, 'del ' + whenTxt(m.at)); }
    catch (er) { console.error(er); toast('No se pudo leer esa copia.'); }
  };
}

/* ================= feriados, días no laborables y cancelación de agenda ================= */
const HOL_TYPES = { nacional: 'Feriado nacional', provincial: 'Feriado provincial', festivo: 'Día festivo', nolab: 'Día no laborable', cierre: 'Cierre del centro' };
// Días no laborables con fines turísticos (los fija el Gobierno cada año; no se pueden calcular)
const TURIST = { 2025: ['05-02', '08-15', '11-21'], 2026: ['03-23', '07-10', '12-07'] };
const HOLCACHE = {};
function easterDate(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
// Ley 27.399, art. 6: trasladables en martes/miércoles pasan al lunes anterior; en jueves/viernes, al lunes siguiente
function moveHol(y, m1, d) { const dt = new Date(y, m1 - 1, d); const w = dt.getDay(); if (w === 2 || w === 3) return addDays(dt, -(w - 1)); if (w === 4 || w === 5) return addDays(dt, 8 - w); return dt; }
function autoHolidays(y) {
  if (HOLCACHE[y]) return HOLCACHE[y];
  const out = {};
  const put = (dt, name, type) => { const k = fmt(dt); if (out[k]) out[k] = { name: out[k].name + ' / ' + name, type: (out[k].type === 'nacional' || type === 'nacional') ? 'nacional' : type, auto: true }; else out[k] = { name, type, auto: true }; };
  const E = easterDate(y);
  put(new Date(y, 0, 1), 'Año Nuevo', 'nacional');
  put(addDays(E, -48), 'Carnaval', 'nacional'); put(addDays(E, -47), 'Carnaval', 'nacional');
  put(new Date(y, 2, 24), 'Día Nacional de la Memoria por la Verdad y la Justicia', 'nacional');
  put(new Date(y, 3, 2), 'Día del Veterano y de los Caídos en la Guerra de Malvinas', 'nacional');
  put(addDays(E, -3), 'Jueves Santo', 'nolab'); put(addDays(E, -2), 'Viernes Santo', 'nacional');
  put(new Date(y, 4, 1), 'Día del Trabajador', 'nacional'); put(new Date(y, 4, 25), 'Día de la Revolución de Mayo', 'nacional');
  const tr = (m1, d, name) => { const dt = moveHol(y, m1, d); put(dt, name + (fmt(dt) !== `${y}-${pad(m1)}-${pad(d)}` ? ' (trasladado)' : ''), 'nacional'); };
  tr(6, 17, 'Paso a la Inmortalidad del Gral. Güemes');
  put(new Date(y, 5, 20), 'Paso a la Inmortalidad del Gral. Belgrano', 'nacional'); put(new Date(y, 6, 9), 'Día de la Independencia', 'nacional');
  tr(8, 17, 'Paso a la Inmortalidad del Gral. San Martín'); tr(10, 12, 'Día del Respeto a la Diversidad Cultural'); tr(11, 20, 'Día de la Soberanía Nacional');
  put(new Date(y, 11, 8), 'Día de la Inmaculada Concepción de María', 'nacional'); put(new Date(y, 11, 25), 'Navidad', 'nacional');
  (TURIST[y] || []).forEach(md => put(parse(y + '-' + md), 'Día no laborable con fines turísticos', 'nolab'));
  return (HOLCACHE[y] = out);
}
function holidayOf(date) {
  const c = S.cfg; const man = (c.holidays || {})[date];
  if (man) return man.removed ? null : man;
  const yr = (c.holYearly || {})[date.slice(5)]; if (yr && +date.slice(0, 4) >= (yr.from || 0)) return yr;
  if (c.holAuto !== false) { const a = autoHolidays(+date.slice(0, 4))[date]; if (a) return Object.assign({}, a, { closed: a.type === 'nolab' ? c.nolabClose !== false : true }); }
  return null;
}
// Cierre parcial: la fecha guarda h1/h2 (horas) y solo esa franja queda cerrada
const isPartial = h => !!h && h.closed !== false && h.h1 != null && h.h2 != null && (h.h1 > S.cfg.open || h.h2 < S.cfg.close);
const isClosed = date => { const h = holidayOf(date); return !!h && h.closed !== false && !isPartial(h); };       // cerrado todo el día
const closedAt = (date, hr) => { const h = holidayOf(date); return !!h && h.closed !== false && (!isPartial(h) || (hr >= h.h1 && hr < h.h2)); };
const closesSome = date => { const h = holidayOf(date); return !!h && h.closed !== false; };                         // cierra todo o parte del día
const partialTxt = h => h.h2 >= S.cfg.close ? `desde las ${hh(h.h1)}` : h.h1 <= S.cfg.open ? `hasta las ${hh(h.h2)}` : `de ${hh(h.h1)} a ${hh(h.h2)}`;
const blockAt = (doc, date, h) => ((doc && doc.blocks) || []).find(b => b.date === date && h >= b.from && h < b.to) || null;

async function saveCfgPatch(patch) {
  await Store.setCfg(Object.assign({}, S.cfg, patch));
  S.cfg = Object.assign({}, S.cfg, patch);
}
function holList(y) {
  const c = S.cfg; const out = {};
  if (c.holAuto !== false) Object.entries(autoHolidays(y)).forEach(([d, h]) => { out[d] = { date: d, name: h.name, type: h.type, closed: h.type === 'nolab' ? c.nolabClose !== false : true, src: 'auto' }; });
  Object.entries(c.holYearly || {}).forEach(([md, h]) => { if (y >= (h.from || 0)) { const d = y + '-' + md; out[d] = { date: d, name: h.name, type: h.type, closed: h.closed !== false, h1: h.h1, h2: h.h2, src: 'anual', md }; } });
  Object.entries(c.holidays || {}).forEach(([d, h]) => {
    if (!d.startsWith(y + '-')) return;
    if (h.removed) out[d] = Object.assign({}, out[d] || { date: d, name: 'Fecha desactivada', type: 'nacional', closed: true }, { src: 'off' });
    else out[d] = { date: d, name: h.name, type: h.type, closed: h.closed !== false, h1: h.h1, h2: h.h2, src: 'manual' };
  });
  return Object.values(out).sort((a, b) => a.date.localeCompare(b.date));
}
function upcomingClosed() { const r = []; for (let i = 0; i <= 150; i++) { const d = fmt(addDays(nowBA(), i)); if (closesSome(d)) r.push(d); } return r; }
const SRC_TXT = { auto: 'Automático', manual: 'Manual', anual: 'Se repite cada año', off: 'Desactivado' };

function renderHolidays() {
  const box = $('#hol'); if (!box) return;
  const y = S.hy || (S.hy = nowBA().getFullYear()); const c = S.cfg; const ed = S.holEdit || null;
  const list = holList(y); const auto = c.holAuto !== false;
  const tur = TURIST[y] ? `Los días no laborables turísticos de ${y} ya están cargados (Resolución 164/2025 de la Jefatura de Gabinete).` : `Todavía no tengo los días no laborables con fines turísticos de ${y}: los decreta el Gobierno cada año (para 2027 el plazo legal vence el 11 de noviembre de 2026). Cuando salgan, agregalos a mano como "Día no laborable".`;
  box.innerHTML = `<h2 style="font-size:19px;margin-bottom:4px">Feriados y días no laborables</h2>
    <p class="hint">Podés trabajar de forma <b>automática</b> (los feriados nacionales se calculan solos cada año según la Ley 27.399) y de forma <b>manual</b> (agregar, editar o desactivar cualquier fecha). Los provinciales y locales se cargan a mano: si caen siempre el mismo día, marcá "Se repite todos los años" y queda para los años siguientes.</p>
    <label class="chk-line"><input type="checkbox" id="hol-auto" ${auto ? 'checked' : ''}><span>Calcular los feriados nacionales automáticamente cada año</span></label>
    <label class="fld" style="margin-top:6px"><span>En los días no laborables (Jueves Santo y turísticos) el centro</span><select id="hol-nolab" style="max-width:220px"><option value="1" ${c.nolabClose !== false ? 'selected' : ''}>Cierra</option><option value="0" ${c.nolabClose === false ? 'selected' : ''}>Atiende igual</option></select></label>
    <p class="hint">${esc(tur)} Si un feriado trasladable cae sábado o domingo, el Gobierno puede moverlo (Decreto 614/2025): si lo hace, editalo acá.</p>
    <div class="bar"><button class="btn ghost small" id="hy-prev" type="button" aria-label="Año anterior">‹</button><div class="wk-title" style="min-width:70px">${y}</div><button class="btn ghost small" id="hy-next" type="button" aria-label="Año siguiente">›</button></div>
    <form id="holf" autocomplete="off">
      <div class="lbl" style="margin-bottom:6px">${ed ? 'Editar fecha' : 'Agregar fecha'}</div>
      <div class="row2"><label class="fld"><span>Fecha</span><input type="date" name="date" required value="${ed ? esc(ed.date) : ''}"></label>
        <label class="fld"><span>Tipo</span><select name="type">${Object.entries(HOL_TYPES).map(([k, v]) => `<option value="${k}"${ed && ed.type === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label></div>
      <label class="fld"><span>Nombre</span><input type="text" name="name" required maxlength="80" placeholder="Ej.: Día de la Virgen del Valle" value="${ed ? esc(ed.name) : ''}"></label>
      <label class="fld"><span>Ese día el centro</span><select name="mode" style="max-width:260px"><option value="all"${!ed || (ed.closed && !isPartial(ed)) ? ' selected' : ''}>Cierra todo el día</option><option value="part"${ed && isPartial(ed) ? ' selected' : ''}>Cierra algunas horas</option><option value="open"${ed && !ed.closed ? ' selected' : ''}>Atiende igual</option></select></label>
      <div class="row2" id="hol-hrs"${ed && isPartial(ed) ? '' : ' hidden'}><label class="fld"><span>Cierra desde</span><select name="h1">${hourOpts(S.cfg.open, S.cfg.close - 1, ed && isPartial(ed) ? ed.h1 : Math.min(13, S.cfg.close - 1))}</select></label>
        <label class="fld"><span>Hasta</span><select name="h2">${hourOpts(S.cfg.open + 1, S.cfg.close, ed && isPartial(ed) ? ed.h2 : S.cfg.close)}</select></label></div>
      <p class="hint" id="hol-hrs-h"${ed && isPartial(ed) ? '' : ' hidden'}>Fuera de esas horas el centro atiende normal. Ej.: el 31 de diciembre, cierra desde las 13:00 hasta el cierre.</p>
      <label class="chk-line" style="margin-bottom:8px"><input type="checkbox" name="yearly" ${ed && ed.src === 'anual' ? 'checked' : ''}><span>Se repite todos los años (misma fecha)</span></label>
      <div class="actions"><button class="btn" type="submit">${ed ? 'Guardar cambios' : 'Agregar'}</button>${ed ? '<button class="btn ghost" type="button" id="hol-cancel">Cancelar edición</button>' : ''}</div>
    </form>
    <div style="margin-top:10px">${list.length ? list.map(h => `<div class="person${h.src === 'off' ? ' dim' : ''}"><div><h3 style="font-size:15px">${esc(labelDate(h.date))}<span class="badge ${h.type === 'nolab' ? 'med' : h.type === 'nacional' ? 'sec' : ''}">${esc(HOL_TYPES[h.type] || 'Feriado')}</span><span class="badge">${esc(SRC_TXT[h.src])}</span>${h.closed === false && h.src !== 'off' ? '<span class="badge">Atiende igual</span>' : ''}${isPartial(h) && h.src !== 'off' ? `<span class="badge med">Cierra ${esc(partialTxt(h))}</span>` : ''}</h3><p>${esc(h.name)}</p></div>
      <div class="rowbtns">${h.src === 'off' ? `<button class="btn ghost small" data-holres="${esc(h.date)}" type="button">Restaurar</button>` : `<button class="btn ghost small" data-holed="${esc(h.date)}" data-src="${h.src}" type="button">Editar</button><button class="btn ghost small" data-holrm="${esc(h.date)}" data-src="${h.src}" type="button">${h.src === 'auto' ? 'Desactivar' : 'Quitar'}</button>`}</div></div>`).join('') : '<p class="hint">No hay fechas en este año.</p>'}</div>`;
  $('#hy-prev').onclick = () => { S.hy = y - 1; renderHolidays(); };
  $('#hy-next').onclick = () => { S.hy = y + 1; renderHolidays(); };
  const done = async patch => { try { await saveCfgPatch(patch); S.holEdit = null; renderHolidays(); } catch (er) { toast('No se pudo guardar. Revisá tu permiso de edición.'); throw er; } };
  $('#hol-auto').onchange = async e => { try { await saveCfgPatch({ holAuto: e.target.checked }); renderHolidays(); toast(e.target.checked ? 'Feriados nacionales automáticos activados' : 'Feriados automáticos desactivados'); await reviewConflicts(upcomingClosed()); } catch (er) { toast('No se pudo guardar.'); } };
  $('#hol-nolab').onchange = async e => { try { await saveCfgPatch({ nolabClose: e.target.value === '1' }); renderHolidays(); toast('Guardado'); await reviewConflicts(upcomingClosed()); } catch (er) { toast('No se pudo guardar.'); } };
  const hc = $('#hol-cancel'); if (hc) hc.onclick = () => { S.holEdit = null; renderHolidays(); };
  $('#holf').mode.onchange = e => { const on = e.target.value === 'part'; $('#hol-hrs').hidden = !on; $('#hol-hrs-h').hidden = !on; };
  $('#holf').onsubmit = async e => {
    e.preventDefault(); const f = e.target; const date = f.date.value; if (!date) return;
    const holidays = Object.assign({}, c.holidays || {}), yearly = Object.assign({}, c.holYearly || {});
    const mode = f.mode.value; const entry = { name: f.name.value.trim(), type: f.type.value, closed: mode !== 'open' };
    if (mode === 'part') { const h1 = +f.h1.value, h2 = +f.h2.value; if (h2 <= h1) return toast('La hora "hasta" debe ser posterior a "desde".'); entry.h1 = h1; entry.h2 = h2; }
    if (ed) { if (ed.src === 'anual') delete yearly[ed.md]; else if (ed.src === 'manual') delete holidays[ed.date]; else if (ed.src === 'auto' && ed.date !== date) holidays[ed.date] = { removed: true }; }
    if (f.yearly.checked) yearly[date.slice(5)] = Object.assign({}, entry, { from: +date.slice(0, 4) }); else holidays[date] = entry;
    try { S.hy = +date.slice(0, 4); await done({ holidays, holYearly: yearly }); toast(ed ? 'Cambios guardados' : 'Fecha guardada'); await reviewConflicts([date]); } catch (er) {}
  };
  box.onclick = async e => {
    const ee = e.target.closest('[data-holed]'), rm = e.target.closest('[data-holrm]'), rs = e.target.closest('[data-holres]');
    const holidays = Object.assign({}, S.cfg.holidays || {}), yearly = Object.assign({}, S.cfg.holYearly || {});
    if (ee) { const h = holList(y).find(x => x.date === ee.dataset.holed); S.holEdit = h; renderHolidays(); const fo = $('#holf'); if (fo) fo.scrollIntoView({ block: 'center' }); return; }
    if (rs) { delete holidays[rs.dataset.holres]; try { await done({ holidays }); toast('Fecha restaurada'); await reviewConflicts([rs.dataset.holres]); } catch (er) {} return; }
    if (rm) {
      const d = rm.dataset.holrm, src = rm.dataset.src;
      if (src === 'anual') { if (!(await confirmBox('Se quita esta fecha de todos los años.', 'Quitar'))) return; delete yearly[d.slice(5)]; }
      else if (src === 'auto') holidays[d] = { removed: true };
      else delete holidays[d];
      try { await done({ holidays, holYearly: yearly }); toast(src === 'auto' ? 'Fecha desactivada: podés restaurarla cuando quieras' : 'Fecha quitada'); } catch (er) {}
    }
  };
}

async function cancelAgenda({ proIds, from, to, h1, h2, reason, noBlock }) {
  const gid = 'c' + uid(); let n = 0; const pats = new Set();
  for (const proId of proIds) {
    if (!canEditAgenda(proId)) continue;
    for (let d = mondayOf(parse(from)); fmt(d) <= to; d = addDays(d, 7)) {
      const wk = fmt(d); const id = wk + '_' + proId;
      const doc = (await Store.getAgenda(id)) || { week: wk, proId, slots: {} }; doc.slots = doc.slots || {}; doc.blocks = doc.blocks || [];
      let ch = false;
      if (!noBlock) for (let i = 0; i < 7; i++) {
        const date = fmt(addDays(d, i)); if (date < from || date > to) continue;
        doc.blocks.push({ id: uid(), gid, date, from: h1, to: h2, reason, by: S.me, byName: (S.users[S.me] || {}).name || '', at: Date.now() }); ch = true;
      }
      Object.keys(doc.slots).forEach(k => {
        const parts = k.split('_'); const date = parts[0], h = +parts[1];
        if (date < from || date > to || h < h1 || h >= h2) return;
        doc.slots[k].forEach(p => { if ((p.status || 'prog') === 'prog') { p.status = 'cancel'; p.cancelReason = reason; p.cancelGid = gid; n++; pats.add(entryKey(p)); ch = true; } });
      });
      if (ch) await Store.setAgenda(id, doc);
    }
  }
  return { n, patients: pats.size, gid };
}
async function removeBlockGroup(proId, gid) {
  if (!canEditAgenda(proId)) throw new Error('permiso');
  const id = S.week + '_' + proId; const doc = await Store.getAgenda(id); if (!doc) return;
  doc.blocks = (doc.blocks || []).filter(b => (b.gid || b.id) !== gid);
  Object.values(doc.slots || {}).forEach(arr => arr.forEach(p => { if (p.status === 'cancel' && p.cancelGid === gid) { p.status = 'prog'; delete p.cancelReason; delete p.cancelGid; } }));
  await Store.setAgenda(id, doc);
}
function renderCxBar(doc) {
  const bar = $('#cxbar'); if (!bar) return;
  const blocks = (doc && doc.blocks) || []; const can = canEditAgenda(S.proId);
  const nCx = Object.values((doc && doc.slots) || {}).reduce((a, arr) => a + arr.filter(p => p.status === 'cancel').length, 0);
  const auto = nCx && can ? `<div class="rbar"><span><b>${nCx} ${nCx === 1 ? 'sesión cancelada' : 'sesiones canceladas'}</b> esta semana, sin reagendar.</span><button class="btn small" data-autores>Reprogramar corriendo turnos</button></div>` : '';
  if (!blocks.length) { bar.innerHTML = auto; return; }
  const groups = {}; blocks.forEach(b => { (groups[b.gid || b.id] = groups[b.gid || b.id] || []).push(b); });
  bar.innerHTML = auto + Object.entries(groups).map(([gid, bs]) => {
    bs.sort((a, b) => a.date.localeCompare(b.date)); const b0 = bs[0];
    const dates = bs.length === 1 ? labelDate(b0.date) : `${labelDate(bs[0].date)} a ${labelDate(bs[bs.length - 1].date)}`;
    const rng = (b0.from <= S.cfg.open && b0.to >= S.cfg.close) ? 'todo el día' : `de ${hh(b0.from)} a ${hh(b0.to)}`;
    return `<div class="rbar cxb"><span><b>Agenda cancelada</b>: ${esc(dates)}, ${rng}. ${esc(b0.reason || '')}${b0.byName ? ' (' + esc(b0.byName) + ')' : ''}</span>${can ? `<button class="btn ghost small" data-unblock="${esc(gid)}">Habilitar de nuevo</button>` : ''}</div>`;
  }).join('');
}
async function reviewConflicts(dates) {
  const today = fmt(nowBA()); const limit = fmt(addDays(nowBA(), 150));
  const ds = dates.filter(d => d >= today && d <= limit && closesSome(d)).sort(); if (!ds.length) return;
  const pros = Object.entries(S.users).filter(([, u]) => isPro(u)).map(e => e[0]); let n = 0;
  try { for (const id of pros) { const by = await fetchEntries(id, ds[0], ds[ds.length - 1]); ds.forEach(d => (by[d] || []).forEach(p => { if ((p.status || 'prog') === 'prog' && closedAt(d, p.h)) n++; })); } } catch (e) { return; }
  if (!n) return;
  if (!(await confirmBox(`Hay ${n} ${n === 1 ? 'sesión agendada' : 'sesiones agendadas'} en días u horarios que ahora figuran cerrados. ¿Las marco como canceladas para reagendarlas?`, 'Cancelar sesiones'))) return;
  try { let c = 0; for (const d of ds) { const ho = holidayOf(d), pa = isPartial(ho); const r = await cancelAgenda({ proIds: pros, from: d, to: d, h1: pa ? ho.h1 : 0, h2: pa ? ho.h2 : 24, reason: (ho.type === 'cierre' ? 'Cierre del centro: ' : 'Feriado: ') + ho.name + (pa ? ' (' + partialTxt(ho) + ')' : ''), noBlock: true }); c += r.n; } toast(`${c} sesiones marcadas como canceladas`); await offerAutoReschedule(pros, c); }
  catch (e) { toast('No se pudieron cancelar todas las sesiones.'); }
}
function openCancelModal() {
  const pro = S.users[S.proId]; if (!pro || !canEditAgenda(S.proId)) return;
  const sec = isSec(); const mon = parse(S.week); const today = fmt(nowBA());
  const def = (today >= S.week && today <= fmt(addDays(mon, 6))) ? today : S.week;
  const hs = []; for (let h = S.cfg.open; h <= S.cfg.close; h++) hs.push(h);
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>Cancelar agenda</h2>
    <p class="sub">Las sesiones pendientes pasan a "canceladas" para reagendarlas, sin gastar recuperos, y el período queda bloqueado.</p>
    <form id="cxf" autocomplete="off">
      ${sec ? `<label class="fld"><span>Profesional</span><select name="who"><option value="${esc(S.proId)}">${esc(pro.name)}</option><option value="__all">Todos los profesionales</option></select></label>` : `<p class="hint"><b>${esc(pro.name)}</b></p>`}
      <div class="row2"><label class="fld"><span>Desde</span><input type="date" name="from" value="${def}" required></label><label class="fld"><span>Hasta</span><input type="date" name="to" value="${def}" required></label></div>
      <div class="fld"><span>Horario</span><label class="chk-line"><input type="radio" name="rng" value="day" checked><span>Todo el día</span></label><label class="chk-line"><input type="radio" name="rng" value="part"><span>Solo una franja horaria</span></label>
        <div class="row2" id="cxh" hidden><select name="h1" aria-label="Desde la hora">${hs.slice(0, -1).map(h => `<option value="${h}">${hh(h)}</option>`).join('')}</select><select name="h2" aria-label="Hasta la hora">${hs.slice(1).map(h => `<option value="${h}">${hh(h)}</option>`).join('')}</select></div></div>
      <label class="fld"><span>Motivo</span><select name="why"><option>Enfermedad</option><option>Licencia o vacaciones</option><option>Capacitación o congreso</option><option>Trámite personal</option><option>Cierre del centro</option><option>Otro</option></select></label>
      <input type="text" name="note" placeholder="Detalle (opcional)" maxlength="80" style="margin-bottom:12px">
      <p class="hint" id="cxprev">Elegí las fechas.</p><p class="err" id="ferr"></p>
      <div class="actions"><button class="btn danger" type="submit">Cancelar agenda</button><button class="btn ghost" type="button" data-close>Volver</button></div>
    </form>`);
  $('#modal').onclick = e => { if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) closeModal(); };
  const f = $('#cxf'); f.h2.value = String(S.cfg.close);
  const targets = () => (f.who && f.who.value === '__all') ? Object.entries(S.users).filter(([, u]) => isPro(u)).map(e => e[0]) : [S.proId];
  const rangeH = () => f.rng.value === 'part' ? [+f.h1.value, +f.h2.value] : [0, 24];
  let tmr = null, tok = 0;
  const preview = async () => {
    const my = ++tok; const out = $('#cxprev'); if (!out) return;
    const from = f.from.value, to = f.to.value; const [h1, h2] = rangeH();
    if (!from || !to || to < from) { out.textContent = 'Revisá las fechas.'; return; }
    if (h2 <= h1) { out.textContent = 'La hora final debe ser posterior a la inicial.'; return; }
    if ((parse(to) - parse(from)) / 864e5 > 60) { out.textContent = 'Podés cancelar hasta 60 días por vez.'; return; }
    out.textContent = 'Calculando…';
    let n = 0; const pats = new Set();
    try { for (const id of targets()) { const by = await fetchEntries(id, from, to); Object.values(by).forEach(list => list.forEach(p => { const h = +p._k.split('_')[1]; if (h >= h1 && h < h2 && (p.status || 'prog') === 'prog') { n++; pats.add(entryKey(p)); } })); } } catch (e) { out.textContent = ''; return; }
    if (my !== tok) return;
    out.textContent = n ? `Afecta a ${n} ${n === 1 ? 'sesión' : 'sesiones'} de ${pats.size} ${pats.size === 1 ? 'paciente' : 'pacientes'}.` : 'No hay sesiones agendadas en ese período: solo se bloquea la agenda.';
  };
  f.addEventListener('change', e => { if (e.target.name === 'rng') $('#cxh').hidden = f.rng.value !== 'part'; clearTimeout(tmr); tmr = setTimeout(preview, 250); });
  preview();
  f.onsubmit = async e => {
    e.preventDefault(); const err = $('#ferr'); err.textContent = '';
    const from = f.from.value, to = f.to.value; const [h1, h2] = rangeH();
    if (!from || !to || to < from) { err.textContent = 'Revisá las fechas.'; return; }
    if (h2 <= h1) { err.textContent = 'La hora final debe ser posterior a la inicial.'; return; }
    if ((parse(to) - parse(from)) / 864e5 > 60) { err.textContent = 'Podés cancelar hasta 60 días por vez.'; return; }
    const ids = targets(); const reason = f.why.value + (f.note.value.trim() ? ': ' + f.note.value.trim() : '');
    if (!(await confirmBox(`${$('#cxprev').textContent} Se cancela la agenda ${ids.length > 1 ? 'de todos los profesionales' : 'de ' + pro.name} del ${labelDate(from)}${to !== from ? ' al ' + labelDate(to) : ''}.`, 'Cancelar agenda'))) return;
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try { const r = await cancelAgenda({ proIds: ids, from, to, h1, h2, reason }); closeModal(); toast(r.n ? `Agenda cancelada: ${r.n} ${r.n === 1 ? 'sesión pasó' : 'sesiones pasaron'} a canceladas` : 'Agenda cancelada'); await offerAutoReschedule(ids, r.n); }
    catch (er) { console.error(er); err.textContent = 'No se pudo cancelar. Revisá tu permiso de edición.'; btn.disabled = false; }
  };
}

/* ================= reprogramar corriendo los turnos ================= */
async function autoReschedule(proId, only) {
  if (!canEditAgenda(proId)) throw new Error('permiso');
  const pro = S.users[proId]; const res = { moved: 0, reactivated: 0, plans: 0, unplaced: 0 };
  if (!pro) return res;
  const med = isMed(pro); const cap = S.cfg.cap;
  const byDate = await fetchEntries(proId, fmt(addDays(nowBA(), -45)), fmt(addDays(nowBA(), 240)));
  const plans = {};
  Object.entries(byDate).forEach(([date, list]) => list.forEach(p => {
    if (!p.pid || !p.tid || p.rec || p.sob) return;
    const st = p.status || 'prog'; if (!['prog', 'cancel', 'asist', 'falto'].includes(st)) return;
    const parts = p._k.split('_'); const key = p.pid + '|' + p.tid;
    (plans[key] = plans[key] || { pid: p.pid, tid: p.tid, list: [] }).list.push({ date, id: p.id, st, h: +parts[1], m: parts[2] != null ? +parts[2] : null, k: p._k });
  }));
  const docs = {}; const dirty = new Set();
  const getDoc = async wk => { const id = wk + '_' + proId; if (!docs[id]) { docs[id] = (await Store.getAgenda(id)) || { week: wk, proId, slots: {} }; docs[id].slots = docs[id].slots || {}; } return docs[id]; };
  const order = Object.values(plans).map(pl => {
    pl.list.sort((a, b) => a.date.localeCompare(b.date) || a.k.localeCompare(b.k, undefined, { numeric: true }));
    pl.fc = pl.list.find(x => x.st === 'cancel'); return pl;
  }).filter(pl => pl.fc && (!only || (pl.pid === only.pid && pl.tid === only.tid))).sort((a, b) => a.fc.date.localeCompare(b.fc.date));
  for (const pl of order) {
    const pt = await Store.getPatient(pl.pid); const plan = pt && pt.plans && pt.plans[pl.tid];
    let pat = plan && plan.pat ? Object.assign({}, plan.pat) : null;           // esquema original de días y hora
    if (!pat) { pat = {}; pl.list.slice(0, 6).forEach(x => { const d = parse(x.date).getDay(); if (!pat[d]) pat[d] = { h: x.h, m: x.m }; }); }
    const seq = pl.list.filter(x => x.date >= pl.fc.date && (x.st === 'prog' || x.st === 'cancel'));
    const ents = [];
    for (const x of seq) {                                                       // sacarlas de su lugar actual
      const wk = mondayKey(x.date); const doc = await getDoc(wk); const arr = doc.slots[x.k] || [];
      const i = arr.findIndex(p => p.id === x.id); if (i < 0) continue;
      const ent = arr.splice(i, 1)[0]; if (arr.length) doc.slots[x.k] = arr; else delete doc.slots[x.k];
      dirty.add(wk + '_' + proId); ents.push({ ent, x });
    }
    let cursor = 0, lastDate = ''; const start = parse(pl.fc.date);
    for (const it of ents) {                                                     // cada una al próximo lugar del esquema
      let placed = false;
      while (cursor <= 300 && !placed) {
        const dt = addDays(start, cursor); cursor++;
        const d = dt.getDay(); const slot = pat[d]; if (!slot) continue;
        const date = fmt(dt); if (closedAt(date, slot.h)) continue;
        const wk = mondayKey(date); const doc = await getDoc(wk);
        if (blockAt(doc, date, slot.h) || !works(pro, d, slot.h)) continue;
        const key = slotKey(date, slot.h, med ? slot.m : null); const arr = doc.slots[key] || [];
        const occ = arr.filter(occupies);
        if (!(med ? occ.filter(p => !p.sob).length < 1 : occ.length < capAt(pro, slot.h))) continue;
        if (it.ent.status === 'cancel') { it.ent.status = 'prog'; delete it.ent.cancelReason; delete it.ent.cancelGid; res.reactivated++; }
        arr.push(it.ent); doc.slots[key] = arr; dirty.add(wk + '_' + proId); placed = true;
        if (date !== it.x.date || key !== it.x.k) res.moved++;
        if (date > lastDate) lastDate = date;
      }
      if (!placed) { const wk = mondayKey(it.x.date); const doc = await getDoc(wk); (doc.slots[it.x.k] = doc.slots[it.x.k] || []).push(it.ent); dirty.add(wk + '_' + proId); res.unplaced++; }
    }
    res.plans++;
    if (plan && lastDate && (lastDate > (plan.lastDate || '') || !plan.pat)) { if (lastDate > (plan.lastDate || '')) plan.lastDate = lastDate; if (!plan.pat) plan.pat = pat; await Store.setPatient(pl.pid, pt); }
  }
  for (const id of dirty) await Store.setAgenda(id, docs[id]);
  return res;
}
async function runAutoReschedule(proIds, only) {
  const tot = { moved: 0, plans: 0, unplaced: 0 };
  try {
    for (const id of proIds) { const r = await autoReschedule(id, only); tot.moved += r.moved; tot.plans += r.plans; tot.unplaced += r.unplaced; }
    toast(tot.plans ? `${tot.moved} ${tot.moved === 1 ? 'sesión reprogramada' : 'sesiones reprogramadas'} en ${tot.plans} ${tot.plans === 1 ? 'tratamiento' : 'tratamientos'}` + (tot.unplaced ? `. ${tot.unplaced} no tuvieron lugar y quedan canceladas` : '') : 'No hay sesiones canceladas de tratamientos para reprogramar');
  } catch (e) { console.error(e); toast('No se pudo reprogramar. Probá de nuevo.'); }
}
const AUTO_MSG = 'Cada tratamiento corre sus turnos al próximo día de su esquema original (por ejemplo lunes, miércoles y viernes), sin usar otros días ni gastar recuperos. Las sesiones siguientes se desplazan un lugar y el tratamiento termina un turno más tarde.';
async function offerAutoReschedule(proIds, n) {
  if (!n) return;
  if (await confirmBox(`Se ${n === 1 ? 'canceló 1 sesión' : 'cancelaron ' + n + ' sesiones'}. ¿Querés reprogramarlas automáticamente? ${AUTO_MSG}`, 'Reprogramar', 'Lo hago a mano', 'Reprogramar turnos', true)) await runAutoReschedule(proIds);
}

/* ================= inicio, noticias y recordatorios ================= */
const isCoord = () => hasRole(S.users[S.me], 'coordinador');
const canPost = () => isSec() || isCoord();
const todayStr = () => fmt(nowBA());
const newsActive = (n, day) => (n.from || '0000-00-00') <= day && day <= (n.to || '9999-99-99');
const newsForMe = n => canPost() || n.aud === 'all' || (Array.isArray(n.aud) && n.aud.includes(S.me));
const canEditNews = n => isSec() || (isCoord() && n.by === S.me);
const firstName = u => ((u && u.name) || '').replace(/^(Lic\.?|Dr\.?|Dra\.?)\s+/i, '').split(' ')[0];

function viewHome() {
  const me = S.users[S.me]; const now = nowBA(); const hr = now.getHours();
  const sal = hr < 12 ? 'Buenos días' : hr < 20 ? 'Buenas tardes' : 'Buenas noches';
  const hol = holidayOf(todayStr());
  const rem = isPro(me) || isSec();
  $('#view').innerHTML = `<section class="home">
    <div class="hello"><div><h2>${sal}, ${esc(firstName(me))}</h2><p>${esc(DAYS[now.getDay()])} ${now.getDate()} de ${esc(MONTHS[now.getMonth()])}</p></div>${avatarHTML(me, 52)}</div>
    ${hol ? `<div class="rbar cxb"><span><b>${esc(HOL_TYPES[hol.type] || 'Feriado')}</b>: ${esc(hol.name)}. ${isClosed(todayStr()) ? 'El centro está cerrado hoy.' : isPartial(hol) ? 'Hoy el centro cierra ' + esc(partialTxt(hol)) + '.' : 'El centro atiende igual.'}</span></div>` : ''}
    <section class="panel" id="newsbox" style="margin-bottom:14px"></section>
    ${rem ? '<div id="remsbox"></div>' : ''}</section>`;
  renderNews();
  if (rem) loadReminders();
  if (canPost() && !S.pruned) { S.pruned = true; pruneNews(); }
}
async function pruneNews() {
  const lim = fmt(addDays(nowBA(), -45));
  for (const [id, n] of Object.entries(S.news)) { if ((n.to || '') && n.to < lim) { try { await Store.delNews(id); } catch (e) {} } }
}
function audText(n) {
  if (n.aud === 'all') return 'Para todo el equipo';
  const names = (n.aud || []).map(id => (S.users[id] || {}).name).filter(Boolean);
  return 'Para: ' + (names.join(', ') || 'algunos profesionales');
}
function newsCard(n, day) {
  const active = newsActive(n, day);
  const when = n.created ? `${labelDate(fmt(atBA(n.created)))} ${tm(atBA(n.created).getHours(), atBA(n.created).getMinutes())}` : '';
  const can = canEditNews(n);
  return `<article class="news${n.pin ? ' pin' : ''}${active ? '' : ' past'}"><div class="nh"><b>${esc(n.title)}</b>${n.pin ? '<span class="badge med">Fijada</span>' : ''}${canPost() ? `<span class="badge">${esc(audText(n))}</span>` : ''}</div>
    ${n.text ? `<p>${esc(n.text)}</p>` : ''}
    <small>${esc(n.byName || '')}${when ? ' · ' + esc(when) : ''}${!active || n.from !== n.to ? ` · visible del ${esc(labelDate(n.from))} al ${esc(labelDate(n.to))}` : ''}</small>
    ${can ? `<div class="nact"><button class="btn ghost small" data-nedit="${esc(n.id)}">Editar</button><button class="btn ghost small" data-ndel="${esc(n.id)}">Quitar</button></div>` : ''}</article>`;
}
function renderNews() {
  const box = $('#newsbox'); if (!box) return;
  const day = todayStr();
  const all = Object.entries(S.news).map(([id, n]) => Object.assign({ id }, n)).filter(newsForMe);
  const active = all.filter(n => newsActive(n, day)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.created || 0) - (a.created || 0));
  const other = canPost() ? all.filter(n => !newsActive(n, day)).sort((a, b) => (b.created || 0) - (a.created || 0)).slice(0, 30) : [];
  box.innerHTML = `<div class="head-row"><h2 style="font-size:19px">Noticias del día</h2>${canPost() ? '<button class="btn small" id="newnews">Nueva noticia</button>' : ''}</div>
    ${active.length ? active.map(n => newsCard(n, day)).join('') : '<p class="hint" style="margin:0">No hay noticias para hoy.</p>'}
    ${other.length ? `<details class="olds"><summary>Programadas y anteriores (${other.length})</summary>${other.map(n => newsCard(n, day)).join('')}</details>` : ''}`;
  const nb = $('#newnews'); if (nb) nb.onclick = () => newsModal(null);
  box.onclick = async e => {
    const ed = e.target.closest('[data-nedit]'), dl = e.target.closest('[data-ndel]');
    if (ed) return newsModal(ed.dataset.nedit);
    if (dl) {
      const n = S.news[dl.dataset.ndel]; if (!n || !canEditNews(n)) return;
      if (!(await confirmBox(`Se quita la noticia "${n.title}".`, 'Quitar'))) return;
      try { await Store.delNews(dl.dataset.ndel); toast('Noticia quitada'); } catch (er) { toast('No se pudo quitar.'); }
    }
  };
}
function newsModal(id) {
  const n = id ? S.news[id] : null; if (id && (!n || !canEditNews(n))) return;
  const pros = Object.entries(S.users).filter(([, u]) => isPro(u)).sort(byName);
  const aud = n ? n.aud : 'all'; const sel = Array.isArray(aud) ? aud : [];
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>${n ? 'Editar noticia' : 'Nueva noticia'}</h2><p class="sub">La ven los profesionales elegidos en las fechas indicadas.</p>
    <form id="nf" autocomplete="off">
      <label class="fld"><span>Título</span><input type="text" name="title" required maxlength="80" value="${esc(n ? n.title : '')}"></label>
      <label class="fld"><span>Mensaje <small>(opcional)</small></span><textarea name="text" rows="4" maxlength="800">${esc(n ? n.text : '')}</textarea></label>
      <div class="fld"><span>Para</span>
        <label class="chk-line"><input type="radio" name="aud" value="all" ${aud === 'all' ? 'checked' : ''}><span>Todo el equipo</span></label>
        <label class="chk-line"><input type="radio" name="aud" value="some" ${aud !== 'all' ? 'checked' : ''}><span>Solo algunos profesionales</span></label>
        <div class="chips" id="audp" ${aud === 'all' ? 'hidden' : ''}>${pros.map(([pid, u]) => `<label class="chip"><input type="checkbox" name="ap" value="${esc(pid)}" ${sel.includes(pid) ? 'checked' : ''}><span>${esc(u.name)}</span></label>`).join('')}</div></div>
      <div class="row2"><label class="fld"><span>Visible desde</span><input type="date" name="from" value="${esc(n ? n.from : todayStr())}" required></label>
        <label class="fld"><span>Hasta</span><input type="date" name="to" value="${esc(n ? n.to : todayStr())}" required></label></div>
      <label class="chk-line"><input type="checkbox" name="pin" ${n && n.pin ? 'checked' : ''}><span>Fijar arriba</span></label>
      <p class="err" id="ferr"></p>
      <div class="actions"><button class="btn" type="submit">${n ? 'Guardar' : 'Publicar'}</button><button class="btn ghost" type="button" data-close>Cancelar</button></div>
    </form>`);
  $('#modal').onclick = e => { if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) closeModal(); };
  const f = $('#nf');
  f.addEventListener('change', e => { if (e.target.name === 'aud') $('#audp').hidden = f.aud.value !== 'some'; });
  f.onsubmit = async e => {
    e.preventDefault(); const err = $('#ferr'); err.textContent = '';
    if (!canPost()) { err.textContent = 'No tenés permiso para publicar noticias.'; return; }
    const title = f.title.value.trim(); if (!title) return;
    const from = f.from.value, to = f.to.value; if (!from || !to || to < from) { err.textContent = 'Revisá las fechas: "hasta" no puede ser anterior a "desde".'; return; }
    let audOut = 'all';
    if (f.aud.value === 'some') { audOut = [...f.querySelectorAll('input[name=ap]:checked')].map(x => x.value); if (!audOut.length) { err.textContent = 'Elegí al menos un profesional o dejá "Todo el equipo".'; return; } }
    const me = S.users[S.me] || {};
    const data = { title, text: f.text.value.trim(), aud: audOut, from, to, pin: f.pin.checked, by: n ? n.by : S.me, byName: n ? n.byName : me.name || '', role: n ? n.role : me.role || '', created: n ? n.created : Date.now(), updated: Date.now() };
    try { await Store.setNews(id || 'n' + uid(), data); closeModal(); toast(n ? 'Noticia actualizada' : 'Noticia publicada'); }
    catch (er) { err.textContent = 'No se pudo guardar. Revisá tu permiso de edición sobre esta página.'; }
  };
}

let RM = null;
function remChips() {
  if (!isSec()) return '';
  const pros = Object.entries(S.users).filter(([, u]) => isPro(u)).sort(byName);
  return `<div class="chips" id="hpros" style="margin-bottom:12px">${pros.map(([id, u]) => `<button type="button" class="pchoice" data-hpro="${esc(id)}" aria-pressed="${id === S.hpro}">${avatarHTML(u, 24)}${esc(u.name)}</button>`).join('')}</div>`;
}
function bindRemChips() { const h = $('#hpros'); if (h) h.onclick = e => { const b = e.target.closest('[data-hpro]'); if (b) { S.hpro = b.dataset.hpro; loadReminders(); } }; }
async function loadReminders() {
  const box = $('#remsbox'); if (!box) return;
  const sec = isSec(); const pros = Object.entries(S.users).filter(([, u]) => isPro(u)).sort(byName);
  if (sec) { if (!S.hpro || !pros.some(p => p[0] === S.hpro)) S.hpro = pros[0] ? pros[0][0] : null; } else S.hpro = S.me;
  if (!S.hpro) { box.innerHTML = ''; return; }
  const title = sec ? 'Recordatorios de ' + esc((S.users[S.hpro] || {}).name || '') : 'Tus recordatorios';
  box.innerHTML = `<section class="panel"><h2 style="font-size:19px;margin-bottom:8px">${title}</h2>${remChips()}<p class="hint" style="margin:0">Cargando…</p></section>`;
  bindRemChips();
  const tok = S.rtoken = (S.rtoken || 0) + 1;
  let by; try { by = await fetchEntries(S.hpro, todayStr(), fmt(addDays(nowBA(), 120))); } catch (e) { return; }
  if (tok !== S.rtoken || !$('#remsbox')) return;
  RM = { pro: S.hpro, by }; renderReminders();
}
function renderReminders() {
  const box = $('#remsbox'); if (!box || !RM || RM.pro !== S.hpro) return;
  const sec = isSec(); const today = todayStr(); const by = RM.by;
  const items = []; Object.entries(by).forEach(([date, list]) => list.forEach(p => items.push({ date, p, h: +p._k.split('_')[1], m: p._k.split('_')[2] != null ? +p._k.split('_')[2] : 0 })));
  const act = x => (x.p.status || 'prog') === 'prog' || x.p.status === 'asist';
  const hoy = items.filter(x => x.date === today && act(x));
  const lim = fmt(addDays(nowBA(), 3));
  const ingresos = items.filter(x => x.p.n === 1 && !(planOf(x.p) || {}).cont && !x.p.rec && (x.p.status || 'prog') === 'prog' && x.date <= lim).sort((a, b) => a.date.localeCompare(b.date) || a.h - b.h || a.m - b.m);
  const groups = {};
  items.forEach(x => { const p = x.p; if (!p.pid || !p.tid || (p.status || 'prog') !== 'prog') return; (groups[p.pid + '|' + p.tid] = groups[p.pid + '|' + p.tid] || { pid: p.pid, tid: p.tid, list: [] }).list.push(x); });
  const N = S.cfg.endReminder;
  const fins = Object.values(groups).map(g => {
    const pt = S.patients[g.pid]; const pl = pt && pt.plans && pt.plans[g.tid]; if (!pl || pl.status === 'finalizado') return null;
    g.list.sort((a, b) => a.date.localeCompare(b.date));
    return { name: pt.name, pl, rem: g.list.length, last: g.list[g.list.length - 1].date, unsched: Math.max(0, (pl.total || 0) - (pl.placed || 0)) };
  }).filter(x => x && x.rem <= N).sort((a, b) => a.last.localeCompare(b.last));
  const when = x => (x.date === today ? 'Hoy' : x.date === fmt(addDays(nowBA(), 1)) ? 'Mañana' : labelDate(x.date)) + ' ' + tm(x.h, x.m);
  const dxOf = p => { const pt = S.patients[p.pid]; const pl = pt && pt.plans && pt.plans[p.tid]; return (pl && pl.dx) || 'Sin diagnóstico cargado'; };
  const closed = isClosed(today);
  const title = sec ? 'Recordatorios de ' + esc((S.users[S.hpro] || {}).name || '') : 'Tus recordatorios';
  box.innerHTML = `<section class="panel" style="margin-bottom:14px"><div class="head-row"><h2 style="font-size:19px">${title}</h2><button class="btn ghost small" data-gotoag>Ver agenda</button></div>${remChips()}
      <div class="rem0"><b>${closed ? 'Hoy el centro está cerrado' : hoy.length ? `${hoy.length} ${hoy.length === 1 ? 'sesión' : 'sesiones'} hoy` : 'Sin sesiones hoy'}</b>${!closed && hoy.length ? `<small>${esc(tm(Math.min(...hoy.map(x => x.h)), 0))} a ${esc(tm(Math.max(...hoy.map(x => x.h)) + 1, 0))}</small>` : ''}</div></section>
    <section class="panel" style="margin-bottom:14px"><h2 style="font-size:17px;margin-bottom:6px">Ingresos</h2><p class="hint">Pacientes que empiezan hoy o en los próximos 3 días.</p>
      ${ingresos.length ? ingresos.map(x => `<div class="rem"><div><b>${esc(pname(x.p))}</b><small>${esc(when(x))}</small></div><p>${esc(dxOf(x.p))}${(S.patients[x.p.pid] || {}).insurance ? ' · ' + esc(S.patients[x.p.pid].insurance) : ''}</p></div>`).join('') : '<p class="hint" style="margin:0">No hay ingresos próximos.</p>'}</section>
    <section class="panel"><h2 style="font-size:17px;margin-bottom:6px">Finalización de tratamientos</h2><p class="hint">Tratamientos a los que les quedan ${N} sesiones programadas o menos.</p>
      ${fins.length ? fins.map(x => `<div class="rem"><div><b>${esc(x.name)}</b><small>${x.unsched ? 'Faltan agendar ' + x.unsched : 'Termina el ' + esc(labelDate(x.last))}</small></div><p>${esc(x.pl.dx || 'Sin diagnóstico cargado')}${planTypeText(x.pl) ? ' · ' + esc(planTypeText(x.pl)) : ''}. Le ${x.rem === 1 ? 'queda 1 sesión programada' : 'quedan ' + x.rem + ' sesiones programadas'} (${x.pl.placed || 0} de ${x.pl.total} agendadas${x.unsched ? '' : ', última el ' + esc(labelDate(x.last))}).</p></div>`).join('') : '<p class="hint" style="margin:0">No hay tratamientos por terminar.</p>'}</section>`;
  bindRemChips();
  const g = box.querySelector('[data-gotoag]'); if (g) g.onclick = () => { if (isSec()) S.proId = S.hpro; goTab('agenda'); };
}

/* ================= modo selección: borrar sesiones no realizadas ================= */
const delOk = st => st === 'prog' || st === 'cancel';
function toggleSelect() {
  if (S.sel) S.sel = null; else { S.recover = null; S.moving = null; S.sel = { proId: S.proId, items: {}, allPending: false }; renderRecoverBar(); }
  const b = $('#selmode'); if (b) b.textContent = S.sel ? 'Salir de selección' : 'Cancelar tratamiento';
  renderSelBar(); renderGrid();
}
function selCount() { return S.sel ? Object.keys(S.sel.items).length : 0; }
function renderSelBar() {
  const bar = $('#selbar'); if (!bar) return;
  if (!S.sel) { bar.innerHTML = ''; return; }
  const n = selCount();
  bar.innerHTML = `<div class="rbar selbar"><span><b>Cancelar tratamiento</b>: ${n} ${n === 1 ? 'sesión seleccionada' : 'sesiones seleccionadas'}. Tocá una sesión pendiente del paciente que no continúa y usá “Todas las pendientes del paciente”. Las realizadas y las faltas no se pueden seleccionar.</span>
    <div class="selact"><button class="btn ghost small" data-selpat ${n ? '' : 'disabled'}>Todas las pendientes del paciente</button><button class="btn danger small" data-seldel ${n ? '' : 'disabled'}>Borrar${n ? ' (' + n + ')' : ''}</button><button class="btn ghost small" data-selexit>Salir</button></div></div>`;
  bar.onclick = e => {
    if (e.target.closest('[data-selexit]')) toggleSelect();
    else if (e.target.closest('[data-selpat]')) selectPatientPending();
    else if (e.target.closest('[data-seldel]')) confirmDeleteSessions();
  };
}
function toggleSel(ln) {
  if (!S.sel) return;
  const date = ln.dataset.date, h = +ln.dataset.h, m = ln.dataset.m != null ? +ln.dataset.m : null, eid = ln.dataset.eid;
  const key = slotKey(date, h, m);
  const arr = ((S.agenda[mondayKey(date) + '_' + S.sel.proId] || {}).slots || {})[key] || [];
  const e = arr.find(p => p.id === eid); if (!e) return;
  if (!delOk(e.status || 'prog')) return toast('Solo se pueden borrar sesiones pendientes o canceladas. Las realizadas y las faltas quedan en el sistema para el control.');
  if (S.sel.items[eid]) delete S.sel.items[eid];
  else S.sel.items[eid] = { eid, date, key, pid: e.pid || '', tid: e.tid || '', name: pname(e), rec: !!e.rec };
  renderSelBar(); renderGrid();
}
async function selectPatientPending() {
  if (!S.sel || !selCount()) return toast('Primero tocá una sesión del paciente.');
  const keys = new Set(Object.values(S.sel.items).filter(x => x.pid && x.tid).map(x => x.pid + '|' + x.tid));
  if (!keys.size) return toast('Esa sesión no tiene un tratamiento asociado: seleccioná las demás una por una.');
  try {
    const by = await fetchEntries(S.sel.proId, todayStr(), fmt(addDays(nowBA(), 366))); let add = 0;
    Object.entries(by).forEach(([date, list]) => list.forEach(p => {
      if (!p.pid || !p.tid || !keys.has(p.pid + '|' + p.tid) || !delOk(p.status || 'prog') || S.sel.items[p.id]) return;
      S.sel.items[p.id] = { eid: p.id, date, key: p._k, pid: p.pid, tid: p.tid, name: pname(p), rec: !!p.rec }; add++;
    }));
    S.sel.allPending = true; renderSelBar(); renderGrid();
    toast(add ? `Se seleccionaron ${add} sesiones pendientes más, de hoy en adelante` : 'No hay más sesiones pendientes de ese paciente');
  } catch (e) { toast('No se pudieron buscar las sesiones.'); }
}
function confirmDeleteSessions() {
  if (!S.sel || !selCount() || !canEditAgenda(S.sel.proId)) return;
  const items = Object.values(S.sel.items); const n = items.length; const pats = new Set(items.map(x => x.pid || x.name)).size;
  $('#dialog').innerHTML = `<div class="scrim" style="z-index:80"><div class="sheet" role="alertdialog" aria-modal="true"><h2>Cancelar tratamiento</h2>
    <p class="sub">Se ${n === 1 ? 'borra 1 sesión pendiente o cancelada' : 'borran ' + n + ' sesiones pendientes o canceladas'} de ${pats} ${pats === 1 ? 'paciente' : 'pacientes'} y se libera su lugar. Las sesiones realizadas y las faltas quedan en el sistema para el control.</p>
    <label class="chk-line"><input type="checkbox" id="delfin" checked><span>Dar por finalizado el tratamiento (abandono) de ${pats === 1 ? 'este paciente' : 'estos pacientes'}</span></label>
    <div class="actions"><button class="btn danger" data-y>Borrar</button><button class="btn ghost" data-n>Volver</button></div></div></div>`;
  $('#dialog').onclick = async e => {
    if (e.target.closest('[data-n]') || e.target.matches('.scrim')) { $('#dialog').innerHTML = ''; return; }
    if (!e.target.closest('[data-y]')) return;
    const fin = $('#delfin').checked; $('#dialog').innerHTML = '';
    try { const r = await deleteSessions(S.sel.proId, items, fin); S.sel = null; renderSelBar(); const b = $('#selmode'); if (b) b.textContent = 'Cancelar tratamiento'; toast(`${r} ${r === 1 ? 'sesión borrada' : 'sesiones borradas'}${fin ? ' y tratamiento finalizado' : ''}`); renderGrid(); }
    catch (er) { console.error(er); toast('No se pudieron borrar todas las sesiones.'); }
  };
}
async function deleteSessions(proId, items, finalize) {
  if (!canEditAgenda(proId)) throw new Error('permiso');
  const byWeek = {}; items.forEach(it => { const wk = mondayKey(it.date); (byWeek[wk] = byWeek[wk] || []).push(it); });
  const dP = {}, dR = {}; const touched = new Set(); let n = 0;
  for (const [wk, list] of Object.entries(byWeek)) {
    const id = wk + '_' + proId; const doc = await Store.getAgenda(id); if (!doc || !doc.slots) continue; let ch = false;
    for (const it of list) {
      const arr = doc.slots[it.key]; if (!arr) continue; const i = arr.findIndex(p => p.id === it.eid); if (i < 0) continue;
      const ent = arr[i]; if (!delOk(ent.status || 'prog')) continue;          // nunca borra realizadas ni faltas
      arr.splice(i, 1); if (!arr.length) delete doc.slots[it.key]; ch = true; n++;
      if (ent.pid && ent.tid) { const k = ent.pid + '|' + ent.tid; touched.add(k); if (ent.rec) dR[k] = (dR[k] || 0) + 1; else dP[k] = (dP[k] || 0) + 1; }
    }
    if (ch) await Store.setAgenda(id, doc);
  }
  for (const k of touched) { const [pid, tid] = k.split('|'); await adjustPlan(pid, tid, -(dP[k] || 0), -(dR[k] || 0), finalize); }
  return n;
}

/* ================= perfiles y horarios ================= */
function schedSummary(u) {
  if (!isPro(u)) return isAdminU(u) ? 'Accede a las agendas de todos los profesionales' : 'Publica noticias para el equipo';
  const parts = ORDER.filter(d => S.cfg.days.includes(d) && u.schedule && u.schedule[d] && u.schedule[d].on)
    .map(d => { const x = u.schedule[d]; const tt = ts => (ts && ts.length ? ` (${typesText(ts)})` : '');
      return `${DAYS_S[d]} ${x.from}–${x.to} h${tt(x.types)}${x.from2 != null ? ' y ' + x.from2 + '–' + x.to2 + ' h' + tt(x.types2) : ''}`; });
  return parts.length ? parts.join(', ') : 'Sin horarios cargados';
}

// Tipos de sesión que admite una franja (n = 1 o 2). Ninguno marcado = admite todos.
function ftypesHTML(n, sel, two) {
  sel = sel || [];
  return `<div class="ftypes" data-fr="${n}" ${n === 2 && !two ? 'hidden' : ''}><span class="a">${n === 2 ? 'La 2ª admite' : two ? 'La 1ª admite' : 'Admite'}</span>
    ${Object.entries(SESSION_TYPES).map(([k, v]) => `<label class="chip"><input type="checkbox" class="ft" value="${k}" ${sel.includes(k) ? 'checked' : ''}><span>${esc(v)}</span></label>`).join('')}
    <small class="ftall"${sel.length ? ' hidden' : ''}>(todos)</small></div>`;
}
function schedHTML(sched) {
  const days = ORDER.filter(d => S.cfg.days.includes(d));
  return `<div class="lbl" style="margin-bottom:2px">Horario de trabajo</div>
    <p class="hint">Tildá los días que atiende y elegí desde y hasta qué hora. Si corta al mediodía, agregá una 2ª franja (por ejemplo 8 a 12 y 17 a 20). Solo en esas franjas se pueden cargar pacientes.
      En cada franja podés marcar qué tipos de sesión admite (por ejemplo, a la mañana solo Entrenamiento): la secretaría solo la ve disponible para esos tipos. Sin marcar ninguno, admite todos.</p>
    ${days.map(d => { const s = sched[d] || {}; const on = !!s.on; const two = s.from2 != null && s.to2 != null;
      const from = s.from != null ? s.from : S.cfg.open, to = s.to != null ? s.to : S.cfg.close;
      const from2 = two ? s.from2 : Math.min(Math.max(17, to), S.cfg.close - 1), to2 = two ? s.to2 : Math.min(Math.max(20, from2 + 1), S.cfg.close);
      return `<div class="srow ${on ? '' : 'off'}" data-d="${d}">
        <label class="chk"><input type="checkbox" name="on${d}" ${on ? 'checked' : ''}><span>${DAYS[d]}</span></label>
        <select name="from${d}" aria-label="Desde ${DAYS[d]}" ${on ? '' : 'disabled'}>${hourOpts(S.cfg.open, S.cfg.close - 1, from)}</select>
        <span class="a">a</span>
        <select name="to${d}" aria-label="Hasta ${DAYS[d]}" ${on ? '' : 'disabled'}>${hourOpts(S.cfg.open + 1, S.cfg.close, to)}</select>
        <button type="button" class="btn ghost small s2t" data-split>${two ? 'Quitar 2ª franja' : '+ 2ª franja'}</button>
        ${ftypesHTML(1, s.types, two)}
        <div class="s2" ${two ? '' : 'hidden'}><span class="a">y de</span>
          <select name="fromB${d}" aria-label="Desde, 2ª franja, ${DAYS[d]}" ${on ? '' : 'disabled'}>${hourOpts(S.cfg.open, S.cfg.close - 1, from2)}</select>
          <span class="a">a</span>
          <select name="toB${d}" aria-label="Hasta, 2ª franja, ${DAYS[d]}" ${on ? '' : 'disabled'}>${hourOpts(S.cfg.open + 1, S.cfg.close, to2)}</select></div>
        ${ftypesHTML(2, s.types2, two)}</div>`; }).join('')}
    <div class="actions" style="margin-bottom:14px"><button type="button" class="btn ghost small" data-copyfirst>Copiar el primer día tildado a todos</button></div>`;
}

function readSchedule(form) {
  const s = {};
  S.cfg.days.forEach(d => {
    const el = n => form.elements[n + d];
    const on = el('on').checked, from = +el('from').value, to = +el('to').value;
    if (on && to <= from) throw new Error(`${DAYS[d]}: la hora de fin debe ser posterior a la de inicio.`);
    const row = el('on').closest('.srow');
    const typesOf = n => { const b = row && row.querySelector(`.ftypes[data-fr="${n}"]`); return b ? [...b.querySelectorAll('.ft:checked')].map(x => x.value) : []; };
    s[d] = { on, from, to, types: typesOf(1) };
    const box = el('fromB') && el('fromB').closest('.s2');
    if (box && !box.hidden) {
      const from2 = +el('fromB').value, to2 = +el('toB').value;
      if (on && from2 < to) throw new Error(`${DAYS[d]}: la 2ª franja tiene que empezar después de que termine la 1ª (${to} h).`);
      if (on && to2 <= from2) throw new Error(`${DAYS[d]}: en la 2ª franja, la hora de fin debe ser posterior a la de inicio.`);
      Object.assign(s[d], { from2, to2, types2: typesOf(2) });
    }
  });
  return s;
}

function userFormHTML(u, isNew, canRole) {
  const profs = profilesOf(u).length ? profilesOf(u) : ['kinesiologo'];
  return `<form id="uf" autocomplete="off">
    <label class="fld"><span>Nombre y apellido</span><input type="text" name="name" required maxlength="80" value="${esc(u.name || '')}"></label>
    <div class="fld"><span>Foto de perfil</span><div class="phrow"><span id="phprev">${avatarHTML(u, 64)}</span><div><button type="button" class="btn ghost small" data-pickphoto>Elegir foto</button><button type="button" class="btn ghost small" data-rmphoto>Quitar</button></div></div></div>
    <label class="fld"><span>Título y matrícula <small>(opcional)</small></span><input type="text" name="title" maxlength="100" placeholder="Lic. en Kinesiología, M.P. 1234" value="${esc(u.title || '')}"></label>
    ${canRole ? `<div class="fld"><span>Perfiles <small>(uno o más)</small></span><div class="rchips">${PROFILE_OPTS.map(([v, l, d]) => `<label class="chip" title="${esc(d)}"><input type="checkbox" name="pf" value="${v}" ${profs.includes(v) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></div>` : `<p class="hint">Perfil: <b>${esc(roleText(u))}</b></p>`}
    <div class="fld" id="rolesBox" ${isPro({ profiles: profs }) ? '' : 'hidden'}><span>Especialidades <small>(definen qué tipo de sesión puede agendar)</small></span>
      <div class="rchips">${[...new Set([...(S.cfg.roles || []), ...(u.roles || [])])].map(r => `<label class="chip"><input type="checkbox" name="r" value="${esc(r)}" ${(u.roles || []).includes(r) ? 'checked' : ''}><span>${esc(r)}</span></label>`).join('')}</div></div>
    <label class="fld"><span>DNI <small>(con este dato ingresa a la agenda)</small></span><input type="text" name="dni" inputmode="numeric" maxlength="15" required value="${esc(u.dni || '')}"></label>
    <div id="schedBox" ${isPro({ profiles: profs }) ? '' : 'hidden'}>${schedHTML(u.schedule || {})}</div>
    <p class="err" id="ferr"></p>
    <div class="actions" id="uactions"></div>
  </form>`;
}

function bindUserForm(id, isNew, opts) {
  const f = document.querySelector('#modal #uf') || $('#uf'); const u = S.users[id] || {};
  const formProfiles = () => { const boxes = [...f.querySelectorAll('input[name=pf]')]; return boxes.length ? boxes.filter(x => x.checked).map(x => x.value) : profilesOf(u); };
  const acts = f.querySelector('#uactions');
  let photoState = (u && u.photo) || '';
  acts.innerHTML = `<button class="btn" type="submit">Guardar</button>${opts.onCancel ? '<button class="btn ghost" type="button" data-cancel>Cancelar</button>' : ''}${opts.canDelete ? '<button class="btn danger" type="button" data-remove>Eliminar perfil</button>' : ''}`;
  const dayBox = r => r.querySelector(`input[name="on${r.dataset.d}"]`);
  const syncRow = row => { const on = dayBox(row).checked; row.classList.toggle('off', !on); row.querySelectorAll('select, .ft').forEach(s => s.disabled = !on); };
  const syncTypes = b => { b.querySelector('.ftall').hidden = !!b.querySelector('.ft:checked'); };
  const syncSplit = (row, two) => {
    row.querySelector('.s2').hidden = !two; row.querySelector('[data-split]').textContent = two ? 'Quitar 2ª franja' : '+ 2ª franja';
    row.querySelector('.ftypes[data-fr="2"]').hidden = !two; row.querySelector('.ftypes[data-fr="1"] .a').textContent = two ? 'La 1ª admite' : 'Admite';
  };
  f.querySelectorAll('.srow').forEach(syncRow);
  f.addEventListener('change', e => {
    if (e.target.classList.contains('ft')) { syncTypes(e.target.closest('.ftypes')); return; }
    if (e.target.name === 'pf') { const pf = formProfiles(); f.querySelector('#schedBox').hidden = !isPro({ profiles: pf }); f.querySelector('#rolesBox').hidden = !isPro({ profiles: pf }); }
    const row = e.target.closest('.srow'); if (row && e.target.type === 'checkbox') syncRow(row);
  });
  f.addEventListener('click', async e => {
    if (e.target.closest('[data-copyfirst]')) {
      const rows = [...f.querySelectorAll('.srow')]; const src = rows.find(r => dayBox(r).checked);
      if (!src) return toast('Tildá primero un día.');
      // Copia las franjas del primer día tildado a los demás días de esta misma persona.
      const sel = (r, n) => r.querySelector(`select[name="${n}${r.dataset.d}"]`);
      const vals = ['from', 'to', 'fromB', 'toB'].map(n => sel(src, n).value), two = !src.querySelector('.s2').hidden;
      const tsel = n => [...src.querySelectorAll(`.ftypes[data-fr="${n}"] .ft:checked`)].map(x => x.value);
      const t1 = tsel(1), t2 = tsel(2);
      rows.forEach(r => {
        dayBox(r).checked = true;
        ['from', 'to', 'fromB', 'toB'].forEach((n, i) => { sel(r, n).value = vals[i]; });
        [[1, t1], [2, t2]].forEach(([n, ts]) => { const b = r.querySelector(`.ftypes[data-fr="${n}"]`); b.querySelectorAll('.ft').forEach(x => { x.checked = ts.includes(x.value); }); syncTypes(b); });
        syncSplit(r, two); syncRow(r);
      });
    }
    const sp = e.target.closest('[data-split]');
    if (sp) { const row = sp.closest('.srow'); syncSplit(row, row.querySelector('.s2').hidden); }
    if (e.target.closest('[data-pickphoto]')) choosePhoto(ph => { photoState = ph; f.querySelector('#phprev').innerHTML = avatarHTML({ photo: ph }, 64); });
    if (e.target.closest('[data-rmphoto]')) { photoState = ''; f.querySelector('#phprev').innerHTML = avatarHTML({}, 64); }
    if (e.target.closest('[data-cancel]')) opts.onCancel();
    if (e.target.closest('[data-remove]')) {
      if (!(await confirmBox(`Se elimina el perfil de ${u.name}. Sus turnos ya cargados quedan guardados.`, 'Eliminar'))) return;
      try { await Store.delUser(id); toast('Perfil eliminado'); opts.onDone && opts.onDone(); } catch (er) { toast('No se pudo eliminar.'); }
    }
  });
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#ferr'); err.textContent = '';
    if (!(isSec() || id === S.me)) { err.textContent = 'No tenés permiso para editar este perfil.'; return; }
    const dni = normDni(f.dni.value);
    if (!DNI_OK.test(dni)) { err.textContent = 'Revisá el DNI: tiene que tener entre 6 y 12 números.'; return; }
    if (dniTaken(dni, id)) { err.textContent = 'Ese DNI ya está cargado en otro perfil.'; return; }
    const profiles = formProfiles();
    if (!profiles.length) { err.textContent = 'Elegí al menos un perfil.'; return; }
    if (!isSec() && profiles.join() !== profilesOf(u).join()) { err.textContent = 'No podés cambiar tu perfil.'; return; }
    let schedule = u.schedule || {};
    try { if (isPro({ profiles })) schedule = readSchedule(f); } catch (er) { err.textContent = er.message; return; }
    const roles = isPro({ profiles }) ? [...f.querySelectorAll('input[name=r]:checked')].map(x => x.value) : [];
    const data = { name: f.name.value.trim(), title: f.title.value.trim(), role: mainRole(profiles), profiles, roles, schedule, photo: photoState, dni };
    try { await Store.setUser(id, data); toast(isNew ? 'Perfil creado' : 'Cambios guardados'); opts.onDone && opts.onDone(); }
    catch (er) { err.textContent = (er && er.status === 403 && er.message) || 'No se pudo guardar. Revisá tu permiso de edición sobre esta página.'; }
  };
}

function viewTeam() {
  const list = Object.entries(S.users).sort((a, b) => (isAdminU(a[1]) === isAdminU(b[1]) ? byName(a, b) : isAdminU(a[1]) ? -1 : 1));
  const P = S.pins; // estado de los PIN (solo con base de datos; se carga aparte)
  const pinBadge = id => {
    if (!P) return '';
    const x = P.users[id] || {};
    if (x.lockedMin) return `<span class="badge med">Bloqueado ${x.lockedMin} min</span>`;
    if (!x.hasPin) return '<span class="badge med">Sin PIN</span>';
    return x.temp ? '<span class="badge">PIN temporal</span>' : '';
  };
  const pinBtns = id => {
    if (!P || id === S.me) return '';
    const x = P.users[id] || {};
    return `${x.lockedMin ? `<button class="btn ghost small" data-unlock="${id}">Desbloquear</button>` : ''}<button class="btn ghost small" data-temppin="${id}">${x.hasPin ? 'Restablecer PIN' : 'Generar PIN'}</button>`;
  };
  const withPin = P ? list.filter(([id]) => (P.users[id] || {}).hasPin).length : 0;
  $('#view').innerHTML = `<section class="panel">
    <div class="head-row"><h2>Equipo</h2><button class="btn" id="addu">Agregar integrante</button></div>
    <p class="hint">Cada profesional entra con su DNI y su PIN y trabaja con su propia agenda, sus horarios y sus pacientes: no ve ni modifica lo de los demás. Administración y secretaría ven y editan todo. Una persona puede tener más de un perfil.</p>
    ${P ? `<div class="banner" style="display:block"><b>PIN de acceso: ${withPin} de ${list.length} ya lo crearon.</b>
      ${P.required ? ' Se exige PIN a todos: quien no tenga, necesita que le generes uno temporal.' : ' Quien todavía no tiene lo crea la próxima vez que entra con su DNI. Cuando estén todos, activá “Exigir PIN” para que nadie pueda entrar solo con el DNI.'}
      <label class="chk-line" style="margin-top:8px"><input type="checkbox" id="pinreq" ${P.required ? 'checked' : ''}><span>Exigir PIN a todos</span></label></div>` : ''}
    ${list.map(([id, u]) => `<div class="person"><div style="display:flex;gap:12px;align-items:center">${avatarHTML(u, 46)}<div><h3>${esc(u.name)}${profilesOf(u).map(r => `<span class="badge ${ADMIN_ROLES.includes(r) ? 'sec' : r === 'medico' ? 'med' : ''}">${esc(ROLE_LABEL[r] || r)}</span>`).join('')}${pinBadge(id)}</h3>
      ${u.title ? `<p>${esc(u.title)}</p>` : ''}${(u.roles || []).length ? `<p>Especialidades: ${esc(u.roles.join(', '))}</p>` : ''}<p>${esc(schedSummary(u))}</p></div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${pinBtns(id)}<button class="btn ghost small" data-edit="${id}">Editar</button></div></div>`).join('')}
  </section>`;
  $('#addu').onclick = () => editUserModal(null);
  const reload = () => loadPins().then(() => { if (S.tab === 'team') viewTeam(); });
  if (Store.auth && (!P || Date.now() - P.at > 10000) && Date.now() - (loadPins.at || 0) > 15000) reload();
  const req = $('#pinreq');
  if (req) req.onchange = async () => {
    const on = req.checked, sinPin = list.length - withPin;
    if (on && sinPin && !(await confirmBox(`${sinPin === 1 ? 'Una persona todavía no tiene' : sinPin + ' personas todavía no tienen'} PIN: no van a poder entrar hasta que les generes uno temporal.`, 'Exigir igual', 'Cancelar', 'Exigir PIN a todos', true))) { req.checked = false; return; }
    try { await Store.auth.pinAction({ action: 'require', value: on }); toast(on ? 'Ahora se exige PIN a todos' : 'PIN opcional: quien no tenga lo crea al entrar'); reload(); }
    catch (er) { req.checked = !on; toast(er.message || 'No se pudo guardar.'); }
  };
  $('#view').onclick = async e => {
    const b = e.target.closest('[data-edit]'); if (b) return editUserModal(b.dataset.edit);
    const un = e.target.closest('[data-unlock]');
    if (un) { try { await Store.auth.pinAction({ action: 'unlock', id: un.dataset.unlock }); toast('Ingreso desbloqueado'); reload(); } catch (er) { toast(er.message || 'No se pudo desbloquear.'); } return; }
    const tp = e.target.closest('[data-temppin]');
    if (tp) {
      const id = tp.dataset.temppin, u = S.users[id] || {}, had = ((P && P.users[id]) || {}).hasPin;
      if (!(await confirmBox(`Se genera un PIN temporal para ${u.name}${had ? '. Su PIN actual deja de servir y se cierran sus sesiones abiertas' : ''}. Al entrar con él va a tener que elegir uno propio.`, 'Generar', 'Cancelar', had ? 'Restablecer PIN' : 'Generar PIN', true))) return;
      try {
        const r = await Store.auth.pinAction({ action: 'temp', id });
        openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>PIN temporal de ${esc(u.name)}</h2>
          <p class="sub">Dáselo en persona o por un medio privado. Sirve para entrar una vez: ahí elige su PIN propio. Esta es la única vez que se muestra.</p>
          <p style="font-size:34px;font-weight:700;letter-spacing:6px;text-align:center;margin:18px 0">${esc(r.pin)}</p>
          <div class="actions"><button class="btn" data-close>Listo</button></div>`);
        reload();
      } catch (er) { toast(er.message || 'No se pudo generar el PIN.'); }
    }
  };
}
async function loadPins() {
  if (!Store.auth || !isSec()) return;
  loadPins.at = Date.now();
  try { S.pins = Object.assign(await Store.auth.pins(), { at: Date.now() }); } catch (e) { S.pins = null; }
}

function editUserModal(id) {
  const isNew = !id; const nid = id || 'u' + uid();
  const u = isNew ? { role: 'kinesiologo', profiles: ['kinesiologo'], roles: [], schedule: defaultSchedule() } : S.users[nid];
  openModal(`<button class="btn ghost small close" data-close>Cerrar</button><h2>${isNew ? 'Nuevo integrante' : 'Editar perfil'}</h2><p class="sub">${isNew ? 'Completá los datos, los roles y el horario de trabajo.' : esc(u.name)}</p>
    ${userFormHTML(u, isNew, nid !== S.me)}`);
  $('#modal').onclick = e => { if (e.target.matches('[data-scrim]') || e.target.closest('[data-close]')) closeModal(); };
  bindUserForm(nid, isNew, { canDelete: !isNew && nid !== S.me, onCancel: closeModal, onDone: closeModal });
}
function defaultSchedule() { const s = {}; S.cfg.days.forEach(d => s[d] = { on: true, from: S.cfg.open, to: S.cfg.close }); return s; }

function viewProfile() {
  const u = S.users[S.me];
  $('#view').innerHTML = `<section class="panel"><h2>Mi perfil</h2>
    <p class="hint">Definí tus días y horas de trabajo. En esas franjas se te pueden asignar pacientes; el resto queda cerrado en tu agenda.</p>
    ${userFormHTML(u, false, false)}</section>
    ${Store.auth ? `<section class="panel" style="margin-top:14px"><h2>Cambiar mi PIN</h2>
      <p class="hint">Con el PIN y tu DNI entrás a la agenda. Al cambiarlo se cierran tus sesiones en otros dispositivos.</p>
      <form id="cpf" autocomplete="off">
        <label class="fld"><span>PIN actual</span><input type="password" name="cur" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="current-password"></label>
        ${pinFieldsHTML('PIN nuevo')}
        <p class="err" id="cperr"></p>
        <button class="btn" type="submit">Cambiar PIN</button>
      </form></section>` : ''}`;
  bindUserForm(S.me, false, { onDone: () => { S.sig = ''; render(); renderView(true); } });
  const cpf = $('#cpf');
  if (cpf) cpf.onsubmit = async e => {
    e.preventDefault(); const f = e.target; $('#cperr').textContent = '';
    try { const pin = readNewPin(f); await Store.auth.setPin({ current: f.cur.value.trim(), pin }); f.reset(); toast('PIN cambiado'); }
    catch (er) { $('#cperr').textContent = er.message || 'No se pudo cambiar el PIN.'; }
  };
}

/* ================= configuración ================= */
function viewConfig() {
  const c = S.cfg;
  $('#view').innerHTML = `<section class="panel"><h2>Configuración del centro</h2>
    <p class="hint">Estos valores valen para toda la agenda. Solo la secretaría puede cambiarlos.</p>
    <form id="cf" autocomplete="off">
      <div class="fld"><span>Días de atención</span>
        <div class="chips">${ORDER.map(d => `<label class="chip"><input type="checkbox" name="d" value="${d}" ${c.days.includes(d) ? 'checked' : ''}><span>${DAYS_S[d]}</span></label>`).join('')}</div>
        <small>Solo estos días aparecen en la agenda semanal.</small></div>
      <div class="fld"><span>Horario del centro</span>
        <div style="display:flex;gap:10px;align-items:center"><select name="open" aria-label="Apertura">${hourOpts(0, 22, c.open)}</select><span>a</span><select name="close" aria-label="Cierre">${hourOpts(1, 23, c.close)}</select></div></div>
      <label class="fld"><span>Pacientes por hora <small>(por kinesiólogo)</small></span><input type="number" name="cap" min="1" max="20" value="${c.cap}" style="max-width:120px"></label>
      <div class="fld"><span>Valor por sesión según categoría de pago <small>(opcional: completa solo el monto facturado)</small></span>
        <div class="row4">${[1, 2, 3, 4].map(k => `<label class="fld" style="margin:0"><span style="font-weight:500">Categoría ${k}</span><input type="text" name="cp${k}" inputmode="decimal" placeholder="$ 0" value="${esc(numFmt((c.catPrices || {})[k] || null))}"></label>`).join('')}</div></div>
      <label class="fld"><span>Duración de la consulta médica</span><select name="medMin" style="max-width:160px">${[10, 15, 20, 30].map(v => `<option value="${v}"${v === c.medMin ? ' selected' : ''}>${v} minutos</option>`).join('')}</select></label>
      <label class="fld"><span>Sobreturnos máximos por turno <small>(consultas médicas y turnos completos de kinesiología)</small></span><input type="number" name="sobre" min="0" max="5" value="${c.sobre}" style="max-width:120px"></label>
      <label class="fld"><span>Recuperos máximos por tratamiento <small>(sesiones que se pueden reprogramar)</small></span><input type="number" name="maxRec" min="0" max="10" value="${c.maxRec}" style="max-width:120px"></label>
      <label class="fld"><span>Aviso de fin de tratamiento <small>(cuántas sesiones programadas le quedan al paciente)</small></span><input type="number" name="endReminder" min="1" max="10" value="${c.endReminder}" style="max-width:120px"></label>
      <label class="fld"><span>Roles de kinesiología <small>(uno por línea)</small></span><textarea name="roles" rows="8">${esc((c.roles || []).join('\n'))}</textarea></label>
      <p class="err" id="ferr"></p>
      <button class="btn" type="submit">Guardar configuración</button>
    </form></section>
    ${Store.mode === 'db' ? '<section class="panel" id="tplbox" style="margin-top:14px"></section>' : ''}
    ${Store.mode === 'db' ? '<section class="panel" id="usobox" style="margin-top:14px"><p class="hint">Cargando uso de la base…</p></section>' : ''}
    <section class="panel" id="hol" style="margin-top:14px"></section>
    <section class="panel" id="bkp" style="margin-top:14px"><p class="hint">Cargando copias…</p></section>`;
  AV.tplDraft = null; renderTplBox();
  renderUso();
  renderHolidays();
  renderBackups();
  $('#cf').onsubmit = async e => {
    e.preventDefault(); const f = e.target; const err = $('#ferr'); err.textContent = '';
    if (!isSec()) { err.textContent = 'No tenés permiso.'; return; }
    const days = [...f.querySelectorAll('input[name=d]:checked')].map(x => +x.value);
    const open = +f.open.value, close = +f.close.value, cap = Math.max(1, Math.min(20, parseInt(f.cap.value, 10) || 8));
    if (!days.length) { err.textContent = 'Elegí al menos un día de atención.'; return; }
    if (close <= open) { err.textContent = 'El cierre debe ser posterior a la apertura.'; return; }
    const roles = [...new Set(f.roles.value.split('\n').map(x => x.trim().slice(0, 40)).filter(Boolean))].slice(0, 40);
    const medMin = +f.medMin.value, sobre = Math.max(0, Math.min(5, parseInt(f.sobre.value, 10) || 0));
    const maxRec = Math.max(0, Math.min(10, parseInt(f.maxRec.value, 10) || 0));
    const endReminder = Math.max(1, Math.min(10, parseInt(f.endReminder.value, 10) || 2));
    const catPrices = {}; [1, 2, 3, 4].forEach(k => { const v = parseMoney(f['cp' + k].value); if (v > 0) catPrices[k] = v; });
    try { await Store.setCfg(Object.assign({}, S.cfg, { days, open, close, cap, medMin, sobre, maxRec, roles, catPrices, endReminder })); toast('Configuración guardada'); S.sig = ''; setTimeout(() => { render(); renderView(true); }, 50); }
    catch (er) { err.textContent = 'No se pudo guardar. Revisá tu permiso de edición.'; }
  };
}

/* ================= uso de Neon frente a los límites del plan ================= */
// Neon no manda avisos en el plan gratuito: esta tarjeta (y un aviso al entrar) muestran cuánto falta para el límite.
// Vercel sí manda mails en el plan Hobby al acercarse a sus límites (ver README, "Límites de Vercel y Neon").
const USO_WARN = 0.8;
async function fetchUso() { try { S.uso = await window.NeonDB.api('GET', '/api/uso'); } catch (e) { S.uso = null; } return S.uso; }
function usoRows(u) {
  const L = u.limits || {}, rows = [['Espacio de la base', u.storageMb, L.storageMb, 'MB']];
  if (u.cuHours != null) rows.push(['Horas de cómputo este mes', u.cuHours, L.cuHours, 'CU-h']);
  if (u.transferGb != null) rows.push(['Transferencia este mes', u.transferGb, L.transferGb, 'GB']);
  return rows.map(([label, v, max, unit]) => ({ label, v, max, unit, pct: max ? v / max : 0 }));
}
async function renderUso() {
  const box = $('#usobox'); if (!box) return;
  const u = await fetchUso(); if (!$('#usobox')) return;
  if (!u) { box.innerHTML = '<h2>Uso de la base</h2><p class="hint">No se pudo leer el uso.</p>'; return; }
  box.innerHTML = `<h2>Uso de la base (Neon)</h2>
    <p class="hint">Límites del plan gratuito. Si se pasa el espacio, la agenda deja de guardar; si se terminan las horas de cómputo o la transferencia, la base se apaga hasta el mes siguiente.</p>
    ${usoRows(u).map(r => `<div class="fld"><span>${esc(r.label)}: ${numFmt(r.v)} de ${numFmt(r.max)} ${r.unit} (${Math.round(r.pct * 100)}%)</span>
      <div style="height:10px;border-radius:99px;background:var(--soft);overflow:hidden"><div style="height:100%;width:${Math.min(100, Math.round(r.pct * 100))}%;background:${r.pct >= USO_WARN ? 'var(--danger, #c0392b)' : 'var(--brand)'}"></div></div></div>`).join('')}
    ${u.cuHours == null ? `<p class="hint">${esc(u.apiError || 'Para ver también las horas de cómputo y la transferencia del mes, cargá NEON_API_KEY y NEON_PROJECT_ID en Vercel.')}</p>` : ''}`;
}
// Al entrar, a administración: aviso si algo pasó el 80%.
async function usoAlert() {
  if (Store.mode !== 'db' || !isSec() || usoAlert.done) return;
  usoAlert.done = true;
  const u = await fetchUso(); if (!u) return;
  const hot = usoRows(u).filter(r => r.pct >= USO_WARN);
  if (hot.length) toast(`Atención: ${hot.map(r => `${r.label.toLowerCase()} al ${Math.round(r.pct * 100)}%`).join(' y ')} del límite de Neon. Mirá Ajustes.`);
}

/* ================= usuarios en línea ================= */
// Quién más tiene la agenda abierta y qué está haciendo, para no encimarse al agendar. Viaja con el mismo sondeo
// de cambios (ver neon-db.js y /api/db/versions): no suma pedidos ni horas de Neon. Solo con base de datos.
// - Contador y lista en la barra de arriba (en el teléfono, hoja desde abajo).
// - El turno que otra persona tiene abierto se marca en naranja en la grilla.
// - Si abrís un turno que otra persona tiene abierto, el turno muestra un aviso.
const PRES = { list: [], open: false };
const PRES_IDLE_S = 600;                  // más de 10 minutos sin tocar nada: "inactivo"
const PRES_COLORS = ['#7B61C9', '#0A8F7A', '#D0587E', '#C27C0E', '#2F7FC1', '#5C8A1E', '#B5523B', '#6B6FD6'];
const presColor = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PRES_COLORS[h % PRES_COLORS.length]; };
const presIni = u => { const w = String((u && u.name) || '?').trim().split(/\s+/); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const presOthers = () => PRES.list.filter(p => p.id !== S.me && S.users[p.id]);
const presKind = p => p.state && p.state.ed && p.state.ed.add ? 'busy' : p.idle > PRES_IDLE_S ? 'idle' : '';
function presAv(p, size) {
  const u = S.users[p.id] || {}; const k = presKind(p);
  const inner = u.photo && PHOTO_OK.test(u.photo) ? `<img src="${u.photo}" alt="">` : esc(size < 34 ? presIni(u)[0] : presIni(u));
  return `<span class="pav ${k}" style="--pav:${size}px;background:${presColor(p.id)}">${inner}</span>`;
}
function presState() {
  const st = { tab: S.tab };
  if (S.tab === 'agenda' && S.proId) { st.proId = S.proId; st.week = S.week; }
  if (M && M.proId && M.date != null && M.h != null) st.ed = { proId: M.proId, date: M.date, h: M.h, m: M.m, eid: M.eid || null, add: !M.eid && canEditAgenda(M.proId) };
  return st;
}
const presAgo = s => s < 15 ? 'ahora' : s < 60 ? `hace ${s} s` : s < 3600 ? `hace ${Math.round(s / 60)} min` : `hace ${Math.round(s / 3600)} h`;
const presProName = (proId, who) => proId === who ? 'su agenda' : proId === S.me ? 'tu agenda' : S.users[proId] ? 'la agenda de ' + S.users[proId].name : 'una agenda';
function presSlotText(ed) {
  const dt = parse(ed.date);
  const pro = ed.proId === S.me ? 'tu agenda' : (S.users[ed.proId] || {}).name || 'otra agenda';
  return `${pro} · ${DAYS_S[dt.getDay()].toLowerCase()} ${dt.getDate()}, ${ed.m != null ? tm(ed.h, ed.m) : ed.h + ' h'}`;
}
const PRES_TABS = { home: 'En Inicio', month: 'En Registro', patients: 'En Pacientes', avisos: 'En Avisos', team: 'En Equipo', config: 'En Ajustes', profile: 'En su perfil', agenda: 'En la agenda' };
function presWhat(p) {
  const st = p.state || {};
  if (p.idle > PRES_IDLE_S) return { cls: 'idle', t: 'Inactivo/a (tiene la agenda abierta, sin tocar)' };
  if (st.ed) return { cls: st.ed.add ? 'busy' : '', t: `${st.ed.add ? '✎ Agendando un turno' : 'Mirando un turno'}: ${presSlotText(st.ed)}` };
  if (st.tab === 'agenda' && st.proId) {
    const m = parse(st.week || S.week), e = addDays(m, 6);
    return { cls: '', t: `Mirando ${presProName(st.proId, p.id)} · semana ${m.getDate()}${m.getMonth() !== e.getMonth() ? ' ' + MONTHS_S[m.getMonth()] : ''} – ${e.getDate()} ${MONTHS_S[e.getMonth()]}` };
  }
  return { cls: '', t: PRES_TABS[st.tab] || 'Con la agenda abierta' };
}
function presWhen(p) {
  const dev = p.device === 'tel' ? 'teléfono' : 'PC';
  return (p.idle > PRES_IDLE_S ? `Última acción ${presAgo(p.idle)}` : p.idle < 15 ? 'Activo/a ahora' : `Activo/a ${presAgo(p.idle)}`) + ' · ' + dev;
}
function renderPresPill() {
  const box = $('#presbox'); if (!box) return;
  if (Store.mode !== 'db') { box.innerHTML = ''; return; }
  const o = presOthers(); const busy = o.filter(p => presKind(p) === 'busy').length;
  const shown = o.slice(0, 4), shownM = o.slice(0, 2);
  const label = o.length ? `${o.length} en línea` : 'Solo vos';
  box.innerHTML = `<button class="pres${o.length ? '' : ' alone'}" id="pres" aria-haspopup="dialog" aria-expanded="${PRES.open}" title="Quién más tiene la agenda abierta" aria-label="${o.length ? o.length + (o.length === 1 ? ' persona más' : ' personas más') + ' en línea' : 'Nadie más en línea'}. Tocá para ver la lista">
    ${o.length ? `<span class="stk pd">${shown.map(p => presAv(p, 30)).join('')}</span><span class="stk pm">${shownM.map(p => presAv(p, 28)).join('')}</span>` : ico('users', 18)}
    <span class="ptx pd"><b>${label}</b>${busy ? `<small>${busy} agendando</small>` : ''}</span>
    ${o.length > 2 ? `<b class="pm pmore">+${o.length - 2}</b>` : ''}</button>`;
  $('#pres').onclick = e => { e.stopPropagation(); PRES.open = !PRES.open; renderPresPanel(); };
}
function renderPresPanel() {
  let pop = $('#prespop');
  if (!PRES.open || !$('#pres')) { if (pop) pop.remove(); const b = $('#pres'); if (b) b.setAttribute('aria-expanded', 'false'); return; }
  if (!pop) { pop = document.createElement('div'); pop.id = 'prespop'; document.body.appendChild(pop); pop.addEventListener('click', e => { if (e.target.matches('[data-presclose]')) { PRES.open = false; renderPresPanel(); } }); }
  $('#pres').setAttribute('aria-expanded', 'true');
  const o = presOthers().sort((a, b) => (presKind(a) === 'busy' ? 0 : presKind(a) === 'idle' ? 2 : 1) - (presKind(b) === 'busy' ? 0 : presKind(b) === 'idle' ? 2 : 1) || (S.users[a.id].name || '').localeCompare(S.users[b.id].name || '', 'es'));
  const me = S.users[S.me] || {};
  const rows = o.map(p => { const w = presWhat(p); const u = S.users[p.id]; return `<div class="prow">${presAv(p, 38)}<div class="t"><b>${esc(u.name || '')}</b><span class="r">${esc(roleText(u))}</span><div class="what ${w.cls}">${esc(w.t)}</div><div class="when">${esc(presWhen(p))}</div></div></div>`; }).join('');
  const r = $('#pres').getBoundingClientRect();
  const desk = window.matchMedia('(min-width:721px)').matches;
  pop.innerHTML = `${desk ? '' : '<div class="scrim2" data-presclose></div>'}<div class="ppanel${desk ? '' : ' sheetp'}" role="dialog" aria-label="En línea ahora" ${desk ? `style="top:${Math.round(r.bottom + window.scrollY + 8)}px;left:${Math.max(8, Math.round(r.right - 380))}px"` : ''}>
    ${desk ? '' : '<div class="grab"></div>'}<h3>En línea ahora</h3>
    <p class="psub">${o.length ? `Vos (${esc(me.name || '')}) y ${o.length === 1 ? '1 persona más tienen' : o.length + ' personas más tienen'} la agenda abierta.` : 'Nadie más tiene la agenda abierta en este momento.'}</p>
    ${rows}
    <p class="pnote">Se actualiza solo cada pocos segundos. Quien cierra la agenda o bloquea el teléfono deja de figurar en 1 minuto y medio como mucho.</p>
    ${desk ? '' : '<button class="btn ghost" data-presclose style="width:100%;margin-top:6px">Cerrar</button>'}</div>`;
}
document.addEventListener('click', e => { if (PRES.open && !e.target.closest('#prespop .ppanel') && !e.target.closest('#pres')) { PRES.open = false; renderPresPanel(); } });
window.addEventListener('resize', () => { if (PRES.open) renderPresPanel(); });
// Turnos que otras personas tienen abiertos en la agenda que estoy mirando.
function presMarkGrid() {
  const g = $('#grid'); if (!g) return;
  g.querySelectorAll('.plock').forEach(x => { x.classList.remove('plock'); const l = x.querySelector('.plockt'); if (l) l.remove(); });
  for (const p of presOthers()) {
    const ed = p.state && p.state.ed; if (!ed || ed.proId !== S.proId || mondayKey(ed.date) !== S.week) continue;
    const sel = `.ln[data-date="${ed.date}"][data-h="${ed.h}"]${ed.m != null ? `[data-m="${ed.m}"]` : ''}`;
    let ln = ed.eid ? g.querySelector(`${sel}[data-eid="${CSS.escape(ed.eid)}"]`) : null;
    if (!ln && ed.add) ln = g.querySelector(`${sel}.empty`) || g.querySelector(`${sel}.draft`);
    if (!ln || ln.classList.contains('plock')) continue;
    const u = S.users[p.id];
    ln.classList.add('plock'); if (ed.add) ln.classList.add('padd');
    ln.title = `${u.name} ${ed.add ? 'está agendando en este horario' : 'tiene abierto este turno'}`;
    ln.insertAdjacentHTML('afterbegin', `<span class="plockt"><i style="background:${presColor(p.id)}">${esc(presIni(u)[0])}</i>${ed.add ? esc(u.name.split(' ')[0]) + ' está agendando…' : ''}</span>`);
  }
}
// Aviso dentro del turno abierto si otra persona tiene abierto el mismo horario.
function presModalWarn() {
  const sh = $('#modal .sheet'); const old = $('#preswarn');
  if (!sh || !M || M.date == null) { if (old) old.remove(); return; }
  const same = presOthers().filter(p => { const ed = p.state && p.state.ed; return ed && ed.proId === M.proId && ed.date === M.date && ed.h === M.h && (ed.m ?? null) === (M.m ?? null) && (ed.add || (M.eid && ed.eid === M.eid)); });
  if (!same.length) { if (old) old.remove(); return; }
  const p = same[0], u = S.users[p.id], n = u.name.split(' ')[0];
  const html = `<div class="pwarn" id="preswarn" role="status">${presAv(p, 30)}<div><b>${esc(u.name)} ${p.state.ed.add ? 'está agendando en este mismo horario' : 'tiene abierto este mismo turno'}${same.length > 1 ? ` (y ${same.length - 1} más)` : ''}</b>Si guardan las dos personas a la vez, la agenda acepta el primero y al segundo le avisa que vuelva a intentar. Coordiná con ${esc(n)} antes de guardar.</div></div>`;
  if (old) { old.outerHTML = html; return; }
  const sub = sh.querySelector('.sub'); if (sub) sub.insertAdjacentHTML('afterend', html); else sh.insertAdjacentHTML('afterbegin', html);
}
function onPresence(list) {
  PRES.list = Array.isArray(list) ? list : [];
  renderPresPill(); if (PRES.open) renderPresPanel();
  if (S.tab === 'agenda') presMarkGrid();
  presModalWarn();
}
function startPresence() {
  if (Store.mode !== 'db' || !window.NeonDB || startPresence.on) return;
  startPresence.on = true; window.NeonDB.presence(presState, onPresence);
}
function stopPresence() { startPresence.on = false; PRES.list = []; PRES.open = false; renderPresPanel(); }

/* ================= avisos entre secretaría y profesionales (push) ================= */
// Secretaría le manda avisos a un profesional; un profesional se los manda a toda la secretaría.
// Los mensajes predefinidos se editan en Ajustes (solo secretaría) y se guardan en la configuración (cfg.notifTpl).
// Cada dispositivo puede activar los avisos push: llegan a la barra de notificaciones aunque la agenda esté cerrada.
const DEFAULT_TPL = {
  sec: [
    { id: 's1', text: 'Llegó tu paciente', pat: true },
    { id: 's2', text: 'Paciente avisa que llega tarde', pat: true },
    { id: 's3', text: 'Paciente canceló el turno de hoy', pat: true },
    { id: 's4', text: 'Paciente debe orden / autorización', pat: true },
    { id: 's5', text: 'Te buscan en recepción', pat: false }
  ],
  pro: [
    { id: 'p1', text: 'Paciente no figura presente en sistema interno', pat: true },
    { id: 'p2', text: 'Paciente no vino, por favor llamar', pat: true },
    { id: 'p3', text: 'Reprogramar turno del paciente', pat: true },
    { id: 'p4', text: 'Falta orden médica / autorización', pat: true },
    { id: 'p5', text: 'Necesito ayuda en el box', pat: false }
  ]
};
const tplList = kind => { const t = (S.cfg.notifTpl || {})[kind]; return Array.isArray(t) ? t : DEFAULT_TPL[kind]; };
const canAvisos = () => Store.mode === 'db' && !!S.me && (isSec() || isPro(S.users[S.me]));
const AV = { inbox: [], sent: [], unread: -1, box: 'in', loaded: false, timer: null, focus: null, started: false, tplDraft: null, pendingOpen: null };
try { const q = new URLSearchParams(location.search).get('aviso'); if (q != null) AV.pendingOpen = +q || 0; } catch (e) {}
const avApi = (m, u, b) => window.NeonDB.api(m, u, b);
ICON.bell = '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>';

function whenAv(ts) {
  const d = atBA(ts), t = pad(d.getHours()) + ':' + pad(d.getMinutes());
  return fmt(d) === todayStr() ? t : `${DAYS_S[d.getDay()]} ${d.getDate()} ${MONTHS_S[d.getMonth()]} · ${t}`;
}

function startAvisos() {
  if (!canAvisos()) return;
  if (!AV.started) {
    AV.started = true;
    pollAvisos();
    AV.timer = setInterval(() => { if (document.visibilityState !== 'hidden') pollAvisos(); }, 20000);
    syncPush();
  }
  if (AV.pendingOpen != null) {
    const id = AV.pendingOpen; AV.pendingOpen = null;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    openAvisoTab(id);
  }
}
function stopAvisos() {
  if (AV.timer) clearInterval(AV.timer);
  Object.assign(AV, { inbox: [], sent: [], unread: -1, loaded: false, timer: null, started: false, focus: null });
  setAvBadge(0);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && AV.started) pollAvisos(); });

function openAvisoTab(id) {
  AV.box = 'in'; AV.focus = id || null;
  if (S.tab === 'avisos') { viewAvisos(); } else goTab('avisos');
}

// Fuera de la pestaña Avisos solo se consulta el contador; adentro, la bandeja completa.
async function pollAvisos() {
  if (!canAvisos()) return;
  try {
    if (S.tab === 'avisos') return loadAvisos();
    const r = await avApi('GET', '/api/avisos/pendientes');
    if (r.unread !== AV.unread) { AV.loaded = false; setAvBadge(r.unread); }
  } catch (e) {}
}
async function loadAvisos() {
  try {
    const r = await avApi('GET', '/api/avisos');
    AV.inbox = r.inbox; AV.sent = r.sent; AV.loaded = true;
    setAvBadge(r.unread);
    if (S.tab === 'avisos') renderAvList();
  } catch (e) { const l = $('#avlist'); if (l && !AV.loaded) l.innerHTML = '<p class="hint">No se pudieron cargar los avisos.</p>'; }
}
function setAvBadge(n) {
  AV.unread = n;
  app.querySelectorAll('.tab[data-tab="avisos"]').forEach(t => {
    let b = t.querySelector('.cnt');
    if (n > 0) { if (!b) { b = document.createElement('b'); b.className = 'cnt'; t.appendChild(b); } b.textContent = n > 99 ? '99+' : n; }
    else if (b) b.remove();
  });
  const u = $('#avun'); if (u) u.textContent = n > 0 ? `(${n})` : '';
  try { if (navigator.setAppBadge) { if (n > 0) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {}
}

/* ---- pestaña Avisos ---- */
function viewAvisos() {
  $('#view').innerHTML = `<section class="panel avisos">
    <div class="head-row"><h2 style="margin:0">Avisos</h2><button class="btn" id="avnew">${ico('bell', 18)} Nuevo aviso</button></div>
    <div id="avpush"></div>
    <div class="head-row" style="margin-top:6px"><div class="seg" id="avseg">
      <button type="button" data-box="in" aria-pressed="${AV.box === 'in'}">Recibidos <span id="avun"></span></button>
      <button type="button" data-box="out" aria-pressed="${AV.box === 'out'}">Enviados</button></div>
      <button class="btn ghost small" id="avall">Marcar todo como leído</button></div>
    <div id="avlist">${AV.loaded ? '' : '<p class="hint">Cargando avisos…</p>'}</div></section>`;
  $('#avnew').onclick = () => newAviso();
  $('#avseg').onclick = e => { const b = e.target.closest('[data-box]'); if (!b) return; AV.box = b.dataset.box; AV.focus = null; $('#avseg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderAvList(); };
  $('#avall').onclick = async () => { try { const r = await avApi('POST', '/api/avisos/leido', { all: true }); AV.inbox.forEach(n => { n.read = true; }); setAvBadge(r.unread); renderAvList(); } catch (e) { toast('No se pudo marcar como leído.'); } };
  setAvBadge(Math.max(0, AV.unread));
  renderPushBox();
  if (AV.loaded) renderAvList();
  loadAvisos();
}

function avItemHTML(n, box) {
  const uName = id => (S.users[id] && S.users[id].name) || 'Alguien';
  const who = box === 'in' ? uName(n.from) : n.group === 'secretaria' ? 'Secretaría' : uName(n.to);
  const pro = n.proId && S.users[n.proId];
  const pat = n.patient ? `<div class="avpat"><span>${ico('user', 16)} <b>${esc(n.patient)}</b> · ${esc(n.time || '')}${pro && (isSec() || n.proId !== S.me) ? ' · ' + esc(pro.name) : ''}${n.date && n.date !== todayStr() ? ' · ' + esc(labelDate(n.date)) : ''}</span>
    ${n.date ? `<button type="button" class="btn ghost small" data-goto="${n.id}">Ver turno</button>` : ''}</div>` : '';
  const done = n.handled ? `<small class="avok">✓ ${esc(n.handled)}${n.handledBy && n.handledBy !== S.me ? ' · ' + esc(uName(n.handledBy)) : ''}${n.handledAt ? ' · ' + esc(whenAv(n.handledAt)) : ''}</small>` : '';
  const acts = box === 'in' && n.replyTo == null && !n.handled
    ? `<div class="nact"><button type="button" class="btn small" data-rep="${n.id}" data-t="Recibido">Recibido</button><button type="button" class="btn ghost small" data-rep="${n.id}" data-t="En eso">En eso</button></div>` : '';
  return `<article class="av-it${box === 'in' && !n.read ? ' new' : ''}${AV.focus === n.id ? ' focus' : ''}" data-id="${n.id}">
    <div class="avh"><b>${box === 'in' ? 'De' : 'Para'} ${esc(who)}</b><small>${esc(whenAv(n.at))}</small></div>
    <p class="avm">${esc(n.message)}</p>${n.comment ? `<p class="avc">${esc(n.comment)}</p>` : ''}${pat}${done}${acts}</article>`;
}

function renderAvList() {
  const box = $('#avlist'); if (!box) return;
  const list = AV.box === 'in' ? AV.inbox : AV.sent;
  if (!list.length) { box.innerHTML = `<p class="hint" style="margin:14px 0 0">${AV.box === 'in' ? 'No recibiste avisos en los últimos 30 días.' : 'No mandaste avisos en los últimos 30 días.'}</p>`; return; }
  const today = list.filter(n => fmt(atBA(n.at)) === todayStr()), older = list.filter(n => fmt(atBA(n.at)) !== todayStr());
  box.innerHTML = (today.length ? `<h3 class="avday">Hoy</h3>${today.map(n => avItemHTML(n, AV.box)).join('')}` : '')
    + (older.length ? `<h3 class="avday">Días anteriores</h3>${older.map(n => avItemHTML(n, AV.box)).join('')}` : '');
  box.onclick = async e => {
    const g = e.target.closest('[data-goto]');
    if (g) {
      const n = list.find(x => x.id === +g.dataset.goto); if (!n || !n.date) return;
      S.week = mondayKey(n.date); S.mobDay = parse(n.date).getDay();
      if (isSec() && n.proId) S.proId = n.proId;
      return goTab('agenda');
    }
    const r = e.target.closest('[data-rep]');
    if (r) {
      r.disabled = true;
      try { await avApi('POST', '/api/avisos/responder', { id: +r.dataset.rep, text: r.dataset.t }); toast('Respuesta enviada'); loadAvisos(); }
      catch (er) { r.disabled = false; toast(er.message || 'No se pudo responder.'); }
    }
  };
  const f = AV.focus && box.querySelector('.av-it.focus'); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' });
  // Lo que se ve en Recibidos queda leído (se sigue resaltando hasta la próxima vez).
  if (AV.box === 'in' && document.visibilityState === 'visible') {
    const ids = AV.inbox.filter(n => !n.read).map(n => n.id);
    if (ids.length) {
      clearTimeout(renderAvList.t);
      renderAvList.t = setTimeout(async () => {
        if (S.tab !== 'avisos') return;
        try { const res = await avApi('POST', '/api/avisos/leido', { ids }); AV.inbox.forEach(n => { if (ids.includes(n.id)) n.read = true; }); setAvBadge(res.unread); } catch (er) {}
      }, 1500);
    }
  }
}

/* ---- mandar un aviso ---- */
function newAviso() {
  const kind = isSec() ? 'sec' : 'pro';
  const list = tplList(kind).filter(t => !t.off && (t.text || '').trim());
  openModal(`<h2>Nuevo aviso</h2><p class="sub">${isSec() ? 'Elegí el mensaje para el profesional.' : 'Elegí el mensaje para secretaría.'}</p>
    <div class="avtpl">${list.map((t, i) => `<button type="button" class="avopt" data-i="${i}"><span>${esc(t.text)}</span>${t.pat ? '<small>Elegís paciente de hoy</small>' : ''}</button>`).join('')}
      <button type="button" class="avopt free" data-free><span>Otro (texto libre)</span><small>Escribís el mensaje</small></button></div>
    <div class="actions"><button class="btn ghost" data-close>Cancelar</button></div>`);
  $('#modal .avtpl').onclick = e => {
    const b = e.target.closest('.avopt'); if (!b) return;
    if (b.hasAttribute('data-free')) return composeAviso({ free: true, message: '', patient: null });
    const t = list[+b.dataset.i]; const D = { free: false, message: t.text, patient: null };
    if (t.pat) pickPatient(D); else composeAviso(D);
  };
}

async function pickPatient(D) {
  openModal(`<h2>${esc(D.free ? 'Enlazar paciente' : D.message)}</h2><p class="sub">Pacientes agendados hoy${isSec() ? '' : ' en tu agenda'}.</p>
    <input type="search" id="avq" placeholder="Buscar por nombre o profesional" autocomplete="off" aria-label="Buscar paciente">
    <div id="avpl" class="avpl"><p class="hint">Cargando pacientes de hoy…</p></div>
    <div class="actions"><button class="btn ghost" type="button" id="avnop">Seguir sin paciente</button><button class="btn ghost" type="button" data-close>Cancelar</button></div>`);
  const q = $('#avq'); setTimeout(() => q && q.focus(), 50);
  $('#avnop').onclick = () => { D.patient = null; composeAviso(D); };
  let entries = [];
  try { entries = (await avApi('GET', '/api/avisos/hoy')).entries; }
  catch (e) { const l = $('#avpl'); if (l) l.innerHTML = '<p class="err">No se pudieron cargar los pacientes de hoy.</p>'; return; }
  const draw = () => {
    const l = $('#avpl'); if (!l) return;
    const t = norm(q.value);
    const rows = entries.filter(x => !t || norm(x.name).includes(t) || norm(x.proName).includes(t));
    l.innerHTML = rows.length ? rows.map(x => `<button type="button" class="avpi" data-k="${entries.indexOf(x)}"><b>${esc(x.time)}</b><span>${esc(x.name)}</span>${isSec() ? `<small>${esc(x.proName)}</small>` : ''}</button>`).join('')
      : `<p class="hint">${entries.length ? 'Ningún paciente de hoy coincide con la búsqueda.' : 'No hay pacientes agendados hoy.'}</p>`;
  };
  draw(); q.oninput = draw;
  $('#avpl').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; D.patient = entries[+b.dataset.k]; if (isSec()) D.to = D.patient.proId; composeAviso(D); };
}

function composeAviso(D) {
  const sec = isSec();
  const pros = Object.entries(S.users).filter(([, u]) => isPro(u) && u.active !== false).sort(byName);
  const to = D.patient ? D.patient.proId : D.to;
  const p = D.patient;
  openModal(`<h2>Nuevo aviso</h2><form id="avf" autocomplete="off">
    ${D.free ? `<label class="fld"><span>Mensaje</span><textarea name="msg" rows="3" maxlength="300" required>${esc(D.message)}</textarea></label>`
      : `<div class="fld"><span>Mensaje</span><div class="avmsg">${esc(D.message)}</div></div>`}
    <div class="fld"><span>Paciente</span>${p ? `<div class="avpat"><span>${esc(p.time)} · <b>${esc(p.name)}</b>${sec ? ' · ' + esc(p.proName) : ''}</span>
        <span><button type="button" class="btn ghost small" data-chpat>Cambiar</button> <button type="button" class="btn ghost small" data-nopat>Quitar</button></span></div>`
      : `<div><button type="button" class="btn ghost small" data-chpat>Enlazar paciente de hoy</button></div>`}</div>
    ${sec ? `<label class="fld"><span>Para</span><select name="to" ${p ? 'disabled' : ''} required><option value="">Elegí un profesional</option>${pros.map(([id, u]) => `<option value="${esc(id)}"${id === to ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select>${p ? '<small>Va al profesional de ese turno.</small>' : ''}</label>`
      : `<div class="fld"><span>Para</span><div class="avmsg">Secretaría</div></div>`}
    <label class="fld"><span>Comentario <small>(opcional)</small></span><textarea name="cmt" rows="2" maxlength="300">${esc(D.comment || '')}</textarea></label>
    <p class="err" id="averr"></p>
    <div class="actions"><button class="btn" type="submit">Enviar aviso</button><button class="btn ghost" type="button" data-back>Volver</button></div></form>`);
  const f = $('#avf');
  const keep = () => { if (D.free) D.message = f.msg.value; D.comment = f.cmt.value; if (sec && !p) D.to = f.to.value; };
  f.onclick = e => {
    if (e.target.closest('[data-chpat]')) { keep(); pickPatient(D); }
    else if (e.target.closest('[data-nopat]')) { keep(); D.patient = null; composeAviso(D); }
    else if (e.target.closest('[data-back]')) newAviso();
  };
  f.onsubmit = async e => {
    e.preventDefault(); keep();
    const err = $('#averr'); err.textContent = '';
    const message = (D.free ? D.message : D.message || '').trim();
    if (!message) { err.textContent = 'Escribí el mensaje.'; return; }
    const dest = sec ? (p ? p.proId : D.to) : 'secretaria';
    if (!dest) { err.textContent = 'Elegí a qué profesional se lo mandás.'; return; }
    const bt = f.querySelector('[type=submit]'); bt.disabled = true; bt.textContent = 'Enviando…';
    try {
      await avApi('POST', '/api/avisos', { message, comment: D.comment || '', to: dest, patient: p ? { pid: p.pid, name: p.name, proId: p.proId, time: p.time } : null });
      closeModal(); toast('Aviso enviado'); loadAvisos();
    } catch (er) { bt.disabled = false; bt.textContent = 'Enviar aviso'; err.textContent = er.message || 'No se pudo enviar el aviso.'; }
  };
}

/* ---- activar avisos push en este dispositivo ---- */
function pushEnv() {
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext;
  return { ios, standalone, supported };
}
async function pushReg() {
  if (!('serviceWorker' in navigator)) return null;
  return (await navigator.serviceWorker.getRegistration('/')) || navigator.serviceWorker.register('/sw.js', { scope: '/' });
}
async function pushState() {
  const e = pushEnv();
  if (e.ios && !e.standalone) return 'ios-install';
  if (!e.supported) return e.ios ? 'ios-old' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try { const reg = await pushReg(); const sub = reg && await reg.pushManager.getSubscription(); if (sub && Notification.permission === 'granted') return 'on'; } catch (er) {}
  return 'off';
}
const b64uBytes = s => { const b = atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const sameKey = (buf, key) => { if (!buf) return false; const a = new Uint8Array(buf), b = b64uBytes(key); return a.length === b.length && a.every((x, i) => x === b[i]); };

async function renderPushBox() {
  const box = $('#avpush'); if (!box) return;
  const st = await pushState();
  const T = {
    on: ['ok', 'Los avisos están activados en este dispositivo. Te llegan a la barra de notificaciones aunque la agenda esté cerrada.', '<button class="btn ghost small" id="pshtest">Mandar prueba</button><button class="btn ghost small" id="pshoff">Desactivar</button>'],
    off: ['', 'Activá los avisos en este dispositivo para recibirlos en la barra de notificaciones aunque la agenda esté cerrada.', '<button class="btn small" id="pshon">Activar en este dispositivo</button>'],
    'ios-install': ['', '<b>En iPhone, los avisos funcionan solo con la agenda agregada a la pantalla de inicio</b> (iOS 16.4 o más nuevo):<ol><li>Abrí esta página en <b>Safari</b>.</li><li>Tocá <b>Compartir</b> (el cuadrado con la flecha) y elegí <b>Agregar a pantalla de inicio</b>.</li><li>Abrí la agenda desde ese ícono, ingresá con tu DNI y volvé a Avisos para activarlos.</li></ol>', ''],
    'ios-old': ['', 'Este iPhone no permite avisos push. Hace falta iOS 16.4 o más nuevo (Ajustes → General → Actualización de software).', ''],
    denied: ['', 'Los avisos están bloqueados en este dispositivo. Para habilitarlos: en <b>Android</b>, Ajustes del teléfono → Apps → Chrome (o Agenda) → Notificaciones; en <b>iPhone</b>, Ajustes → Notificaciones → Agenda; en la <b>computadora</b>, el candado junto a la dirección → Notificaciones → Permitir. Después recargá la página.', ''],
    unsupported: ['', 'Este navegador no permite avisos push. Probá con Chrome, Edge, Firefox o Safari actualizados.', '']
  }[st];
  box.innerHTML = `<div class="avpush ${T[0]}"><div>${T[1]}</div>${T[2] ? `<div class="nact">${T[2]}</div>` : ''}</div>`;
  const on = $('#pshon'), off = $('#pshoff'), test = $('#pshtest');
  if (on) on.onclick = enablePush;
  if (off) off.onclick = disablePush;
  if (test) test.onclick = async () => { test.disabled = true; try { await avApi('POST', '/api/push/prueba', {}); toast('Prueba enviada: debería llegarte en unos segundos.'); } catch (er) { toast(er.message || 'No se pudo mandar la prueba.'); } test.disabled = false; };
}

async function subscribePush(reg) {
  const { key } = await avApi('GET', '/api/push');
  let sub = await reg.pushManager.getSubscription();
  if (sub && !sameKey(sub.options && sub.options.applicationServerKey, key)) { try { await sub.unsubscribe(); } catch (e) {} sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(key) });
  await avApi('POST', '/api/push', { subscription: sub.toJSON() });
}
async function enablePush() {
  const b = $('#pshon'); if (b) b.disabled = true;
  try {
    // En iPhone el permiso se tiene que pedir directo desde el toque, antes de cualquier otra espera.
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Sin permiso no se pueden mostrar avisos.'); return renderPushBox(); }
    const reg = await pushReg(); await navigator.serviceWorker.ready;
    await subscribePush(reg);
    toast('Avisos activados en este dispositivo');
  } catch (e) { console.error(e); toast('No se pudieron activar los avisos. Probá de nuevo.'); }
  renderPushBox();
}
async function disablePush() {
  try {
    const reg = await pushReg(); const sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await avApi('DELETE', '/api/push', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    toast('Avisos desactivados en este dispositivo');
  } catch (e) { toast('No se pudieron desactivar.'); }
  renderPushBox();
}
// Al ingresar: si este dispositivo ya tenía los avisos activados, queda a nombre de quien ingresó.
async function syncPush() {
  try {
    if (!pushEnv().supported || Notification.permission !== 'granted') return;
    const reg = await pushReg(); if (!reg) return;
    if (await reg.pushManager.getSubscription()) await subscribePush(reg);
  } catch (e) {}
}
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  navigator.serviceWorker.addEventListener('message', e => {
    const d = e.data || {};
    if (d.type === 'aviso' && AV.started) { if (S.tab === 'avisos') loadAvisos(); else pollAvisos(); }
    if (d.type === 'abrir-aviso' && AV.started) openAvisoTab(d.id);
  });
}

/* ---- Ajustes: mensajes predefinidos ---- */
function renderTplBox() {
  const box = $('#tplbox'); if (!box) return;
  const T = AV.tplDraft || (AV.tplDraft = { sec: clone(tplList('sec')), pro: clone(tplList('pro')) });
  box.innerHTML = `<h2>Mensajes predefinidos de Avisos</h2>
    <p class="hint">Son las opciones que aparecen al mandar un aviso. "Pide paciente" abre el buscador con los pacientes agendados en el día. La opción "Otro (texto libre)" aparece siempre.</p>
    ${['sec', 'pro'].map(k => `<h3 class="avday">${k === 'sec' ? 'De secretaría a profesionales' : 'De profesionales a secretaría'}</h3>
      <div class="tpll" data-k="${k}">${T[k].map((t, i) => `<div class="tplr" data-i="${i}">
        <input type="text" value="${esc(t.text)}" maxlength="120" data-f="text" aria-label="Mensaje ${i + 1}" placeholder="Escribí el mensaje">
        <div class="tplo"><label class="tplc"><input type="checkbox" data-f="pat" ${t.pat ? 'checked' : ''}> Pide paciente</label>
        <label class="tplc"><input type="checkbox" data-f="vis" ${t.off ? '' : 'checked'}> Visible</label>
        <button type="button" class="ibtn" data-mv="-1" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="ibtn" data-mv="1" aria-label="Bajar" ${i === T[k].length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="ibtn" data-del aria-label="Borrar">✕</button></div></div>`).join('')}</div>
      <button type="button" class="btn ghost small" data-add="${k}">Agregar mensaje</button>`).join('')}
    <p class="err" id="tplerr" style="margin-top:12px"></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="tplsave">Guardar mensajes</button><button type="button" class="btn ghost" id="tplreset">Volver a los mensajes iniciales</button></div>`;
  const at = el => { const r = el.closest('.tplr'), l = el.closest('.tpll'); return r && l ? [l.dataset.k, +r.dataset.i] : null; };
  box.oninput = e => { const p = at(e.target); if (!p) return; const t = T[p[0]][p[1]], f = e.target.dataset.f;
    if (f === 'text') t.text = e.target.value; else if (f === 'pat') t.pat = e.target.checked; else if (f === 'vis') t.off = !e.target.checked; };
  box.onclick = async e => {
    const add = e.target.closest('[data-add]');
    if (add) { T[add.dataset.add].push({ id: uid(), text: '', pat: false }); renderTplBox(); const ins = box.querySelectorAll(`.tpll[data-k="${add.dataset.add}"] input[type=text]`); if (ins.length) ins[ins.length - 1].focus(); return; }
    const mv = e.target.closest('[data-mv]'), del = e.target.closest('[data-del]');
    if (mv || del) { const [k, i] = at(e.target); const L = T[k];
      if (del) L.splice(i, 1); else { const j = i + +mv.dataset.mv; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; }
      return renderTplBox(); }
    if (e.target.closest('#tplreset')) { if (await confirmBox('Se reemplazan las dos listas por los mensajes iniciales. Tenés que tocar "Guardar mensajes" para que quede.', 'Reemplazar', 'Cancelar', '¿Volver a los mensajes iniciales?', true)) { AV.tplDraft = clone(DEFAULT_TPL); renderTplBox(); } return; }
    if (e.target.closest('#tplsave')) {
      const err = $('#tplerr'); err.textContent = '';
      if (!isSec()) { err.textContent = 'No tenés permiso.'; return; }
      const clean = L => L.map(t => ({ id: t.id || uid(), text: String(t.text || '').replace(/\s+/g, ' ').trim().slice(0, 120), pat: !!t.pat, off: !!t.off })).filter(t => t.text).slice(0, 30).map(t => { if (!t.off) delete t.off; return t; });
      const notifTpl = { sec: clean(T.sec), pro: clean(T.pro) };
      try { await Store.setCfg(Object.assign({}, S.cfg, { notifTpl })); S.cfg.notifTpl = notifTpl; AV.tplDraft = null; renderTplBox(); toast('Mensajes guardados'); }
      catch (er) { err.textContent = 'No se pudieron guardar los mensajes.'; }
    }
  };
}

// Cada acción del usuario forma un solo paso de "deshacer", con el nombre que se ve en el botón.
addSessions = Undo.wrap(o => `Agendar ${o.name || 'sesiones'}`, addSessions);
setStatus = Undo.wrap((proId, date) => `Cambiar estado de sesión del ${labelDate(date)}`, setStatus);
removePatient = Undo.wrap((proId, date, key, pid, whole) => whole ? 'Borrar sesiones pendientes de la serie' : `Borrar sesión del ${labelDate(date)}`, removePatient);
doRecover = Undo.wrap((date) => `Recuperar sesión en ${labelDate(date)}`, doRecover);
moveEntry = Undo.wrap((src, date) => `Reagendar ${src.name || 'sesión'} al ${labelDate(date)}`, moveEntry);
deleteSessions = Undo.wrap('Borrar sesiones', deleteSessions);
cancelAgenda = Undo.wrap('Cancelar agenda', cancelAgenda);
removeBlockGroup = Undo.wrap('Habilitar agenda', removeBlockGroup);
runAutoReschedule = Undo.wrap('Reprogramar turnos', runAutoReschedule);
setBillMonth = Undo.wrap('Cambiar mes de facturación', setBillMonth);
saveBill = Undo.wrap('Guardar registro mensual', saveBill);
addMissingSession = Undo.wrap((o) => `Agendar sesión ${o.n} faltante`, addMissingSession);

applyTheme();
initDrag();
boot();
