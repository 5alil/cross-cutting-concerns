PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS concern_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS concerns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  category_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (
    status IN ('Draft', 'Under Discussion', 'Awaiting Decisions', 'Classified', 'Approved')
  ),
  classification_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (classification_confirmed IN (0, 1)),
  classification_justification TEXT NOT NULL DEFAULT '',
  multi_classification_separation TEXT NOT NULL DEFAULT '',
  execution_model TEXT NOT NULL DEFAULT '',
  data_ownership TEXT NOT NULL DEFAULT '',
  deployment_model TEXT NOT NULL DEFAULT '',
  communication_mechanism TEXT NOT NULL DEFAULT '',
  availability_requirements TEXT NOT NULL DEFAULT '',
  performance_requirements TEXT NOT NULL DEFAULT '',
  workshop_notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES concern_categories(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS concern_classifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  concern_id INTEGER NOT NULL,
  classification_type TEXT NOT NULL CHECK (
    classification_type IN (
      'Shared Library / SDK',
      'Platform Service',
      'Infrastructure Service',
      'Application / Module-Level'
    )
  ),
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
  notes TEXT NOT NULL DEFAULT '',
  UNIQUE (concern_id, classification_type),
  FOREIGN KEY (concern_id) REFERENCES concerns(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL DEFAULT '',
  section TEXT NOT NULL CHECK (
    section IN (
      'A_PURPOSE_SCOPE',
      'B_OWNERSHIP',
      'C_CLASSIFICATION',
      'D_COMMUNICATION',
      'E_PERFORMANCE',
      'F_SECURITY',
      'G_RELIABILITY',
      'H_IMPLEMENTATION'
    )
  ),
  question_text TEXT NOT NULL,
  input_type TEXT NOT NULL CHECK (
    input_type IN (
      'single_line',
      'multi_line',
      'single_select',
      'multi_select',
      'yes_no_not_decided'
    )
  ),
  required INTEGER NOT NULL DEFAULT 1 CHECK (required IN (0, 1)),
  display_order INTEGER NOT NULL DEFAULT 0,
  help_description TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS question_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL,
  option_value TEXT NOT NULL,
  option_label TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  suggests_classification TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS question_categories (
  question_id INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  PRIMARY KEY (question_id, category_id),
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES concern_categories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS concern_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  concern_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  question_text_snapshot TEXT NOT NULL DEFAULT '',
  question_version INTEGER NOT NULL DEFAULT 1,
  answer_status TEXT NOT NULL DEFAULT 'Not Answered' CHECK (
    answer_status IN ('Not Answered', 'Answered', 'Not Applicable', 'Not Decided')
  ),
  answer_value TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  answered_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (concern_id, question_id),
  FOREIGN KEY (concern_id) REFERENCES concerns(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS section_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  concern_id INTEGER NOT NULL,
  section_key TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (concern_id, section_key),
  FOREIGN KEY (concern_id) REFERENCES concerns(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS dependencies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_concern_id INTEGER NOT NULL,
  target_concern_id INTEGER,
  target_name TEXT NOT NULL,
  dependency_type TEXT NOT NULL DEFAULT 'Runtime',
  description TEXT NOT NULL DEFAULT '',
  is_mandatory INTEGER NOT NULL DEFAULT 1 CHECK (is_mandatory IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (source_concern_id) REFERENCES concerns(id) ON DELETE CASCADE,
  FOREIGN KEY (target_concern_id) REFERENCES concerns(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS architecture_decisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  concern_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  options_considered TEXT NOT NULL DEFAULT '',
  selected_option TEXT NOT NULL DEFAULT '',
  reasoning TEXT NOT NULL DEFAULT '',
  consequences TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Proposed' CHECK (
    status IN ('Proposed', 'Accepted', 'Rejected', 'Superseded')
  ),
  decision_date TEXT NOT NULL DEFAULT '',
  participants TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (concern_id) REFERENCES concerns(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS decision_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  decision_id INTEGER NOT NULL,
  option_title TEXT NOT NULL,
  pros TEXT NOT NULL DEFAULT '',
  cons TEXT NOT NULL DEFAULT '',
  is_selected INTEGER NOT NULL DEFAULT 0 CHECK (is_selected IN (0, 1)),
  FOREIGN KEY (decision_id) REFERENCES architecture_decisions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assessment_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  concern_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  entity_type TEXT NOT NULL DEFAULT '',
  entity_id INTEGER,
  summary TEXT NOT NULL,
  previous_value TEXT NOT NULL DEFAULT '',
  new_value TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (concern_id) REFERENCES concerns(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_concerns_category ON concerns(category_id);
CREATE INDEX IF NOT EXISTS idx_concerns_status ON concerns(status);
CREATE INDEX IF NOT EXISTS idx_concern_classifications_concern ON concern_classifications(concern_id);
CREATE INDEX IF NOT EXISTS idx_questions_section_order ON questions(section, display_order);
CREATE INDEX IF NOT EXISTS idx_question_options_question ON question_options(question_id);
CREATE INDEX IF NOT EXISTS idx_concern_answers_concern ON concern_answers(concern_id);
CREATE INDEX IF NOT EXISTS idx_concern_answers_question ON concern_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_dependencies_source ON dependencies(source_concern_id);
CREATE INDEX IF NOT EXISTS idx_dependencies_target ON dependencies(target_concern_id);
CREATE INDEX IF NOT EXISTS idx_decisions_concern ON architecture_decisions(concern_id);
CREATE INDEX IF NOT EXISTS idx_decision_options_decision ON decision_options(decision_id);
CREATE INDEX IF NOT EXISTS idx_history_concern ON assessment_history(concern_id);
