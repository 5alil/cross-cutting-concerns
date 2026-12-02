const express = require('express');
const router = express.Router();
const {
  db,
  SECTIONS,
  syncQuestionsForConcern,
  recordHistory
} = require('../database/database');
const { analyzeClassification, CLASSIFICATION_TYPES } = require('../services/classificationAnalyzer');
const { getEaRecommendation } = require('../services/eaRecommendations');

function getConcernSummaryRows(filters = {}) {
  const concerns = db
    .prepare(
      `
      SELECT
        c.*,
        cat.name AS category_name
      FROM concerns c
      JOIN concern_categories cat ON cat.id = c.category_id
      ORDER BY c.updated_at DESC, c.name ASC
      `
    )
    .all();

  const classRows = db
    .prepare('SELECT concern_id, classification_type, is_primary FROM concern_classifications ORDER BY is_primary DESC')
    .all();
  const classMap = {};
  for (const r of classRows) {
    if (!classMap[r.concern_id]) classMap[r.concern_id] = [];
    classMap[r.concern_id].push(r);
  }

  const answerStats = db
    .prepare(
      `
      SELECT
        ca.concern_id,
        COUNT(*) AS total_questions,
        SUM(CASE WHEN ca.answer_status = 'Answered' THEN 1 ELSE 0 END) AS answered_count,
        SUM(CASE WHEN ca.answer_status = 'Not Applicable' THEN 1 ELSE 0 END) AS na_count,
        SUM(CASE WHEN ca.answer_status = 'Not Decided' THEN 1 ELSE 0 END) AS not_decided_count,
        SUM(
          CASE WHEN q.required = 1 AND ca.answer_status IN ('Not Answered', 'Not Decided')
          THEN 1 ELSE 0 END
        ) AS unresolved_required_count
      FROM concern_answers ca
      JOIN questions q ON q.id = ca.question_id
      WHERE q.is_active = 1
      GROUP BY ca.concern_id
      `
    )
    .all();
  const statsMap = {};
  for (const s of answerStats) statsMap[s.concern_id] = s;

  const decisionStats = db
    .prepare(
      `
      SELECT
        concern_id,
        COUNT(*) AS total_decisions,
        SUM(CASE WHEN status = 'Accepted' THEN 1 ELSE 0 END) AS accepted_decisions,
        SUM(CASE WHEN status = 'Proposed' THEN 1 ELSE 0 END) AS proposed_decisions
      FROM architecture_decisions
      GROUP BY concern_id
      `
    )
    .all();
  const decMap = {};
  for (const d of decisionStats) decMap[d.concern_id] = d;

  const depStats = db
    .prepare('SELECT source_concern_id AS concern_id, COUNT(*) AS dep_count FROM dependencies GROUP BY source_concern_id')
    .all();
  const depMap = {};
  for (const d of depStats) depMap[d.concern_id] = d.dep_count;

  let rows = concerns.map((c) => {
    const st = statsMap[c.id] || {
      total_questions: 0,
      answered_count: 0,
      na_count: 0,
      not_decided_count: 0,
      unresolved_required_count: 0
    };
    const dec = decMap[c.id] || { total_decisions: 0, accepted_decisions: 0, proposed_decisions: 0 };
    const classifications = classMap[c.id] || [];
    const eaRec = getEaRecommendation(c.name);
    return {
      ...c,
      classification_confirmed: Boolean(c.classification_confirmed),
      classifications,
      ea_recommended_types: eaRec ? eaRec.types : [],
      total_questions: st.total_questions,
      answered_count: st.answered_count,
      na_count: st.na_count,
      not_decided_count: st.not_decided_count,
      unresolved_required_count: st.unresolved_required_count,
      total_decisions: dec.total_decisions,
      accepted_decisions: dec.accepted_decisions,
      proposed_decisions: dec.proposed_decisions,
      dependency_count: depMap[c.id] || 0
    };
  });

  if (filters.search) {
    const q = filters.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category_name.toLowerCase().includes(q)
    );
  }
  if (filters.category) {
    rows = rows.filter((r) => String(r.category_id) === String(filters.category) || r.category_name === filters.category);
  }
  if (filters.status) {
    rows = rows.filter((r) => r.status === filters.status);
  }
  if (filters.classification) {
    if (filters.classification === 'Unclassified') {
      rows = rows.filter((r) => !r.classification_confirmed || r.classifications.length === 0);
    } else {
      rows = rows.filter(
        (r) => r.classification_confirmed && r.classifications.some((cl) => cl.classification_type === filters.classification)
      );
    }
  }

  return rows;
}

