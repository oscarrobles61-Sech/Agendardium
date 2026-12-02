import { readFilter } from '@/lib/access';
import { BadRequest, checkCol, checkId } from '@/lib/db';
import { authed } from '@/lib/route';
import { getDocsWithRev } from '@/lib/store';

export const dynamic = 'force-dynamic';

const MAX_IDS = 60;

// Varios documentos de una colección en un solo pedido, cada uno con su revisión (p. ej. todas las semanas que
// recorre un tratamiento al agendarlo). Cuerpo: { col, ids: [...] }. Respuesta: { docs: [{ id, data, rev }] },
// en el mismo orden; data null si no existe o si no hay permiso para verlo.
export const POST = authed(async (req, me) => {
  const body = await req.json().catch(() => null);
  const col = checkCol(body?.col);
  if (!Array.isArray(body.ids) || !body.ids.length || body.ids.length > MAX_IDS) throw new BadRequest('ids inválidos');
  const ids = [...new Set((body.ids as unknown[]).map(checkId))];
  const found = await getDocsWithRev(col, ids);
  const present = found.filter(d => d.data) as { id: string; data: Record<string, unknown>; rev: number }[];
  const visible = new Map((await readFilter(me, col, present)).map(d => [d.id, d.data]));
  return { docs: found.map(d => ({ id: d.id, data: visible.get(d.id) ?? null, rev: d.rev })) };
});
