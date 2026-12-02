const express = require('express');
const router = express.Router();
const { db, SECTIONS, syncQuestionToExistingConcerns } = require('../database/database');

function fetchAllQuestions() {
  const questions = db
    .prepare('SELECT * FROM questions ORDER BY display_order ASC, id ASC')
    .all();

  const options = db
    .prepare('SELECT * FROM question_options ORDER BY display_order ASC, id ASC')
    .all();
  const optionsMap = {};
  for (const o of options) {
    if (!optionsMap[o.question_id]) optionsMap[o.question_id] = [];
    optionsMap[o.question_id].push(o);
  }

  const catLinks = db
    .prepare(
      `
      SELECT qc.question_id, cc.id AS category_id, cc.name AS category_name
      FROM question_categories qc
      JOIN concern_categories cc ON cc.id = qc.category_id
      `
    )
    .all();
  const catMap = {};
  for (const cl of catLinks) {
    if (!catMap[cl.question_id]) catMap[cl.question_id] = [];
    catMap[cl.question_id].push({ id: cl.category_id, name: cl.category_name });
  }

  return questions.map((q) => ({
    ...q,
    required: Boolean(q.required),
    is_active: Boolean(q.is_active),
    options: optionsMap[q.id] || [],
    applicable_categories: catMap[q.id] || []
  }));
}

router.get('/', (req, res) => {
  res.json({
    sections: SECTIONS,
    questions: fetchAllQuestions()
  });
});

router.post('/', (req, res) => {
  const {
    code = '',
    section,
    question_text,
    input_type,
    required = true,
    help_description = '',
    options = [],
    category_ids = []
  } = req.body;

  if (!question_text || !question_text.trim()) {
    return res.status(400).json({ error: 'Question text is required.' });
  }
  if (!SECTIONS.some((s) => s.key === section)) {
    return res.status(400).json({ error: 'Valid section is required.' });
  }
  if (!['single_line', 'multi_line', 'single_select', 'multi_select', 'yes_no_not_decided'].includes(input_type)) {
    return res.status(400).json({ error: 'Invalid input_type.' });
  }

  const createTx = db.transaction(() => {
    const maxOrderRow = db.prepare('SELECT COALESCE(MAX(display_order), 0) AS max_order FROM questions').get();
    const nextOrder = (req.body.display_order !== undefined ? Number(req.body.display_order) : maxOrderRow.max_order + 1);
    const autoCode = code.trim() || `Q${String(nextOrder).padStart(2, '0')}`;

    const info = db
      .prepare(
        `
        INSERT INTO questions (
          code, section, question_text, input_type, required, display_order, help_description, is_active, version
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)
        `
      )
      .run(
        autoCode,
        section,
        question_text.trim(),
        input_type,
        required ? 1 : 0,
        nextOrder,
        help_description.trim()
      );

    const questionId = info.lastInsertRowid;

    if ((input_type === 'single_select' || input_type === 'multi_select') && Array.isArray(options)) {
      const insertOpt = db.prepare(
        `
        INSERT INTO question_options (question_id, option_value, option_label, display_order, suggests_classification)
        VALUES (?, ?, ?, ?, ?)
        `
      );
      options.forEach((opt, idx) => {
        const val = typeof opt === 'string' ? opt.trim() : String(opt.option_value || opt.option_label || '').trim();
        const label = typeof opt === 'string' ? opt.trim() : String(opt.option_label || opt.option_value || '').trim();
        const suggests = typeof opt === 'object' && opt.suggests_classification ? String(opt.suggests_classification) : '';
        if (val) {
          insertOpt.run(questionId, val, label || val, idx + 1, suggests);
        }
      });
    }

    if (Array.isArray(category_ids) && category_ids.length > 0) {
      const insertCat = db.prepare('INSERT INTO question_categories (question_id, category_id) VALUES (?, ?)');
      for (const catId of category_ids) {
        insertCat.run(questionId, Number(catId));
      }
    }

    syncQuestionToExistingConcerns(questionId);
    return questionId;
  });

  const newId = createTx();
  const created = fetchAllQuestions().find((q) => q.id === newId);
  res.status(201).json(created);
});