router.get('/dashboard', (req, res) => {
  const rows = getConcernSummaryRows();
  const totalConcerns = rows.length;
  const underDiscussion = rows.filter((r) => r.status === 'Under Discussion').length;
  const classifiedCount = rows.filter((r) => r.classification_confirmed).length;
  const incompleteAnswersCount = rows.filter((r) => r.unresolved_required_count > 0).length;
  const fullyAssessedCount = rows.filter(
    (r) => r.total_questions > 0 && r.unresolved_required_count === 0
  ).length;
  const awaitingDecisionsCount = rows.filter(
    (r) => r.status === 'Awaiting Decisions' || r.proposed_decisions > 0
  ).length;
  const pendingArchitecturalDecisions = db
    .prepare("SELECT COUNT(*) AS count FROM architecture_decisions WHERE status = 'Proposed'")
    .get().count;

  const groupedByClassification = {
    'Shared Library / SDK': [],
    'Platform Service': [],
    'Infrastructure Service': [],
    'Application / Module-Level': [],
    Unclassified: []
  };

  for (const r of rows) {
    if (!r.classification_confirmed || r.classifications.length === 0) {
      groupedByClassification.Unclassified.push(r);
    } else {
      for (const cl of r.classifications) {
        if (groupedByClassification[cl.classification_type]) {
          groupedByClassification[cl.classification_type].push(r);
        }
      }
    }
  }

  const categories = db.prepare('SELECT * FROM concern_categories ORDER BY display_order ASC').all();

  res.json({
    metrics: {
      totalConcerns,
      underDiscussion,
      classifiedCount,
      incompleteAnswersCount,
      fullyAssessedCount,
      awaitingDecisionsCount,
      pendingArchitecturalDecisions,
      platformServicesCount: groupedByClassification['Platform Service'].length,
      infrastructureServicesCount: groupedByClassification['Infrastructure Service'].length,
      sharedLibrariesCount: groupedByClassification['Shared Library / SDK'].length,
      applicationLevelCount: groupedByClassification['Application / Module-Level'].length
    },
    groupedByClassification,
    categories,
    recentConcerns: rows.slice(0, 6)
  });
});

