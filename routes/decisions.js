const express = require('express');
const router = express.Router();
const { db, recordHistory } = require('../database/database');

const VALID_STATUSES = ['Proposed', 'Accepted', 'Rejected', 'Superseded'];

function getDecisionWithOptions(decisionId) {
  const decision = db.prepare('SELECT * FROM architecture_decisions WHERE id = ?').get(decisionId);
  if (!decision) return null;
  const options = db
    .prepare('SELECT * FROM decision_options WHERE decision_id = ? ORDER BY id ASC')
    .all(decisionId);
  return { ...decision, options };
}

router.get('/', (req, res) => {
  const concernId = req.query.concern_id ? Number(req.query.concern_id) : null;
  const rows = concernId
    ? db.prepare('SELECT * FROM architecture_decisions WHERE concern_id = ? ORDER BY created_at DESC, id DESC').all(concernId)
    : db
        .prepare(
          `
          SELECT ad.*, c.name AS concern_name
          FROM architecture_decisions ad
          JOIN concerns c ON c.id = ad.concern_id
          ORDER BY ad.created_at DESC, ad.id DESC
          `
        )
        .all();

  const optionRows = db.prepare('SELECT * FROM decision_options ORDER BY id ASC').all();
  const optMap = {};
  for (const o of optionRows) {
    if (!optMap[o.decision_id]) optMap[o.decision_id] = [];
    optMap[o.decision_id].push(o);
  }

  res.json(rows.map((r) => ({ ...r, options: optMap[r.id] || [] })));
});

router.post('/', (req, res) => {
  const concernId = Number(req.body.concern_id);
  const concern = db.prepare('SELECT id, name FROM concerns WHERE id = ?').get(concernId);
  if (!concern) {
    return res.status(404).json({ error: 'Concern not found.' });
  }

  const title = String(req.body.title || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Decision title is required.' });
  }

  const status = VALID_STATUSES.includes(req.body.status) ? req.body.status : 'Proposed';
  const options = Array.isArray(req.body.options) ? req.body.options : [];
  const optionsText =
    req.body.options_considered !== undefined
      ? String(req.body.options_considered).trim()
      : options.map((o) => o.option_title).filter(Boolean).join('; ');

  const createTx = db.transaction(() => {
    const info = db
      .prepare(
        `
        INSERT INTO architecture_decisions (
          concern_id, title, context, options_considered, selected_option,
          reasoning, consequences, status, decision_date, participants
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
      )
      .run(
        concernId,
        title,
        String(req.body.context || '').trim(),
        optionsText,
        String(req.body.selected_option || '').trim(),
        String(req.body.reasoning || '').trim(),
        String(req.body.consequences || '').trim(),
        status,
        String(req.body.decision_date || new Date().toISOString().slice(0, 10)).trim(),
        String(req.body.participants || '').trim()
      );

    const decisionId = info.lastInsertRowid;
    const insertOpt = db.prepare(
      'INSERT INTO decision_options (decision_id, option_title, pros, cons, is_selected) VALUES (?, ?, ?, ?, ?)'
    );
    for (const opt of options) {
      const optTitle = String(opt.option_title || '').trim();
      if (optTitle) {
        insertOpt.run(
          decisionId,
          optTitle,
          String(opt.pros || '').trim(),
          String(opt.cons || '').trim(),
          opt.is_selected ? 1 : 0
        );
      }
    }

    db.prepare('UPDATE concerns SET updated_at = datetime(\'now\') WHERE id = ?').run(concernId);
    recordHistory({
      concernId,
      eventType: 'DECISION_RECORDED',
      entityType: 'decision',
      entityId: decisionId,
      summary: `Recorded decision "${title}" (${status}).`,
      newValue: String(req.body.selected_option || '').slice(0, 200)
    });

    return decisionId;
  });

  const decisionId = createTx();
  res.status(201).json(getDecisionWithOptions(decisionId));
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM architecture_decisions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Decision not found.' });
  }

  const title = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
  if (!title) {
    return res.status(400).json({ error: 'Decision title cannot be empty.' });
  }

  const status = req.body.status !== undefined && VALID_STATUSES.includes(req.body.status)
    ? req.body.status
    : existing.status;
  const options = Array.isArray(req.body.options) ? req.body.options : null;
  const optionsText =
    req.body.options_considered !== undefined
      ? String(req.body.options_considered).trim()
      : options
        ? options.map((o) => o.option_title).filter(Boolean).join('; ')
        : existing.options_considered;

  const updateTx = db.transaction(() => {
    db.prepare(
      `
      UPDATE architecture_decisions SET
        title = ?,
        context = ?,
        options_considered = ?,
        selected_option = ?,
        reasoning = ?,
        consequences = ?,
        status = ?,
        decision_date = ?,
        participants = ?,
        updated_at = datetime('now')
      WHERE id = ?
      `
    ).run(
      title,
      req.body.context !== undefined ? String(req.body.context).trim() : existing.context,
      optionsText,
      req.body.selected_option !== undefined ? String(req.body.selected_option).trim() : existing.selected_option,
      req.body.reasoning !== undefined ? String(req.body.reasoning).trim() : existing.reasoning,
      req.body.consequences !== undefined ? String(req.body.consequences).trim() : existing.consequences,
      status,
      req.body.decision_date !== undefined ? String(req.body.decision_date).trim() : existing.decision_date,
      req.body.participants !== undefined ? String(req.body.participants).trim() : existing.participants,
      id
    );

    if (options !== null) {
      db.prepare('DELETE FROM decision_options WHERE decision_id = ?').run(id);
      const insertOpt = db.prepare(
        'INSERT INTO decision_options (decision_id, option_title, pros, cons, is_selected) VALUES (?, ?, ?, ?, ?)'
      );
      for (const opt of options) {
        const optTitle = String(opt.option_title || '').trim();
        if (optTitle) {
          insertOpt.run(
            id,
            optTitle,
            String(opt.pros || '').trim(),
            String(opt.cons || '').trim(),
            opt.is_selected ? 1 : 0
          );
        }
      }
    }

    db.prepare('UPDATE concerns SET updated_at = datetime(\'now\') WHERE id = ?').run(existing.concern_id);
    recordHistory({
      concernId: existing.concern_id,
      eventType: 'DECISION_UPDATED',
      entityType: 'decision',
      entityId: id,
      summary: `Updated decision "${title}" (${existing.status} -> ${status}).`,
      previousValue: `${existing.status}: ${existing.selected_option}`.slice(0, 200),
      newValue: `${status}: ${req.body.selected_option !== undefined ? req.body.selected_option : existing.selected_option}`.slice(0, 200)
    });
  });

  updateTx();
  res.json(getDecisionWithOptions(id));
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM architecture_decisions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Decision not found.' });
  }

  db.prepare('DELETE FROM architecture_decisions WHERE id = ?').run(id);
  db.prepare('UPDATE concerns SET updated_at = datetime(\'now\') WHERE id = ?').run(existing.concern_id);
  recordHistory({
    concernId: existing.concern_id,
    eventType: 'DECISION_DELETED',
    entityType: 'decision',
    entityId: id,
    summary: `Deleted decision "${existing.title}".`
  });

  res.json({ deleted: true, id });
});

module.exports = router;
