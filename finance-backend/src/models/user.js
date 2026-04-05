const db = require('../config/db');

const User = {
  create({ name, email, password, role = 'viewer' }) {
    const stmt = db.prepare(`
      INSERT INTO users (name, email, password, role, status)
      VALUES (@name, @email, @password, @role, 'active')
    `);
    const result = stmt.run({ name, email, password, role });
    return this.findById(result.lastInsertRowid);
  },
  findById(id) {
    return db
      .prepare(`SELECT id, name, email, role, status, created_at, updated_at
                FROM users WHERE id = ?`)
      .get(id);
  },

  findByEmail(email) {
    return db
      .prepare(`SELECT * FROM users WHERE email = ?`)
      .get(email);
  },

  findAll({ page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const rows = db
      .prepare(`SELECT id, name, email, role, status, created_at, updated_at
                FROM users
                ORDER BY created_at DESC
                LIMIT ? OFFSET ?`)
      .all(limit, offset);

    const { total } = db
      .prepare(`SELECT COUNT(*) as total FROM users`)
      .get();

    return { rows, total, page, limit };
  },

  update(id, fields) {
    const allowed = ['name', 'email', 'role', 'status'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));

    if (keys.length === 0) return this.findById(id);

    const setClause = keys
      .map((k) => `${k} = @${k}`)
      .join(', ');

    db.prepare(`
      UPDATE users
      SET ${setClause}, updated_at = datetime('now')
      WHERE id = @id
    `).run({ ...fields, id });

    return this.findById(id);
  },

  updatePassword(id, hashedPassword) {
    db.prepare(`
      UPDATE users
      SET password = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(hashedPassword, id);
  },

  delete(id) {
    const result = db
      .prepare(`DELETE FROM users WHERE id = ?`)
      .run(id);
    return result.changes > 0;
  },

  emailExists(email, excludeId = null) {
    const query = excludeId
      ? `SELECT id FROM users WHERE email = ? AND id != ?`
      : `SELECT id FROM users WHERE email = ?`;

    const args = excludeId ? [email, excludeId] : [email];
    return !!db.prepare(query).get(...args);
  },
};

module.exports = User;