router.get('/', (req, res) => {
  const rows = getConcernSummaryRows({
    search: req.query.search,
    category: req.query.category,
    status: req.query.status,
    classification: req.query.classification
  });
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const concern = db
    .prepare(
      `
      SELECT c.*, cat.name AS category_name
      FROM concerns c
      JOIN concern_categories cat ON cat.id = c.category_id
      WHERE c.id = ?
      `
    )
    .get(id);

  if (!concern) {
    return res.status(404).json({ error: 'Concern not found' });
  }

  // Ensure any newly active applicable questions are attached
  syncQuestionsForConcern(id);

  const classifications = db
    .prepare('SELECT * FROM concern_classifications WHERE concern_id = ? ORDER BY is_primary DESC, id ASC')
    .all(id);

  const answers = db
    .prepare(
      `
      SELECT
        ca.id AS answer_id,
        ca.concern_id,
        ca.question_id,
        ca.question_text_snapshot,
        ca.question_version,
        ca.answer_status,
        ca.answer_value,
        ca.notes,
        ca.answered_by,
        ca.updated_at AS answer_updated_at,
        q.code,
        q.section,
        q.question_text,
        q.input_type,
        q.required,
        q.display_order,
        q.help_description,
        q.is_active
      FROM concern_answers ca
      JOIN questions q ON q.id = ca.question_id
      WHERE ca.concern_id = ? AND q.is_active = 1
      ORDER BY q.display_order ASC, q.id ASC
      `
    )
    .all(id);

  const optionRows = db
    .prepare('SELECT * FROM question_options ORDER BY display_order ASC, id ASC')
    .all();
  const optionsByQ = {};
  for (const o of optionRows) {
    if (!optionsByQ[o.question_id]) optionsByQ[o.question_id] = [];
    optionsByQ[o.question_id].push(o);
  }

  const enrichedAnswers = answers.map((a) => ({
    ...a,
    required: Boolean(a.required),
    options: optionsByQ[a.question_id] || []
  }));

  const sectionNotesRows = db
    .prepare('SELECT section_key, notes, updated_at FROM section_notes WHERE concern_id = ?')
    .all(id);
  const sectionNotes = {};
  for (const sn of sectionNotesRows) {
    sectionNotes[sn.section_key] = sn.notes;
  }

  const sectionSummaries = SECTIONS.map((sec) => {
    const secAns = enrichedAnswers.filter((a) => a.section === sec.key);
    const completed = secAns.filter((a) => a.answer_status === 'Answered' || a.answer_status === 'Not Applicable').length;
    const unresolvedReq = secAns.filter(
      (a) => a.required && (a.answer_status === 'Not Answered' || a.answer_status === 'Not Decided')
    ).length;
    return {
      ...sec,
      total: secAns.length,
      completed,
      unresolvedRequired: unresolvedReq,
      notes: sectionNotes[sec.key] || ''
    };
  });

  const dependencies = db
    .prepare(
      `
      SELECT d.*, tc.name AS target_concern_name, tc.status AS target_concern_status
      FROM dependencies d
      LEFT JOIN concerns tc ON tc.id = d.target_concern_id
      WHERE d.source_concern_id = ?
      ORDER BY d.is_mandatory DESC, d.target_name ASC
      `
    )
    .all(id);

  const dependents = db
    .prepare(
      `
      SELECT d.*, sc.name AS source_concern_name, sc.status AS source_concern_status
      FROM dependencies d
      JOIN concerns sc ON sc.id = d.source_concern_id
      WHERE d.target_concern_id = ?
      ORDER BY sc.name ASC
      `
    )
    .all(id);

  const decisions = db
    .prepare('SELECT * FROM architecture_decisions WHERE concern_id = ? ORDER BY created_at DESC, id DESC')
    .all(id);
  const decOptionRows = db
    .prepare(
      `
      SELECT do.*
      FROM decision_options do
      JOIN architecture_decisions ad ON ad.id = do.decision_id
      WHERE ad.concern_id = ?
      ORDER BY do.id ASC
      `
    )
    .all(id);
  const decOptMap = {};
  for (const o of decOptionRows) {
    if (!decOptMap[o.decision_id]) decOptMap[o.decision_id] = [];
    decOptMap[o.decision_id].push(o);
  }
  const enrichedDecisions = decisions.map((d) => ({
    ...d,
    options: decOptMap[d.id] || []
  }));

  const history = db
    .prepare('SELECT * FROM assessment_history WHERE concern_id = ? ORDER BY created_at DESC, id DESC LIMIT 50')
    .all(id);

  const classificationAnalysis = analyzeClassification(enrichedAnswers);
  const eaRecommendation = getEaRecommendation(concern.name);

  const totalQuestions = enrichedAnswers.length;
  const answeredCount = enrichedAnswers.filter((a) => a.answer_status === 'Answered').length;
  const naCount = enrichedAnswers.filter((a) => a.answer_status === 'Not Applicable').length;
  const notDecidedCount = enrichedAnswers.filter((a) => a.answer_status === 'Not Decided').length;
  const unresolvedRequired = enrichedAnswers.filter(
    (a) => a.required && (a.answer_status === 'Not Answered' || a.answer_status === 'Not Decided')
  );

  res.json({
    ...concern,
    classification_confirmed: Boolean(concern.classification_confirmed),
    classifications,
    sections: sectionSummaries,
    answers: enrichedAnswers,
    dependencies,
    dependents,
    decisions: enrichedDecisions,
    history,
    classificationAnalysis,
    eaRecommendation,
    progress: {
      total: totalQuestions,
      answered: answeredCount,
      notApplicable: naCount,
      notDecided: notDecidedCount,
      notAnswered: totalQuestions - answeredCount - naCount - notDecidedCount,
      unresolvedRequiredCount: unresolvedRequired.length,
      unresolvedRequiredCodes: unresolvedRequired.map((q) => q.code)
    }
  });
});