router.put('/reorder', (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (items.length === 0) {
    return res.status(400).json({ error: 'items array is required.' });
  }

  const reorderTx = db.transaction(() => {
    const stmt = db.prepare('UPDATE questions SET display_order = ?, updated_at = datetime(\'now\') WHERE id = ?');
    for (const item of items) {
      stmt.run(Number(item.display_order), Number(item.id));
    }
  });

  reorderTx();
  res.json({ ok: true });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Question not found.' });
  }

  const question_text =
    req.body.question_text !== undefined ? String(req.body.question_text).trim() : existing.question_text;
  const section = req.body.section !== undefined ? req.body.section : existing.section;
  const input_type = req.body.input_type !== undefined ? req.body.input_type : existing.input_type;
  const required = req.body.required !== undefined ? (req.body.required ? 1 : 0) : existing.required;
  const display_order =
    req.body.display_order !== undefined ? Number(req.body.display_order) : existing.display_order;
  const help_description =
    req.body.help_description !== undefined ? String(req.body.help_description).trim() : existing.help_description;
  const is_active = req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : existing.is_active;
  const code = req.body.code !== undefined ? String(req.body.code).trim() : existing.code;

  if (!question_text) {
    return res.status(400).json({ error: 'Question text cannot be empty.' });
  }

  const textChanged = question_text !== existing.question_text;
  const nextVersion = textChanged ? existing.version + 1 : existing.version;

  const updateTx = db.transaction(() => {
    // Preserve historical concern_answers.question_text_snapshot & answer_value untouched!
    db.prepare(
      `
      UPDATE questions SET
        code = ?,
        section = ?,
        question_text = ?,
        input_type = ?,
        required = ?,
        display_order = ?,
        help_description = ?,
        is_active = ?,
        version = ?,
        updated_at = datetime('now')
      WHERE id = ?
      `
    ).run(code, section, question_text, input_type, required, display_order, help_description, is_active, nextVersion, id);

    if (Array.isArray(req.body.options)) {
      db.prepare('DELETE FROM question_options WHERE question_id = ?').run(id);
      if (input_type === 'single_select' || input_type === 'multi_select') {
        const insertOpt = db.prepare(
          `
          INSERT INTO question_options (question_id, option_value, option_label, display_order, suggests_classification)
          VALUES (?, ?, ?, ?, ?)
          `
        );
        req.body.options.forEach((opt, idx) => {
          const val = typeof opt === 'string' ? opt.trim() : String(opt.option_value || opt.option_label || '').trim();
          const label = typeof opt === 'string' ? opt.trim() : String(opt.option_label || opt.option_value || '').trim();
          const suggests = typeof opt === 'object' && opt.suggests_classification ? String(opt.suggests_classification) : '';
          if (val) {
            insertOpt.run(id, val, label || val, idx + 1, suggests);
          }
        });
      }
    }

    if (Array.isArray(req.body.category_ids)) {
      db.prepare('DELETE FROM question_categories WHERE question_id = ?').run(id);
      const insertCat = db.prepare('INSERT INTO question_categories (question_id, category_id) VALUES (?, ?)');
      for (const catId of req.body.category_ids) {
        insertCat.run(id, Number(catId));
      }
    }

    if (is_active) {
      syncQuestionToExistingConcerns(id);
    }
  });

  updateTx();
  const updated = fetchAllQuestions().find((q) => q.id === id);
  res.json(updated);
});

router.patch('/:id/toggle', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Question not found.' });
  }
  const nextActive = existing.is_active ? 0 : 1;
  db.prepare('UPDATE questions SET is_active = ?, updated_at = datetime(\'now\') WHERE id = ?').run(nextActive, id);
  if (nextActive) {
    syncQuestionToExistingConcerns(id);
  }
  res.json({ id, is_active: Boolean(nextActive) });
});

module.exports = router;
