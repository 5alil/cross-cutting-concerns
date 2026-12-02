const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const {
  SECTIONS,
  CATEGORIES,
  QUESTIONS,
  SAMPLE_CONCERNS,
  SAMPLE_DEPENDENCIES
} = require('./seed');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'architect.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schemaSql);

/**
 * Returns active questions applicable to a given concern category.
 * Questions with zero entries in question_categories apply to ALL categories.
 */
function getApplicableQuestionsForCategory(categoryId) {
  return db
    .prepare(
      `
      SELECT q.*
      FROM questions q
      WHERE q.is_active = 1
        AND (
          NOT EXISTS (SELECT 1 FROM question_categories qc WHERE qc.question_id = q.id)
          OR EXISTS (
            SELECT 1 FROM question_categories qc
            WHERE qc.question_id = q.id AND qc.category_id = ?
          )
        )
      ORDER BY q.display_order ASC, q.id ASC
      `
    )
    .all(categoryId);
}

/**
 * Ensures a concern has concern_answers rows for every active applicable question.
 * Does NOT overwrite existing answers.
 */
function syncQuestionsForConcern(concernId) {
  const concern = db.prepare('SELECT id, category_id FROM concerns WHERE id = ?').get(concernId);
  if (!concern) return;

  const applicable = getApplicableQuestionsForCategory(concern.category_id);
  const insertStmt = db.prepare(
    `
    INSERT OR IGNORE INTO concern_answers (
      concern_id, question_id, question_text_snapshot, question_version, answer_status, answer_value
    ) VALUES (?, ?, ?, ?, 'Not Answered', '')
    `
  );

  for (const q of applicable) {
    insertStmt.run(concernId, q.id, q.question_text, q.version);
  }
}

/**
 * Propagates a newly added or updated active question to all existing applicable concerns
 * without touching concerns that already have a row for this question.
 */
function syncQuestionToExistingConcerns(questionId) {
  const question = db.prepare('SELECT * FROM questions WHERE id = ?').get(questionId);
  if (!question || !question.is_active) return;

  const categoryRows = db
    .prepare('SELECT category_id FROM question_categories WHERE question_id = ?')
    .all(questionId);
  const allowedCategories = categoryRows.map((r) => r.category_id);

  const concerns = db.prepare('SELECT id, category_id FROM concerns').all();
  const insertStmt = db.prepare(
    `
    INSERT OR IGNORE INTO concern_answers (
      concern_id, question_id, question_text_snapshot, question_version, answer_status, answer_value
    ) VALUES (?, ?, ?, ?, 'Not Answered', '')
    `
  );

  for (const c of concerns) {
    if (allowedCategories.length === 0 || allowedCategories.includes(c.category_id)) {
      insertStmt.run(c.id, question.id, question.question_text, question.version);
    }
  }
}

function recordHistory({ concernId, eventType, entityType = '', entityId = null, summary, previousValue = '', newValue = '' }) {
  db.prepare(
    `
    INSERT INTO assessment_history (
      concern_id, event_type, entity_type, entity_id, summary, previous_value, new_value
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `
  ).run(concernId, eventType, entityType, entityId, summary, previousValue, newValue);
}