router.post('/', (req, res) => {
  const { name, description = '', category_id, workshop_notes = '' } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Concern name is required.' });
  }
  if (!category_id) {
    return res.status(400).json({ error: 'Category is required.' });
  }

  const trimmedName = name.trim();
  const duplicate = db.prepare('SELECT id FROM concerns WHERE LOWER(name) = LOWER(?)').get(trimmedName);
  if (duplicate) {
    return res.status(409).json({ error: `A concern named "${trimmedName}" already exists.` });
  }

  const createTx = db.transaction(() => {
    const info = db
      .prepare(
        `
        INSERT INTO concerns (name, description, category_id, status, workshop_notes)
        VALUES (?, ?, ?, 'Draft', ?)
        `
      )
      .run(trimmedName, description.trim(), Number(category_id), workshop_notes.trim());

    const concernId = info.lastInsertRowid;
    syncQuestionsForConcern(concernId);
    recordHistory({
      concernId,
      eventType: 'CONCERN_CREATED',
      entityType: 'concern',
      entityId: concernId,
      summary: `Created concern "${trimmedName}" and assigned active assessment questionnaire.`
    });
    return concernId;
  });

  const newId = createTx();
  const created = db.prepare('SELECT * FROM concerns WHERE id = ?').get(newId);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM concerns WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Concern not found.' });
  }

  const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
  const description = req.body.description !== undefined ? String(req.body.description).trim() : existing.description;
  const category_id = req.body.category_id !== undefined ? Number(req.body.category_id) : existing.category_id;
  const status = req.body.status !== undefined ? req.body.status : existing.status;
  const workshop_notes =
    req.body.workshop_notes !== undefined ? String(req.body.workshop_notes) : existing.workshop_notes;

  if (!name) {
    return res.status(400).json({ error: 'Concern name cannot be empty.' });
  }

  const nameConflict = db
    .prepare('SELECT id FROM concerns WHERE LOWER(name) = LOWER(?) AND id != ?')
    .get(name, id);
  if (nameConflict) {
    return res.status(409).json({ error: `Another concern named "${name}" already exists.` });
  }

  if (status === 'Approved') {
    const unresolved = db
      .prepare(
        `
        SELECT q.code, q.question_text, ca.answer_status
        FROM concern_answers ca
        JOIN questions q ON q.id = ca.question_id
        WHERE ca.concern_id = ?
          AND q.is_active = 1
          AND q.required = 1
          AND ca.answer_status IN ('Not Answered', 'Not Decided')
        ORDER BY q.display_order ASC
        `
      )
      .all(id);

    if (unresolved.length > 0) {
      return res.status(400).json({
        error: `Cannot mark concern as Approved while ${unresolved.length} mandatory question(s) remain unanswered or undecided.`,
        blockingQuestions: unresolved.slice(0, 10)
      });
    }

    if (!existing.classification_confirmed) {
      return res.status(400).json({
        error: 'Cannot mark concern as Approved until the architectural classification has been explicitly confirmed.'
      });
    }
  }

  const updateTx = db.transaction(() => {
    db.prepare(
      `
      UPDATE concerns
      SET name = ?, description = ?, category_id = ?, status = ?, workshop_notes = ?, updated_at = datetime('now')
      WHERE id = ?
      `
    ).run(name, description, category_id, status, workshop_notes, id);

    if (category_id !== existing.category_id) {
      syncQuestionsForConcern(id);
    }

    if (status !== existing.status) {
      recordHistory({
        concernId: id,
        eventType: 'STATUS_CHANGED',
        entityType: 'concern',
        entityId: id,
        summary: `Status changed from "${existing.status}" to "${status}".`,
        previousValue: existing.status,
        newValue: status
      });
    }
  });

  updateTx();
  res.json(db.prepare('SELECT * FROM concerns WHERE id = ?').get(id));
});

