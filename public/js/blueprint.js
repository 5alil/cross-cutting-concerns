window.BlueprintView = {
  blueprintMode: 'markdown',

  async renderDependencyMap() {
    const content = document.getElementById('appContent');
    try {
      const graph = await App.api('/api/dependencies/graph');
      const nodes = graph.nodes || [];
      const edges = graph.edges || [];

      const externalNames = Array.from(
        new Set(edges.filter((e) => !e.target_concern_id).map((e) => e.target_name))
      );
      const allNodes = [
        ...nodes.map((n) => ({ id: `c_${n.id}`, concernId: n.id, label: n.name, external: false, confirmed: n.classification_confirmed })),
        ...externalNames.map((name, idx) => ({ id: `ext_${idx}`, concernId: null, label: name, external: true, confirmed: false }))
      ];

      const width = 960;
      const height = 560;
      const cx = width / 2;
      const cy = height / 2;
      const rx = 370;
      const ry = 215;

      const posMap = {};
      allNodes.forEach((n, idx) => {
        const angle = (2 * Math.PI * idx) / Math.max(allNodes.length, 1) - Math.PI / 2;
        posMap[n.id] = {
          x: cx + rx * Math.cos(angle),
          y: cy + ry * Math.sin(angle),
          ...n
        };
      });

      const extIndexByName = {};
      externalNames.forEach((n, i) => {
        extIndexByName[n] = `ext_${i}`;
      });

      const svgEdges = edges
        .map((e) => {
          const src = posMap[`c_${e.source_concern_id}`];
          const tgtKey = e.target_concern_id ? `c_${e.target_concern_id}` : extIndexByName[e.target_name];
          const tgt = posMap[tgtKey];
          if (!src || !tgt) return '';
          return `
            <line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}"
              stroke="${e.is_mandatory ? '#1d4ed8' : '#94a3b8'}"
              stroke-width="${e.is_mandatory ? 2 : 1.5}"
              ${e.is_mandatory ? '' : 'stroke-dasharray="5,4"'}
              marker-end="url(#${e.is_mandatory ? 'arrowSolid' : 'arrowDashed'})" />
          `;
        })
        .join('');

      const svgNodes = Object.values(posMap)
        .map((p) => {
          const fill = p.external ? '#fff7ed' : p.confirmed ? '#eff6ff' : '#ffffff';
          const stroke = p.external ? '#f97316' : p.confirmed ? '#1d4ed8' : '#94a3b8';
          return `
            <g class="${p.concernId ? 'graph-node-link' : ''}" data-cid="${p.concernId || ''}" style="cursor:${p.concernId ? 'pointer' : 'default'};">
              <rect x="${p.x - 74}" y="${p.y - 16}" width="148" height="32" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
              <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">
                ${App.esc(p.label.length > 20 ? p.label.slice(0, 19) + '...' : p.label)}
              </text>
            </g>
          `;
        })
        .join('');

      content.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">${App.esc(I18n.t('depMapTitle'))}</h1>
            <p class="page-subtitle">${App.esc(I18n.t('depMapSubtitle'))}</p>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${App.esc(I18n.t('visualDiagramTitle'))}</h2>
            <div style="font-size:12px;color:var(--text-muted);display:flex;gap:14px;">
              <span><span style="color:#1d4ed8;font-weight:700;">&#9473;&rarr;</span> ${App.esc(I18n.t('mandatory'))}</span>
              <span><span style="color:#64748b;font-weight:700;">- - &rarr;</span> ${App.esc(I18n.t('optional'))}</span>
              <span><span style="color:#f97316;font-weight:700;">&#9633;</span> ${App.esc(I18n.t('legendExternal'))}</span>
            </div>
          </div>
          <div class="card-body">
            <div class="svg-diagram-box">
              <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-height:560px;direction:ltr;">
                <defs>
                  <marker id="arrowSolid" markerWidth="10" markerHeight="10" refX="26" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L9,3 z" fill="#1d4ed8" />
                  </marker>
                  <marker id="arrowDashed" markerWidth="10" markerHeight="10" refX="26" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L9,3 z" fill="#94a3b8" />
                  </marker>
                </defs>
                ${svgEdges}
                ${svgNodes}
              </svg>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${App.esc(I18n.t('depsMatrixTitle', { count: edges.length }))}</h2>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>${App.esc(I18n.t('colSourceConcern'))}</th>
                    <th>${App.esc(I18n.t('colDependsOn'))}</th>
                    <th>${App.esc(I18n.t('colType'))}</th>
                    <th>${App.esc(I18n.t('colCriticality'))}</th>
                    <th>${App.esc(I18n.t('colDescription'))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    edges.length === 0
                      ? `<tr><td colspan="5" style="color:var(--text-subtle);">${App.esc(I18n.t('noOutgoingDeps'))}</td></tr>`
                      : edges
                          .map(
                            (e) => `
                          <tr>
                            <td><a href="#" class="dep-open-link" data-cid="${e.source_concern_id}" style="font-weight:600;color:var(--primary);">${App.esc(I18n.concernName(e.source_name))}</a></td>
                            <td>
                              ${
                                e.target_concern_id
                                  ? `<a href="#" class="dep-open-link" data-cid="${e.target_concern_id}" style="font-weight:600;color:var(--primary);">${App.esc(I18n.concernName(e.target_concern_name || e.target_name))}</a>`
                                  : `<strong>${App.esc(e.target_name)}</strong> <span class="badge badge-unclassified">${App.esc(I18n.t('external'))}</span>`
                              }
                            </td>
                            <td>${App.esc(I18n.depType(e.dependency_type))}</td>
                            <td>${e.is_mandatory ? `<span class="badge badge-req">${App.esc(I18n.t('mandatory'))}</span>` : `<span class="badge badge-draft">${App.esc(I18n.t('optional'))}</span>`}</td>
                            <td>${App.esc(e.description || '—')}</td>
                          </tr>
                        `
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      content.querySelectorAll('.graph-node-link, .dep-open-link').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          const cid = Number(el.dataset.cid);
          if (cid) App.navigate('assessment', { id: cid, tab: 'dependencies' });
        });
      });
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger">${App.esc(err.message)}</div>`;
    }
  },

  async renderBlueprint() {
    const content = document.getElementById('appContent');
    const lang = I18n.lang;
    try {
      const [jsonBlueprint, mdPayload] = await Promise.all([
        App.api(`/api/blueprint?format=json&lang=${lang}`),
        App.api(`/api/blueprint?format=markdown&lang=${lang}`)
      ]);

      const s = jsonBlueprint.summary;
      const displayText =
        this.blueprintMode === 'markdown' ? mdPayload.markdown : JSON.stringify(jsonBlueprint, null, 2);

      content.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">${App.esc(I18n.t('blueprintTitle'))}</h1>
            <p class="page-subtitle">${App.esc(I18n.t('blueprintSubtitle'))}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn" id="copyBlueprintBtn">${App.esc(this.blueprintMode === 'markdown' ? I18n.t('copyMarkdown') : I18n.t('copyJson'))}</button>
            <a class="btn btn-primary" href="/api/blueprint?format=markdown&download=1&lang=${lang}">${App.esc(I18n.t('downloadMarkdown'))}</a>
            <a class="btn" href="/api/blueprint?format=json&download=1&lang=${lang}">${App.esc(I18n.t('downloadJson'))}</a>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">${App.esc(I18n.t('kpiTotalConcerns'))}</div>
            <div class="kpi-value">${s.totalConcerns}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${App.esc(I18n.t('confirmedClassificationsStat'))}</div>
            <div class="kpi-value" style="color:var(--purple);">${s.classifiedConfirmedCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${App.esc(I18n.t('acceptedAdrsStat'))}</div>
            <div class="kpi-value" style="color:var(--success);">${s.acceptedDecisionsCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${App.esc(I18n.t('pendingAdrsStat'))}</div>
            <div class="kpi-value" style="color:var(--warning);">${s.pendingDecisionsCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${App.esc(I18n.t('dependenciesStat'))}</div>
            <div class="kpi-value">${s.totalDependencies}</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div style="display:flex;gap:8px;">
              <button class="btn btn-sm ${this.blueprintMode === 'markdown' ? 'btn-primary' : ''}" id="viewMdBtn">${App.esc(I18n.t('viewMarkdown'))}</button>
              <button class="btn btn-sm ${this.blueprintMode === 'json' ? 'btn-primary' : ''}" id="viewJsonBtn">${App.esc(I18n.t('viewJson'))}</button>
            </div>
            <span style="font-size:12px;color:var(--text-subtle);">${App.esc(I18n.t('generatedAt', { date: App.formatDate(jsonBlueprint.generatedAt) }))}</span>
          </div>
          <div class="card-body">
            <pre class="blueprint-pre ${this.blueprintMode === 'json' ? 'json-mode' : ''}" id="blueprintOutput">${App.esc(displayText)}</pre>
          </div>
        </div>
      `;

      document.getElementById('viewMdBtn').addEventListener('click', () => {
        this.blueprintMode = 'markdown';
        this.renderBlueprint();
      });
      document.getElementById('viewJsonBtn').addEventListener('click', () => {
        this.blueprintMode = 'json';
        this.renderBlueprint();
      });
      document.getElementById('copyBlueprintBtn').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(displayText);
          App.showToast(I18n.t('toastCopied'), 'success');
        } catch {
          App.showToast(I18n.t('toastCopyFailed'), 'error');
        }
      });
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger">${App.esc(err.message)}</div>`;
    }
  }
};