function initializeDatabase() {
  const existingCategories = db.prepare('SELECT COUNT(*) AS count FROM concern_categories').get().count;
  const existingQuestions = db.prepare('SELECT COUNT(*) AS count FROM questions').get().count;
  const existingConcerns = db.prepare('SELECT COUNT(*) AS count FROM concerns').get().count;

  if (existingCategories > 0 && existingQuestions > 0) {
    return;
  }

  const seedAll = db.transaction(() => {
    const categoryIdByName = {};
    if (existingCategories === 0) {
      const insertCat = db.prepare(
        'INSERT INTO concern_categories (name, description, display_order) VALUES (?, ?, ?)'
      );
      for (const cat of CATEGORIES) {
        const info = insertCat.run(cat.name, cat.description, cat.display_order);
        categoryIdByName[cat.name] = info.lastInsertRowid;
      }
    } else {
      for (const row of db.prepare('SELECT id, name FROM concern_categories').all()) {
        categoryIdByName[row.name] = row.id;
      }
    }

    const questionIdByCode = {};
    if (existingQuestions === 0) {
      const insertQuestion = db.prepare(
        `
        INSERT INTO questions (
          code, section, question_text, input_type, required, display_order, help_description, is_active, version
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)
        `
      );
      const insertOption = db.prepare(
        `
        INSERT INTO question_options (
          question_id, option_value, option_label, display_order, suggests_classification
        ) VALUES (?, ?, ?, ?, ?)
        `
      );

      for (const q of QUESTIONS) {
        const info = insertQuestion.run(
          q.code,
          q.section,
          q.question_text,
          q.input_type,
          q.required,
          q.display_order,
          q.help_description || ''
        );
        const qId = info.lastInsertRowid;
        questionIdByCode[q.code] = qId;

        if (Array.isArray(q.options)) {
          q.options.forEach((opt, idx) => {
            insertOption.run(qId, opt.value, opt.label, idx + 1, opt.suggests || '');
          });
        }
      }
    } else {
      for (const row of db.prepare('SELECT id, code FROM questions').all()) {
        questionIdByCode[row.code] = row.id;
      }
    }

    if (existingConcerns === 0) {
      const concernIdByName = {};
      const insertConcern = db.prepare(
        `
        INSERT INTO concerns (
          name, description, category_id, status, classification_confirmed,
          classification_justification, multi_classification_separation,
          execution_model, data_ownership, deployment_model,
          communication_mechanism, availability_requirements, performance_requirements,
          workshop_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
      );
      const insertClass = db.prepare(
        'INSERT INTO concern_classifications (concern_id, classification_type, is_primary) VALUES (?, ?, ?)'
      );
      const updateAnswer = db.prepare(
        `
        UPDATE concern_answers
        SET answer_status = 'Answered', answer_value = ?, answered_by = 'Workshop Seed', updated_at = datetime('now')
        WHERE concern_id = ? AND question_id = ?
        `
      );
      const insertDecision = db.prepare(
        `
        INSERT INTO architecture_decisions (
          concern_id, title, context, options_considered, selected_option, reasoning,
          consequences, status, decision_date, participants
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
      );
      const insertDecisionOption = db.prepare(
        `
        INSERT INTO decision_options (decision_id, option_title, pros, cons, is_selected)
        VALUES (?, ?, ?, ?, ?)
        `
      );

      for (const item of SAMPLE_CONCERNS) {
        const categoryId = categoryIdByName[item.category] || Object.values(categoryIdByName)[0];
        const info = insertConcern.run(
          item.name,
          item.description,
          categoryId,
          item.status || 'Draft',
          item.classification_confirmed ? 1 : 0,
          item.classification_justification || '',
          item.multi_classification_separation || '',
          item.execution_model || '',
          item.data_ownership || '',
          item.deployment_model || '',
          item.communication_mechanism || '',
          item.availability_requirements || '',
          item.performance_requirements || '',
          item.workshop_notes || ''
        );
        const concernId = info.lastInsertRowid;
        concernIdByName[item.name] = concernId;

        syncQuestionsForConcern(concernId);

        if (Array.isArray(item.classifications)) {
          for (const cls of item.classifications) {
            insertClass.run(concernId, cls.type, cls.is_primary ? 1 : 0);
          }
        }

        if (item.sampleAnswers) {
          for (const [qCode, val] of Object.entries(item.sampleAnswers)) {
            const qId = questionIdByCode[qCode];
            if (qId) {
              updateAnswer.run(val, concernId, qId);
            }
          }
        }

        if (Array.isArray(item.decisions)) {
          for (const dec of item.decisions) {
            const optionsText = Array.isArray(dec.options)
              ? dec.options.map((o) => o.option_title).join('; ')
              : '';
            const decInfo = insertDecision.run(
              concernId,
              dec.title,
              dec.context || '',
              optionsText,
              dec.selected_option || '',
              dec.reasoning || '',
              dec.consequences || '',
              dec.status || 'Proposed',
              dec.decision_date || '',
              dec.participants || ''
            );
            const decId = decInfo.lastInsertRowid;
            if (Array.isArray(dec.options)) {
              for (const opt of dec.options) {
                insertDecisionOption.run(
                  decId,
                  opt.option_title,
                  opt.pros || '',
                  opt.cons || '',
                  opt.is_selected ? 1 : 0
                );
              }
            }
          }
        }

        recordHistory({
          concernId,
          eventType: 'CONCERN_INITIALIZED',
          entityType: 'concern',
          entityId: concernId,
          summary: `Initialized concern "${item.name}" with active assessment questionnaire.`
        });
      }

      const insertDep = db.prepare(
        `
        INSERT INTO dependencies (
          source_concern_id, target_concern_id, target_name, dependency_type, description, is_mandatory
        ) VALUES (?, ?, ?, ?, ?, ?)
        `
      );
      for (const dep of SAMPLE_DEPENDENCIES) {
        const sourceId = concernIdByName[dep.source];
        const targetId = dep.target ? concernIdByName[dep.target] || null : null;
        const targetName = dep.target_name || dep.target;
        if (sourceId && targetName) {
          insertDep.run(
            sourceId,
            targetId,
            targetName,
            dep.dependency_type,
            dep.description,
            dep.is_mandatory ? 1 : 0
          );
        }
      }
    }
  });

  seedAll();
  db.pragma('user_version = 2');
}

function migrateSeedCatalogV2() {
  const version = db.pragma('user_version', { simple: true });
  if (version >= 2) return;

  const migrateTx = db.transaction(() => {
    const categoryIdByName = {};
    for (const row of db.prepare('SELECT id, name FROM concern_categories').all()) {
      categoryIdByName[row.name] = row.id;
    }
    const existingNames = new Set(
      db.prepare('SELECT LOWER(name) AS lname FROM concerns').all().map((r) => r.lname)
    );

    const insertConcern = db.prepare(
      `
      INSERT INTO concerns (
        name, description, category_id, status, classification_confirmed, workshop_notes
      ) VALUES (?, ?, ?, 'Draft', 0, '')
      `
    );

    for (const item of SAMPLE_CONCERNS) {
      if (existingNames.has(item.name.toLowerCase())) continue;
      const categoryId = categoryIdByName[item.category] || Object.values(categoryIdByName)[0];
      const info = insertConcern.run(item.name, item.description || '', categoryId);
      const concernId = info.lastInsertRowid;
      syncQuestionsForConcern(concernId);
      recordHistory({
        concernId,
        eventType: 'CONCERN_INITIALIZED',
        entityType: 'concern',
        entityId: concernId,
        summary: `Added EA catalog concern "${item.name}" in Draft status with active assessment questionnaire.`
      });
    }

    db.pragma('user_version = 2');
  });

  migrateTx();
}

initializeDatabase();
migrateSeedCatalogV2();

module.exports = {
  db,
  SECTIONS,
  getApplicableQuestionsForCategory,
  syncQuestionsForConcern,
  syncQuestionToExistingConcerns,
  recordHistory
};