router.post('/:id/duplicate', (req, res) => {
  const sourceId = Number(req.params.id);
  const source = db.prepare('SELECT * FROM concerns WHERE id = ?').get(sourceId);
  if (!source) {
    return res.status(404).json({ error: 'Source concern not found.' });
  }

  let baseName = `${source.name} (Copy)`;
  let candidate = baseName;
  let suffix = 2;
  while (db.prepare('SELECT id FROM concerns WHERE LOWER(name) = LOWER(?)').get(candidate)) {
    candidate = `${source.name} (Copy ${suffix++})`;
  }

  const dupTx = db.transaction(() => {
    const info = db
      .prepare(
        `
        INSERT INTO concerns (
          name, description, category_id, status, classification_confirmed,
          classification_justification, multi_classification_separation,
          execution_model, data_ownership, deployment_model,
          communication_mechanism, availability_requirements, performance_requirements,
          workshop_notes
        ) VALUES (?, ?, ?, 'Draft', 0, '', '', ?, ?, ?, ?, ?, ?, ?)
        `
      )
      .run(
        candidate,
        source.description,
        source.category_id,
        source.execution_model,
        source.data_ownership,
        source.deployment_model,
        source.communication_mechanism,
        source.availability_requirements,
        source.performance_requirements,
        source.workshop_notes
      );

    const newId = info.lastInsertRowid;

    const answers = db.prepare('SELECT * FROM concern_answers WHERE concern_id = ?').all(sourceId);
    const insertAns = db.prepare(
      `
      INSERT INTO concern_answers (
        concern_id, question_id, question_text_snapshot, question_version,
        answer_status, answer_value, notes, answered_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `
    );
    for (const a of answers) {
      insertAns.run(
        newId,
        a.question_id,
        a.question_text_snapshot,
        a.question_version,
        a.answer_status,
        a.answer_value,
        a.notes,
        a.answered_by
      );
    }

    const notes = db.prepare('SELECT * FROM section_notes WHERE concern_id = ?').all(sourceId);
    const insertNote = db.prepare('INSERT INTO section_notes (concern_id, section_key, notes) VALUES (?, ?, ?)');
    for (const n of notes) {
      insertNote.run(newId, n.section_key, n.notes);
    }

    const deps = db.prepare('SELECT * FROM dependencies WHERE source_concern_id = ?').all(sourceId);
    const insertDep = db.prepare(
      `
      INSERT INTO dependencies (
        source_concern_id, target_concern_id, target_name, dependency_type, description, is_mandatory
      ) VALUES (?, ?, ?, ?, ?, ?)
      `
    );
    for (const d of deps) {
      insertDep.run(newId, d.target_concern_id, d.target_name, d.dependency_type, d.description, d.is_mandatory);
    }

    syncQuestionsForConcern(newId);
    recordHistory({
      concernId: newId,
      eventType: 'CONCERN_DUPLICATED',
      entityType: 'concern',
      entityId: newId,
      summary: `Duplicated from "${source.name}" (classification reset to unconfirmed Draft).`
    });
    return newId;
  });

  const newId = dupTx();
  res.status(201).json(db.prepare('SELECT * FROM concerns WHERE id = ?').get(newId));
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM concerns WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Concern not found.' });
  }
  db.prepare('DELETE FROM concerns WHERE id = ?').run(id);
  res.json({ deleted: true, id });
});

router.put('/:id/answers', (req, res) => {
  const id = Number(req.params.id);
  const concern = db.prepare('SELECT * FROM concerns WHERE id = ?').get(id);
  if (!concern) {
    return res.status(404).json({ error: 'Concern not found.' });
  }

  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  const sectionNotes = Array.isArray(req.body.section_notes) ? req.body.section_notes : [];

  const saveTx = db.transaction(() => {
    const getQuestion = db.prepare('SELECT id, code, question_text, version FROM questions WHERE id = ?');
    const getExistingAnswer = db.prepare(
      'SELECT * FROM concern_answers WHERE concern_id = ? AND question_id = ?'
    );
    const upsertAnswer = db.prepare(
      `
      INSERT INTO concern_answers (
        concern_id, question_id, question_text_snapshot, question_version,
        answer_status, answer_value, notes, answered_by, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(concern_id, question_id) DO UPDATE SET
        question_text_snapshot = excluded.question_text_snapshot,
        question_version = excluded.question_version,
        answer_status = excluded.answer_status,
        answer_value = excluded.answer_value,
        notes = excluded.notes,
        answered_by = excluded.answered_by,
        updated_at = datetime('now')
      `
    );

    let savedCount = 0;
    for (const item of answers) {
      const q = getQuestion.get(Number(item.question_id));
      if (!q) continue;

      const status = ['Not Answered', 'Answered', 'Not Applicable', 'Not Decided'].includes(item.answer_status)
        ? item.answer_status
        : 'Not Answered';
      const val = item.answer_value !== undefined && item.answer_value !== null ? String(item.answer_value) : '';
      const notes = item.notes !== undefined && item.notes !== null ? String(item.notes) : '';
      const answeredBy = item.answered_by ? String(item.answered_by) : '';

      const prev = getExistingAnswer.get(id, q.id);
      upsertAnswer.run(id, q.id, q.question_text, q.version, status, val, notes, answeredBy);
      savedCount++;

      if (prev && (prev.answer_status !== status || prev.answer_value !== val)) {
        recordHistory({
          concernId: id,
          eventType: 'ANSWER_UPDATED',
          entityType: 'question',
          entityId: q.id,
          summary: `Updated ${q.code} (${status})`,
          previousValue: `${prev.answer_status}: ${prev.answer_value}`.slice(0, 200),
          newValue: `${status}: ${val}`.slice(0, 200)
        });
      }
    }

    const upsertNote = db.prepare(
      `
      INSERT INTO section_notes (concern_id, section_key, notes, updated_at)
      VALUES (?, ?, ?, datetime('now'))
      ON CONFLICT(concern_id, section_key) DO UPDATE SET
        notes = excluded.notes,
        updated_at = datetime('now')
      `
    );
    for (const sn of sectionNotes) {
      if (sn.section_key) {
        upsertNote.run(id, sn.section_key, String(sn.notes || ''));
      }
    }

    const newStatus =
      concern.status === 'Draft' && answers.some((a) => a.answer_status === 'Answered')
        ? 'Under Discussion'
        : concern.status;

    db.prepare('UPDATE concerns SET status = ?, updated_at = datetime(\'now\') WHERE id = ?').run(newStatus, id);

    return { savedCount, newStatus };
  });

  const result = saveTx();
  res.json({ ok: true, ...result });
});

