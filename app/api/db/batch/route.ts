import { checkWrite } from '@/lib/access';
import { BadRequest, checkCol, checkId } from '@/lib/db';
import { authed } from '@/lib/route';
import { REV_COLS, setDocs, type Write } from '@/lib/store';

export const dynamic = 'force-dynamic';

const MAX_WRITES = 60;

// Guarda varios documentos en una sola transacción: todos o ninguno. Lo usa la agenda al agendar un tratamiento
// (todas sus semanas y la ficha del paciente juntas). Cuerpo: { writes: [{ col, id, data, ifRev? }] }.
// Cada ifRev funciona igual que en /api/db/doc: si otra persona guardó ese documento en el medio, se rechaza
// todo con 409 y no queda nada a medias. Respuesta: { ok, revs } (revisión nueva de cada uno, en orden).
export const POST = authed(async (req, me) => {
  const body = await req.json().catch(() => null);
  const list = body?.writes;
  if (!Array.isArray(list) || !list.length || list.length > MAX_WRITES) throw new BadRequest('escrituras inválidas');
  const writes: Write[] = [];
  const seen = new Set<string>();
  for (const w of list) {
    const col = checkCol(w?.col), id = checkId(w?.id);
    if (!REV_COLS.has(col)) throw new BadRequest('colección inválida');
    if (seen.has(col + '/' + id)) throw new BadRequest('documento repetido');
    seen.add(col + '/' + id);
    if (!w.data || typeof w.data !== 'object' || Array.isArray(w.data)) throw new BadRequest('datos inválidos');
    const ifRev = Number.isInteger(w.ifRev) && w.ifRev >= 0 ? w.ifRev : null;
    writes.push({ col, id, data: await checkWrite(me, col, id, w.data), ifRev });
  }
  return { ok: true, revs: await setDocs(writes) };
});
