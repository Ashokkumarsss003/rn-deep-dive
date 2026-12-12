import { getDb } from './database';
import { Visitor, VisitorInput } from '../types/visitor';

const mapRow = (r: any): Visitor => ({
  id: r.id,
  fullName: r.full_name,
  mobile: r.mobile,
  email: r.email,
  company: r.company,
  hostName: r.host_name,
  purpose: r.purpose,
  visitorType: r.visitor_type,
  checkInAt: r.check_in_at,
  checkOutAt: r.check_out_at,
  notes: r.notes,
  photoFile: r.photo_file,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const escapeLike = (s: string) => s.replace(/[\\%_]/g, m => '\\' + m);

export async function insertVisitor(input: VisitorInput, photoFile: string): Promise<number> {
  const db = await getDb();
  const now = new Date().toISOString();
  const [res] = await db.executeSql(
    `INSERT INTO visitors
     (full_name, mobile, email, company, host_name, purpose, visitor_type,
      check_in_at, notes, photo_file, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [input.fullName, input.mobile, input.email, input.company, input.hostName,
     input.purpose, input.visitorType, input.checkInAt, input.notes,
     photoFile, now, now],
  );
  return res.insertId;
}

export async function updateVisitor(id: number, input: VisitorInput, photoFile: string) {
  const db = await getDb();
  await db.executeSql(
    `UPDATE visitors SET full_name=?, mobile=?, email=?, company=?, host_name=?,
       purpose=?, visitor_type=?, notes=?, photo_file=?, updated_at=? WHERE id=?`,
    [input.fullName, input.mobile, input.email, input.company, input.hostName,
     input.purpose, input.visitorType, input.notes, photoFile,
     new Date().toISOString(), id],
  );
}

export async function deleteVisitorRow(id: number) {
  const db = await getDb();
  await db.executeSql('DELETE FROM visitors WHERE id = ?', [id]);
}

export async function getVisitorById(id: number): Promise<Visitor | null> {
  const db = await getDb();
  const [res] = await db.executeSql('SELECT * FROM visitors WHERE id = ?', [id]);
  return res.rows.length ? mapRow(res.rows.item(0)) : null;
}

export async function listVisitors(search = ''): Promise<Visitor[]> {
  const db = await getDb();
  const q = search.trim();
  const [res] = q
    ? await db.executeSql(
        `SELECT * FROM visitors
         WHERE full_name LIKE ? ESCAPE '\\' OR mobile LIKE ? ESCAPE '\\'
         ORDER BY check_in_at DESC`,
        [`%${escapeLike(q)}%`, `%${escapeLike(q)}%`],
      )
    : await db.executeSql('SELECT * FROM visitors ORDER BY check_in_at DESC');
  const out: Visitor[] = [];
  for (let i = 0; i < res.rows.length; i++) out.push(mapRow(res.rows.item(i)));
  return out;
}

export async function countVisitors(): Promise<number> {
  const db = await getDb();
  const [res] = await db.executeSql('SELECT COUNT(*) AS c FROM visitors');
  return res.rows.item(0).c;
}