router.put('/:id/classification', (req, res) => {
  const id = Number(req.params.id);
  const concern = db.prepare('SELECT * FROM concerns WHERE id = ?').get(id);
  if (!concern) {
    return res.status(404).json({ error: 'Concern not found.' });
  }

  const classifications = Array.isArray(req.body.classifications) ? req.body.classifications : [];
  const validClassifications = classifications.filter((c) => CLASSIFICATION_TYPES.includes(c.type));

  if (validClassifications.length === 0) {
    return res.status(400).json({ error: 'Select at least one implementation classification type.' });
  }

  const justification = String(req.body.classification_justification || '').trim();
  if (!justification) {
    return res.status(400).json({ error: 'Explicit classification justification is required.' });
  }

  const separation = String(req.body.multi_classification_separation || '').trim();
  if (validClassifications.length > 1 && !separation) {
    return res.status(400).json({
      error: 'When selecting multiple implementation types, you must explain the separation of responsibilities.'
    });
  }

  const confirmTx = db.transaction(() => {
    db.prepare('DELETE FROM concern_classifications WHERE concern_id = ?').run(id);
    const insertCls = db.prepare(
      'INSERT INTO concern_classifications (concern_id, classification_type, is_primary, notes) VALUES (?, ?, ?, ?)'
    );
    validClassifications.forEach((cls, idx) => {
      insertCls.run(id, cls.type, cls.is_primary || idx === 0 ? 1 : 0, String(cls.notes || ''));
    });

    const nextStatus =
      concern.status === 'Approved' ? 'Approved' : 'Classified';

    db.prepare(
      `
      UPDATE concerns SET
        classification_confirmed = 1,
        classification_justification = ?,
        multi_classification_separation = ?,
        execution_model = ?,
        data_ownership = ?,
        deployment_model = ?,
        communication_mechanism = ?,
        availability_requirements = ?,
        performance_requirements = ?,
        status = ?,
        updated_at = datetime('now')
      WHERE id = ?
      `
    ).run(
      justification,
      separation,
      String(req.body.execution_model || '').trim(),
      String(req.body.data_ownership || '').trim(),
      String(req.body.deployment_model || '').trim(),
      String(req.body.communication_mechanism || '').trim(),
      String(req.body.availability_requirements || '').trim(),
      String(req.body.performance_requirements || '').trim(),
      nextStatus,
      id
    );

    const summaryTypes = validClassifications.map((c) => c.type).join(' + ');
    recordHistory({
      concernId: id,
      eventType: 'CLASSIFICATION_CONFIRMED',
      entityType: 'concern',
      entityId: id,
      summary: `Team explicitly confirmed classification: ${summaryTypes}`,
      newValue: justification.slice(0, 200)
    });
  });

  confirmTx();
  res.json({ ok: true, id });
});

