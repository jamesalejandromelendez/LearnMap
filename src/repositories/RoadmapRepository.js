import { getDatabase } from '../database/db';

export const RoadmapRepository = {
  async create(roadmap) {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT INTO roadmaps (id, topic, title, description) VALUES (?, ?, ?, ?)',
      [roadmap.id, roadmap.topic || '', roadmap.title, roadmap.subtitle || '']
    );
    if (roadmap.milestones && roadmap.milestones.length > 0) {
      for (let i = 0; i < roadmap.milestones.length; i++) {
        const m = roadmap.milestones[i];
        await db.runAsync(
          'INSERT INTO milestones (id, roadmap_id, label, order_index, key_concepts) VALUES (?, ?, ?, ?, ?)',
          [
            `ms-${roadmap.id}-${i}`,
            roadmap.id,
            m.label,
            i,
            JSON.stringify(m.keyConcepts || []),
          ]
        );
      }
    }
    return roadmap;
  },

  async getAll() {
    const db = await getDatabase();
    const rows = await db.getAllAsync(
      'SELECT * FROM roadmaps ORDER BY rowid DESC'
    );
    const roadmaps = [];
    for (const row of rows) {
      const milestones = await db.getAllAsync(
        'SELECT * FROM milestones WHERE roadmap_id = ? ORDER BY order_index ASC',
        [row.id]
      );
      roadmaps.push({
        id: row.id,
        title: row.title,
        subtitle: row.description || '',
        topic: row.topic || '',
        tags: [row.topic || 'General', 'IA'],
        progress: 0,
        modules: milestones.length,
        milestones: milestones.map((m) => ({
          label: m.label,
          status: 'pending',
          keyConcepts: m.key_concepts ? JSON.parse(m.key_concepts) : [],
        })),
      });
    }
    return roadmaps;
  },

  async delete(id) {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM milestones WHERE roadmap_id = ?', [id]);
    await db.runAsync('DELETE FROM roadmaps WHERE id = ?', [id]);
  },
};
