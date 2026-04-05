const db = require('../config/db');

const Transaction = {
  // ── CREATE ────────────────────────────────────────
  create({ user_id, amount, type, category, date, notes = null }) {
    const stmt = db.prepare(`
      INSERT INTO transactions (user_id, amount, type, category, date, notes)
      VALUES (@user_id, @amount, @type, @category, @date, @notes)
    `);
    const result = stmt.run({ user_id, amount, type, category, date, notes });
    return this.findById(result.lastInsertRowid);
  },

  // ── READ ──────────────────────────────────────────
  findById(id) {
    return db
      .prepare(`SELECT * FROM transactions WHERE id = ? AND is_deleted = 0`)
      .get(id);
  },

  findAll({ user_id, type, category, date_from, date_to, page = 1, limit = 20 } = {}) {
    // Build WHERE clauses dynamically based on filters provided
    const conditions = ['is_deleted = 0'];
    const params = {};

    if (user_id) {
      conditions.push('user_id = @user_id');
      params.user_id = user_id;
    }
    if (type) {
      conditions.push('type = @type');
      params.type = type;
    }
    if (category) {
      conditions.push('category = @category');
      params.category = category;
    }
    if (date_from) {
      conditions.push('date >= @date_from');
      params.date_from = date_from;
    }
    if (date_to) {
      conditions.push('date <= @date_to');
      params.date_to = date_to;
    }

    const where = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    const rows = db
      .prepare(`SELECT * FROM transactions
                WHERE ${where}
                ORDER BY date DESC, created_at DESC
                LIMIT @limit OFFSET @offset`)
      .all({ ...params, limit, offset });

    const { total } = db
      .prepare(`SELECT COUNT(*) as total FROM transactions WHERE ${where}`)
      .get(params);

    return { rows, total, page, limit };
  },

  // ── UPDATE ────────────────────────────────────────
  update(id, fields) {
    const allowed = ['amount', 'type', 'category', 'date', 'notes'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));

    if (keys.length === 0) return this.findById(id);

    const setClause = keys
      .map((k) => `${k} = @${k}`)
      .join(', ');

    db.prepare(`
      UPDATE transactions
      SET ${setClause}, updated_at = datetime('now')
      WHERE id = @id AND is_deleted = 0
    `).run({ ...fields, id });

    return this.findById(id);
  },

  // ── DELETE (soft) ─────────────────────────────────
  softDelete(id) {
    const result = db.prepare(`
      UPDATE transactions
      SET is_deleted = 1, updated_at = datetime('now')
      WHERE id = ? AND is_deleted = 0
    `).run(id);
    return result.changes > 0;
  },

  // ── DASHBOARD QUERIES ─────────────────────────────
  getSummary({ user_id } = {}) {
    const condition = user_id ? 'AND user_id = @user_id' : '';
    const params = user_id ? { user_id } : {};

    const totals = db.prepare(`
      SELECT
        SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses,
        SUM(CASE WHEN type = 'income'  THEN amount
                 WHEN type = 'expense' THEN -amount ELSE 0 END) AS net_balance,
        COUNT(*) AS total_transactions
      FROM transactions
      WHERE is_deleted = 0 ${condition}
    `).get(params);

    return totals;
  },

  getCategoryTotals({ user_id } = {}) {
    const condition = user_id ? 'AND user_id = @user_id' : '';
    const params = user_id ? { user_id } : {};

    return db.prepare(`
      SELECT
        category,
        type,
        SUM(amount)  AS total,
        COUNT(*)     AS count
      FROM transactions
      WHERE is_deleted = 0 ${condition}
      GROUP BY category, type
      ORDER BY total DESC
    `).all(params);
  },

  getMonthlyTrends({ user_id, months = 6 } = {}) {
    const condition = user_id ? 'AND user_id = @user_id' : '';
    const params = user_id ? { user_id, months } : { months };

    return db.prepare(`
      SELECT
        strftime('%Y-%m', date) AS month,
        SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
      FROM transactions
      WHERE is_deleted = 0
        AND date >= date('now', '-' || @months || ' months')
        ${condition}
      GROUP BY month
      ORDER BY month ASC
    `).all(params);
  },

  getRecentActivity({ user_id, limit = 5 } = {}) {
    const condition = user_id ? 'AND user_id = @user_id' : '';
    const params = user_id ? { user_id, limit } : { limit };

    return db.prepare(`
      SELECT t.*, u.name AS user_name
      FROM transactions t
      JOIN users u ON t.user_id = u.id
      WHERE t.is_deleted = 0 ${condition}
      ORDER BY t.created_at DESC
      LIMIT @limit
    `).all(params);
  },
};

module.exports = Transaction;