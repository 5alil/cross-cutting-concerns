const path = require('path');
const express = require('express');
const { db, SECTIONS } = require('./database/database');
const concernsRouter = require('./routes/concerns');
const questionsRouter = require('./routes/questions');
const decisionsRouter = require('./routes/decisions');
const { getBlueprintData, generateMarkdownBlueprint } = require('./services/blueprintGenerator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/concerns', concernsRouter);
app.use('/api/questions', questionsRouter);
app.use('/api/decisions', decisionsRouter);

app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM concern_categories ORDER BY display_order ASC').all();
  res.json({ categories, sections: SECTIONS });
});

app.get('/api/dependencies/graph', (req, res) => {
  const concerns = db
    .prepare(
      `
      SELECT c.id, c.name, c.status, c.classification_confirmed, cat.name AS category_name
      FROM concerns c
      JOIN concern_categories cat ON cat.id = c.category_id
      ORDER BY c.name ASC
      `
    )
    .all();

  const classRows = db.prepare('SELECT concern_id, classification_type FROM concern_classifications').all();
  const classMap = {};
  for (const r of classRows) {
    if (!classMap[r.concern_id]) classMap[r.concern_id] = [];
    classMap[r.concern_id].push(r.classification_type);
  }

  const edges = db
    .prepare(
      `
      SELECT d.*, sc.name AS source_name, tc.name AS target_concern_name
      FROM dependencies d
      JOIN concerns sc ON sc.id = d.source_concern_id
      LEFT JOIN concerns tc ON tc.id = d.target_concern_id
      ORDER BY sc.name ASC, d.target_name ASC
      `
    )
    .all();

  res.json({
    nodes: concerns.map((c) => ({
      ...c,
      classification_confirmed: Boolean(c.classification_confirmed),
      classifications: c.classification_confirmed ? classMap[c.id] || [] : []
    })),
    edges
  });
});

app.get('/api/blueprint', (req, res) => {
  const format = (req.query.format || 'json').toLowerCase();
  const download = req.query.download === '1' || req.query.download === 'true';
  const lang = (req.query.lang || 'en').toLowerCase() === 'ar' ? 'ar' : 'en';
  const data = getBlueprintData();

  if (format === 'markdown' || format === 'md') {
    const markdown = generateMarkdownBlueprint(data, lang);
    if (download) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="cross-cutting-architecture-blueprint.md"');
      return res.send(markdown);
    }
    return res.json({ format: 'markdown', lang, markdown, summary: data.summary, generatedAt: data.generatedAt });
  }

  if (download) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="cross-cutting-architecture-blueprint.json"');
    return res.send(JSON.stringify(data, null, 2));
  }

  return res.json(data);
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Cross-Cutting Concerns Architect running at http://localhost:${PORT}`);
});