router.post('/:id/dependencies', (req, res) => {
  const sourceId = Number(req.params.id);
  const source = db.prepare('SELECT * FROM concerns WHERE id = ?').get(sourceId);
  if (!source) return res.status(404).json({ error: 'Concern not found.' });

  const targetConcernId = req.body.target_concern_id ? Number(req.body.target_concern_id) : null;
  let targetName = String(req.body.target_name || '').trim();

  if (targetConcernId) {
    if (targetConcernId === sourceId) {
      return res.status(400).json({ error: 'A concern cannot depend on itself.' });
    }
    const target = db.prepare('SELECT id, name FROM concerns WHERE id = ?').get(targetConcernId);
    if (!target) return res.status(404).json({ error: 'Target concern not found.' });
    targetName = target.name;
  }

  if (!targetName) {
    return res.status(400).json({ error: 'Dependency target name or target concern is required.' });
  }

  const depType = String(req.body.dependency_type || 'Runtime').trim();
  const description = String(req.body.description || '').trim();
  const isMandatory = req.body.is_mandatory === false || req.body.is_mandatory === 0 ? 0 : 1;

  const info = db
    .prepare(
      `
      INSERT INTO dependencies (
        source_concern_id, target_concern_id, target_name, dependency_type, description, is_mandatory
      ) VALUES (?, ?, ?, ?, ?, ?)
      `
    )
    .run(sourceId, targetConcernId, targetName, depType, description, isMandatory);

  db.prepare('UPDATE concerns SET updated_at = datetime(\'now\') WHERE id = ?').run(sourceId);
  recordHistory({
    concernId: sourceId,
    eventType: 'DEPENDENCY_ADDED',
    entityType: 'dependency',
    entityId: info.lastInsertRowid,
    summary: `Added ${isMandatory ? 'mandatory' : 'optional'} ${depType} dependency on "${targetName}".`
  });

  res.status(201).json(db.prepare('SELECT * FROM dependencies WHERE id = ?').get(info.lastInsertRowid));
});

router.put('/:id/dependencies/:depId', (req, res) => {
  const sourceId = Number(req.params.id);
  const depId = Number(req.params.depId);
  const existing = db
    .prepare('SELECT * FROM dependencies WHERE id = ? AND source_concern_id = ?')
    .get(depId, sourceId);
  if (!existing) return res.status(404).json({ error: 'Dependency not found.' });

  const targetConcernId =
    req.body.target_concern_id !== undefined
      ? req.body.target_concern_id
        ? Number(req.body.target_concern_id)
        : null
      : existing.target_concern_id;
  let targetName = req.body.target_name !== undefined ? String(req.body.target_name).trim() : existing.target_name;

  if (targetConcernId) {
    if (targetConcernId === sourceId) {
      return res.status(400).json({ error: 'A concern cannot depend on itself.' });
    }
    const target = db.prepare('SELECT id, name FROM concerns WHERE id = ?').get(targetConcernId);
    if (!target) return res.status(404).json({ error: 'Target concern not found.' });
    targetName = target.name;
  }

  const depType = req.body.dependency_type !== undefined ? String(req.body.dependency_type).trim() : existing.dependency_type;
  const description = req.body.description !== undefined ? String(req.body.description).trim() : existing.description;
  const isMandatory =
    req.body.is_mandatory !== undefined ? (req.body.is_mandatory ? 1 : 0) : existing.is_mandatory;

  db.prepare(
    `
    UPDATE dependencies
    SET target_concern_id = ?, target_name = ?, dependency_type = ?, description = ?, is_mandatory = ?, updated_at = datetime('now')
    WHERE id = ?
    `
  ).run(targetConcernId, targetName, depType, description, isMandatory, depId);

  db.prepare('UPDATE concerns SET updated_at = datetime(\'now\') WHERE id = ?').run(sourceId);
  res.json(db.prepare('SELECT * FROM dependencies WHERE id = ?').get(depId));
});

router.delete('/:id/dependencies/:depId', (req, res) => {
  const sourceId = Number(req.params.id);
  const depId = Number(req.params.depId);
  const existing = db
    .prepare('SELECT * FROM dependencies WHERE id = ? AND source_concern_id = ?')
    .get(depId, sourceId);
  if (!existing) return res.status(404).json({ error: 'Dependency not found.' });

  db.prepare('DELETE FROM dependencies WHERE id = ?').run(depId);
  db.prepare('UPDATE concerns SET updated_at = datetime(\'now\') WHERE id = ?').run(sourceId);
  recordHistory({
    concernId: sourceId,
    eventType: 'DEPENDENCY_REMOVED',
    entityType: 'dependency',
    entityId: depId,
    summary: `Removed dependency on "${existing.target_name}".`
  });

  res.json({ deleted: true, id: depId });
});

module.exports = router;
