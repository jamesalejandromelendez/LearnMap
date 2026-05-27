import { getDatabase } from '../database/db';

export const NoteRepository = {
  async create(note) {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT INTO notes (id, title, content, date) VALUES (?, ?, ?, ?)',
      [note.id, note.title, note.content || '', note.date]
    );
    return note;
  },

  async getAll() {
    const db = await getDatabase();
    const rows = await db.getAllAsync('SELECT * FROM notes ORDER BY rowid DESC');
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content || '',
      date: row.date,
    }));
  },

  async update(id, updates) {
    const db = await getDatabase();
    const fields = [];
    const values = [];
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.content !== undefined) {
      fields.push('content = ?');
      values.push(updates.content);
    }
    if (updates.date !== undefined) {
      fields.push('date = ?');
      values.push(updates.date);
    }
    if (fields.length > 0) {
      values.push(id);
      await db.runAsync(`UPDATE notes SET ${fields.join(', ')} WHERE id = ?`, values);
    }
  },

  async delete(id) {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
  },
};
