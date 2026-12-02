window.ConcernsView = {
  filters: {
    search: '',
    category: '',
    status: '',
    classification: ''
  },
  currentConcern: null,
  allConcernsCache: [],

  async renderList() {
    const content = document.getElementById('appContent');
    try {
      const params = new URLSearchParams();
      if (this.filters.search) params.set('search', this.filters.search);
      if (this.filters.category) params.set('category', this.filters.category);
      if (this.filters.status) params.set('status', this.filters.status);
      if (this.filters.classification) params.set('classification', this.filters.classification);

      const rows = await App.api(`/api/concerns?${params.toString()}`);

      content.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">${App.esc(I18n.t('inventoryTitle'))}</h1>
            <p class="page-subtitle">${App.esc(I18n.t('inventorySubtitle'))}</p>
          </div>
          <button class="btn btn-primary" id="listAddConcernBtn">${App.esc(I18n.t('addConcernBtn'))}</button>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="toolbar">
              <input class="input" id="concernSearchInput" type="search" placeholder="${App.esc(I18n.t('searchPlaceholder'))}" value="${App.esc(this.filters.search)}" />
              <select class="select" id="concernCatFilter">
                <option value="">${App.esc(I18n.t('allCategories'))}</option>
                ${App.state.categories
                  .map(
                    (cat) =>
                      `<option value="${cat.id}" ${String(this.filters.category) === String(cat.id) ? 'selected' : ''}>${App.esc(I18n.category(cat.name))}</option>`
                  )
                  .join('')}
              </select>
              <select class="select" id="concernStatusFilter">
                <option value="">${App.esc(I18n.t('allStatuses'))}</option>
                ${['Draft', 'Under Discussion', 'Awaiting Decisions', 'Classified', 'Approved']
                  .map((s) => `<option value="${s}" ${this.filters.status === s ? 'selected' : ''}>${App.esc(I18n.status(s))}</option>`)
                  .join('')}
              </select>
              <select class="select" id="concernClassFilter">
                <option value="">${App.esc(I18n.t('allClassifications'))}</option>
                ${[
                  'Shared Library / SDK',
                  'Platform Service',
                  'Infrastructure Service',
                  'Application / Module-Level',
                  'Unclassified'
                ]
                  .map(
                    (cl) => `<option value="${cl}" ${this.filters.classification === cl ? 'selected' : ''}>${App.esc(I18n.classification(cl))}</option>`
                  )
                  .join('')}
              </select>
              <button class="btn" id="clearFiltersBtn">${App.esc(I18n.t('reset'))}</button>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>${App.esc(I18n.t('colConcernName'))}</th>
                    <th>${App.esc(I18n.t('colDescription'))}</th>
                    <th>${App.esc(I18n.t('colCategory'))}</th>
                    <th>${App.esc(I18n.t('colClassification'))}</th>
                    <th>${App.esc(I18n.t('colStatus'))}</th>
                    <th>${App.esc(I18n.t('colAnsweredQuestions'))}</th>
                    <th>${App.esc(I18n.t('colLastUpdated'))}</th>
                    <th style="width:240px;">${App.esc(I18n.t('colActions'))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    rows.length === 0
                      ? `<tr><td colspan="8" style="text-align:center;color:var(--text-subtle);padding:24px;">${App.esc(I18n.t('noMatchingConcerns'))}</td></tr>`
                      : rows
                          .map((r) => {
                            const pct = r.total_questions ? Math.round((r.answered_count / r.total_questions) * 100) : 0;
                            return `
                              <tr>
                                <td>
                                  <a href="#" class="open-concern-link" data-id="${r.id}" style="font-weight:700;color:var(--primary);text-decoration:none;">
                                    ${App.esc(I18n.concernName(r.name))}
                                  </a>
                                  <div style="font-size:11px;color:var(--text-subtle);margin-top:2px;">
                                    ${App.esc(I18n.t('depsCount', { count: r.dependency_count }))} &middot; ${App.esc(I18n.t('decisionsCount', { count: r.total_decisions }))}
                                  </div>
                                </td>
                                <td style="max-width:260px;color:var(--text-muted);">${App.esc(I18n.concernDesc(r.name, r.description) || '—')}</td>
                                <td>${App.esc(I18n.category(r.category_name))}</td>
                                <td>
                                  ${App.classificationBadges(r)}
                                  ${
                                    !r.classification_confirmed && Array.isArray(r.ea_recommended_types) && r.ea_recommended_types.length > 0
                                      ? `<div style="font-size:11px;color:var(--text-subtle);margin-top:4px;">${App.esc(I18n.t('eaRecInventoryPrefix'))} ${r.ea_recommended_types.map((t) => App.esc(I18n.classification(t))).join(' + ')}</div>`
                                      : ''
                                  }
                                </td>
                                <td>${App.statusBadge(r.status)}</td>
                                <td style="min-width:140px;">
                                  <div style="font-weight:600;margin-bottom:4px;">${r.answered_count} / ${r.total_questions}</div>
                                  <div class="progress-bar-track">
                                    <div class="progress-bar-fill ${pct === 100 ? 'complete' : ''}" style="width:${pct}%"></div>
                                  </div>
                                </td>
                                <td style="white-space:nowrap;color:var(--text-subtle);">${App.formatDate(r.updated_at)}</td>
                                <td>
                                  <div class="table-actions">
                                    <button class="btn btn-primary btn-sm open-concern-btn" data-id="${r.id}">${App.esc(I18n.t('assess'))}</button>
                                    <button class="btn btn-sm edit-concern-btn" data-id="${r.id}">${App.esc(I18n.t('edit'))}</button>
                                    <button class="btn btn-sm dup-concern-btn" data-id="${r.id}">${App.esc(I18n.t('duplicate'))}</button>
                                    <button class="btn btn-danger btn-sm del-concern-btn" data-id="${r.id}" data-name="${App.esc(r.name)}">${App.esc(I18n.t('delete'))}</button>
                                  </div>
                                </td>
                              </tr>
                            `;
                          })
                          .join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      document.getElementById('listAddConcernBtn').addEventListener('click', () => this.openCreateModal());

      const searchInput = document.getElementById('concernSearchInput');
      let debounce;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          this.filters.search = e.target.value;
          this.renderList();
        }, 250);
      });

      document.getElementById('concernCatFilter').addEventListener('change', (e) => {
        this.filters.category = e.target.value;
        this.renderList();
      });
      document.getElementById('concernStatusFilter').addEventListener('change', (e) => {
        this.filters.status = e.target.value;
        this.renderList();
      });
      document.getElementById('concernClassFilter').addEventListener('change', (e) => {
        this.filters.classification = e.target.value;
        this.renderList();
      });
      document.getElementById('clearFiltersBtn').addEventListener('click', () => {
        this.filters = { search: '', category: '', status: '', classification: '' };
        this.renderList();
      });

      content.querySelectorAll('.open-concern-link, .open-concern-btn').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          App.navigate('assessment', { id: Number(el.dataset.id), tab: 'overview' });
        });
      });

      content.querySelectorAll('.edit-concern-btn').forEach((el) => {
        el.addEventListener('click', () => {
          const item = rows.find((x) => x.id === Number(el.dataset.id));
          if (item) this.openEditModal(item);
        });
      });

      content.querySelectorAll('.dup-concern-btn').forEach((el) => {
        el.addEventListener('click', async () => {
          try {
            const dup = await App.api(`/api/concerns/${el.dataset.id}/duplicate`, { method: 'POST' });
            App.showToast(I18n.t('toastDuplicated', { name: dup.name }), 'success');
            this.renderList();
          } catch (err) {
            App.showToast(err.message, 'error');
          }
        });
      });

      content.querySelectorAll('.del-concern-btn').forEach((el) => {
        el.addEventListener('click', () => {
          this.openDeleteConfirmModal(Number(el.dataset.id), el.dataset.name);
        });
      });
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger">${App.esc(err.message)}</div>`;
    }
  },

  openCreateModal() {
    App.openModal(
      I18n.t('createConcernTitle'),
      `
      <form id="createConcernForm">
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('concernNameLabel'))}</label>
          <input class="input" name="name" required placeholder="${App.esc(I18n.t('concernNamePlaceholder'))}" />
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('categoryLabel'))}</label>
          <select class="select" name="category_id" required>
            ${App.state.categories.map((c) => `<option value="${c.id}">${App.esc(I18n.category(c.name))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('descriptionLabel'))}</label>
          <textarea class="textarea" name="description" placeholder="${App.esc(I18n.t('descriptionPlaceholder'))}"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('initialNotesLabel'))}</label>
          <textarea class="textarea" name="workshop_notes" placeholder="${App.esc(I18n.t('notesPlaceholder'))}"></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" onclick="App.closeModal()">${App.esc(I18n.t('cancel'))}</button>
          <button type="submit" class="btn btn-primary">${App.esc(I18n.t('createAndAssessBtn'))}</button>
        </div>
      </form>
      `
    );

    document.getElementById('createConcernForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const created = await App.api('/api/concerns', {
          method: 'POST',
          body: JSON.stringify({
            name: fd.get('name'),
            category_id: Number(fd.get('category_id')),
            description: fd.get('description'),
            workshop_notes: fd.get('workshop_notes')
          })
        });
        App.closeModal();
        App.showToast(I18n.t('toastCreatedConcern', { name: created.name }), 'success');
        App.navigate('assessment', { id: created.id, tab: 'overview' });
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    });
  },

  openEditModal(concern, onSaved) {
    App.openModal(
      I18n.t('editConcernTitle', { name: concern.name }),
      `
      <form id="editConcernForm">
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('concernNameLabel'))}</label>
          <input class="input" name="name" required value="${App.esc(concern.name)}" />
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('categoryLabel'))}</label>
          <select class="select" name="category_id" required>
            ${App.state.categories
              .map(
                (c) => `<option value="${c.id}" ${c.id === concern.category_id ? 'selected' : ''}>${App.esc(I18n.category(c.name))}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('statusLabel'))}</label>
          <select class="select" name="status">
            ${['Draft', 'Under Discussion', 'Awaiting Decisions', 'Classified', 'Approved']
              .map((s) => `<option value="${s}" ${concern.status === s ? 'selected' : ''}>${App.esc(I18n.status(s))}</option>`)
              .join('')}
          </select>
          <div class="form-hint">${App.esc(I18n.t('statusApproveHint'))}</div>
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('descriptionLabel'))}</label>
          <textarea class="textarea" name="description">${App.esc(concern.description)}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('workshopNotesLabel'))}</label>
          <textarea class="textarea" name="workshop_notes">${App.esc(concern.workshop_notes || '')}</textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" onclick="App.closeModal()">${App.esc(I18n.t('cancel'))}</button>
          <button type="submit" class="btn btn-primary">${App.esc(I18n.t('saveChangesBtn'))}</button>
        </div>
      </form>
      `
    );

    document.getElementById('editConcernForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await App.api(`/api/concerns/${concern.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: fd.get('name'),
            category_id: Number(fd.get('category_id')),
            status: fd.get('status'),
            description: fd.get('description'),
            workshop_notes: fd.get('workshop_notes')
          })
        });
        App.closeModal();
        App.showToast(I18n.t('toastConcernUpdated'), 'success');
        if (onSaved) onSaved();
        else this.renderList();
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    });
  },

  openDeleteConfirmModal(id, name) {
    App.openModal(
      I18n.t('deleteConcernTitle'),
      `
      <p>${App.esc(I18n.t('deleteConcernPrompt'))} <strong>${App.esc(name)}</strong>?</p>
      <p style="color:var(--text-muted);font-size:13px;">${App.esc(I18n.t('deleteConcernWarn'))}</p>
      <div class="modal-footer">
        <button type="button" class="btn" onclick="App.closeModal()">${App.esc(I18n.t('cancel'))}</button>
        <button type="button" class="btn btn-danger" id="confirmDeleteConcernBtn">${App.esc(I18n.t('deleteConcernConfirmBtn'))}</button>
      </div>
      `
    );
    document.getElementById('confirmDeleteConcernBtn').addEventListener('click', async () => {
      try {
        await App.api(`/api/concerns/${id}`, { method: 'DELETE' });
        App.closeModal();
        App.showToast(I18n.t('toastConcernDeleted', { name }), 'success');
        if (App.state.currentView === 'assessment') {
          App.navigate('concerns');
        } else {
          this.renderList();
        }
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    });
  },

  async renderAssessment(concernId, activeTab = 'overview') {
    const content = document.getElementById('appContent');
    try {
      const [concern, allConcerns] = await Promise.all([
        App.api(`/api/concerns/${concernId}`),
        App.api('/api/concerns')
      ]);
      this.currentConcern = concern;
      this.allConcernsCache = allConcerns;

      App.setBreadcrumbs([
        { label: I18n.t('navConcerns'), onClick: () => App.navigate('concerns') },
        { label: I18n.concernName(concern.name) }
      ]);

      const p = concern.progress;
      const pct = p.total ? Math.round((p.answered / p.total) * 100) : 0;

      const tabs = [
        { key: 'overview', label: I18n.t('tabOverview'), badge: '' },
        ...concern.sections.map((s) => ({
          key: s.key,
          label: I18n.section(s.key, true),
          badge: `${s.completed}/${s.total}`
        })),
        { key: 'dependencies', label: I18n.t('tabDependencies'), badge: String(concern.dependencies.length) },
        { key: 'decisions', label: I18n.t('tabDecisions'), badge: String(concern.decisions.length) },
        {
          key: 'classification_review',
          label: I18n.t('tabClassificationReview'),
          badge: concern.classification_confirmed ? I18n.t('confirmed') : I18n.t('pending')
        }
      ];

      content.innerHTML = `
        <div class="assessment-header">
          <div class="assessment-header-top">
            <div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <h1 class="page-title" style="margin:0;">${App.esc(I18n.concernName(concern.name))}</h1>
                ${App.statusBadge(concern.status)}
                ${App.classificationBadges(concern)}
              </div>
              <p class="page-subtitle">${App.esc(I18n.category(concern.category_name))} &mdash; ${App.esc(I18n.concernDesc(concern.name, concern.description) || '—')}</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <select class="select" id="headerStatusSelect" style="width:auto;">
                ${['Draft', 'Under Discussion', 'Awaiting Decisions', 'Classified', 'Approved']
                  .map((s) => `<option value="${s}" ${concern.status === s ? 'selected' : ''}>${App.esc(I18n.t('statusPrefix'))}: ${App.esc(I18n.status(s))}</option>`)
                  .join('')}
              </select>
              <button class="btn" id="editMetaBtn">${App.esc(I18n.t('editInfoBtn'))}</button>
              <button class="btn" id="backToListBtn">${I18n.arrowBack()} ${App.esc(I18n.t('allConcernsBack'))}</button>
            </div>
          </div>

          <div style="margin-top:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;flex-wrap:wrap;gap:8px;">
              <span>${App.esc(I18n.t('progressSummary', { answered: p.answered, total: p.total, pct, na: p.notApplicable, nd: p.notDecided }))}</span>
              <span style="color:${p.unresolvedRequiredCount > 0 ? 'var(--warning)' : 'var(--success)'};font-weight:600;">
                ${
                  p.unresolvedRequiredCount > 0
                    ? App.esc(I18n.t('mandatoryUnresolved', { count: p.unresolvedRequiredCount }))
                    : App.esc(I18n.t('allMandatoryResolved'))
                }
              </span>
            </div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill ${pct === 100 ? 'complete' : ''}" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="assessment-layout">
          <aside class="section-nav" id="assessmentNav">
            ${tabs
              .map(
                (t) => `
                <button class="section-nav-btn ${activeTab === t.key ? 'active' : ''}" data-tab="${t.key}">
                  <span>${App.esc(t.label)}</span>
                  ${t.badge ? `<span class="section-nav-count">${App.esc(t.badge)}</span>` : ''}
                </button>
              `
              )
              .join('')}
          </aside>

          <section id="assessmentTabBody"></section>
        </div>
      `;

      document.getElementById('backToListBtn').addEventListener('click', () => App.navigate('concerns'));
      document.getElementById('editMetaBtn').addEventListener('click', () => {
        this.openEditModal(concern, () => this.renderAssessment(concern.id, activeTab));
      });

      document.getElementById('headerStatusSelect').addEventListener('change', async (e) => {
        const nextStatus = e.target.value;
        try {
          await App.api(`/api/concerns/${concern.id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: nextStatus })
          });
          App.showToast(I18n.t('toastStatusUpdated', { status: I18n.status(nextStatus) }), 'success');
          this.renderAssessment(concern.id, activeTab);
        } catch (err) {
          App.showToast(err.message, 'error');
          e.target.value = concern.status;
        }
      });

      document.querySelectorAll('#assessmentNav .section-nav-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          App.state.activeAssessmentTab = btn.dataset.tab;
          this.renderAssessment(concern.id, btn.dataset.tab);
        });
      });

      this.renderAssessmentTab(concern, activeTab);
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger">${App.esc(err.message)}</div>`;
    }
  },

  renderAssessmentTab(concern, tab) {
    const container = document.getElementById('assessmentTabBody');

    if (tab === 'overview') return this.renderOverviewTab(concern, container);
    if (tab === 'dependencies') return this.renderDependenciesTab(concern, container);
    if (tab === 'decisions') return this.renderDecisionsTab(concern, container);
    if (tab === 'classification_review') return this.renderClassificationReviewTab(concern, container);

    const section = concern.sections.find((s) => s.key === tab);
    if (section) {
      this.renderQuestionSectionTab(concern, section, container);
    }
  },

  renderEaRecommendationCard(concern, showPrefillBtn = false) {
    const rec = concern.eaRecommendation;
    if (!rec) return '';
    const isAr = I18n.isRtl();
    const rationale = isAr ? rec.rationaleAr || rec.rationale : rec.rationale;
    const separation = isAr ? rec.separationAr || rec.separation : rec.separation;
    const confirmedTypes = (concern.classifications || []).map((c) => c.classification_type).sort();
    const recTypesSorted = [...rec.types].sort();
    const matchesConfirmed =
      concern.classification_confirmed &&
      confirmedTypes.length === recTypesSorted.length &&
      confirmedTypes.every((t, i) => t === recTypesSorted[i]);
    const badgeHtml = matchesConfirmed
      ? `<span class="badge badge-approved">${App.esc(I18n.t('eaRecMatchesConfirmed'))}</span>`
      : `<span class="badge badge-awaiting">${App.esc(I18n.t('eaRecUnconfirmedBadge'))}</span>`;

    return `
      <div class="card" style="border-inline-start:4px solid var(--purple);background:#fcfaff;">
        <div class="card-header">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <h2 class="card-title">${App.esc(I18n.t('eaRecTitle'))}</h2>
            ${badgeHtml}
          </div>
          ${
            showPrefillBtn
              ? `<button type="button" class="btn btn-sm btn-primary" id="prefillEaRecBtn">${App.esc(I18n.t('eaRecPrefillBtn'))}</button>`
              : ''
          }
        </div>
        <div class="card-body">
          <p style="margin:0 0 8px;">
            <strong>${App.esc(I18n.t('eaRecRecommendedLabel'))}</strong>
            ${rec.types.map((t) => `<span class="badge badge-classified" style="margin-inline-start:4px;">${App.esc(I18n.classification(t))}</span>`).join(' ')}
          </p>
          <p style="margin:0 0 8px;">
            <strong>${App.esc(I18n.t('eaRecWhy'))}</strong> ${App.esc(rationale)}
          </p>
          ${
            separation
              ? `<p style="margin:0 0 8px;"><strong>${App.esc(I18n.t('eaRecSeparation'))}</strong> ${App.esc(separation)}</p>`
              : ''
          }
          ${
            Array.isArray(rec.keyQuestions) && rec.keyQuestions.length > 0
              ? `<p style="margin:0;font-size:12px;color:var(--text-subtle);"><strong>${App.esc(I18n.t('eaRecKeyQuestions'))}</strong> ${rec.keyQuestions.map((q) => App.esc(q)).join(', ')}</p>`
              : ''
          }
        </div>
      </div>
    `;
  },

  renderOverviewTab(concern, container) {
    container.innerHTML = `
      ${this.renderEaRecommendationCard(concern, false)}
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${App.esc(I18n.t('overviewTitle'))}</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="startFirstSectionBtn">${App.esc(I18n.t('continueQuestionnaire'))}</button>
            <button class="btn btn-sm" id="jumpToClassReviewBtn">${App.esc(I18n.t('tabClassificationReview'))}</button>
          </div>
        </div>
        <div class="card-body">
          ${
            !concern.classification_confirmed
              ? `<div class="alert alert-warning">
                  <strong>${App.esc(I18n.t('classificationPendingBanner'))}</strong> ${App.esc(concern.classificationAnalysis.suggestionNote)}
                </div>`
              : `<div class="alert alert-success">
                  <strong>${App.esc(I18n.t('confirmedClassificationBanner'))}</strong> ${concern.classifications.map((c) => App.esc(I18n.classification(c.classification_type))).join(' + ')}
                  <div style="margin-top:4px;font-size:12px;">${App.esc(concern.classification_justification)}</div>
                </div>`
          }

          <h3 style="font-size:14px;margin:16px 0 10px;">${App.esc(I18n.t('sectionCompletionTitle'))}</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${App.esc(I18n.t('colSection'))}</th>
                  <th>${App.esc(I18n.t('colCompleted'))}</th>
                  <th>${App.esc(I18n.t('colMandatoryUnresolved'))}</th>
                  <th>${App.esc(I18n.t('colAction'))}</th>
                </tr>
              </thead>
              <tbody>
                ${concern.sections
                  .map(
                    (s) => `
                  <tr>
                    <td><strong>${App.esc(I18n.section(s.key, false))}</strong></td>
                    <td>${s.completed} / ${s.total}</td>
                    <td>${s.unresolvedRequired > 0 ? `<span class="badge badge-awaiting">${App.esc(I18n.t('pendingCount', { count: s.unresolvedRequired }))}</span>` : `<span class="badge badge-approved">${App.esc(I18n.t('complete'))}</span>`}</td>
                    <td><button class="btn btn-sm jump-sec-btn" data-sec="${s.key}">${App.esc(I18n.t('open'))}</button></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="form-group" style="margin-top:18px;">
            <label class="form-label">${App.esc(I18n.t('workshopNotesLabel'))}</label>
            <textarea class="textarea" id="overviewWorkshopNotes">${App.esc(concern.workshop_notes || '')}</textarea>
            <div style="margin-top:8px;">
              <button class="btn btn-sm btn-primary" id="saveWorkshopNotesBtn">${App.esc(I18n.t('saveWorkshopNotes'))}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${App.esc(I18n.t('recentHistoryTitle'))}</h2>
        </div>
        <div class="card-body">
          ${
            concern.history.length === 0
              ? `<div style="color:var(--text-subtle);">${App.esc(I18n.t('noHistory'))}</div>`
              : `<ul style="margin:0;font-size:13px;">
                  ${concern.history
                    .slice(0, 15)
                    .map(
                      (h) => `
                    <li style="margin-bottom:6px;">
                      <span style="color:var(--text-subtle);font-size:12px;">[${App.formatDate(h.created_at)}]</span>
                      <strong>${App.esc(h.summary)}</strong>
                    </li>
                  `
                    )
                    .join('')}
                </ul>`
          }
        </div>
      </div>
    `;

    document.getElementById('startFirstSectionBtn').addEventListener('click', () => {
      const nextSec = concern.sections.find((s) => s.completed < s.total) || concern.sections[0];
      this.renderAssessment(concern.id, nextSec.key);
    });
    document.getElementById('jumpToClassReviewBtn').addEventListener('click', () => {
      this.renderAssessment(concern.id, 'classification_review');
    });
    container.querySelectorAll('.jump-sec-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.renderAssessment(concern.id, btn.dataset.sec));
    });
    document.getElementById('saveWorkshopNotesBtn').addEventListener('click', async () => {
      try {
        await App.api(`/api/concerns/${concern.id}`, {
          method: 'PUT',
          body: JSON.stringify({ workshop_notes: document.getElementById('overviewWorkshopNotes').value })
        });
        App.showToast(I18n.t('toastNotesSaved'), 'success');
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    });
  },

  renderQuestionSectionTab(concern, section, container) {
    const questions = concern.answers.filter((a) => a.section === section.key);
    const sectionTitle = I18n.section(section.key, false);
    const sectionShort = I18n.section(section.key, true);

    const statusClassMap = {
      Answered: 'status-answered',
      'Not Decided': 'status-not-decided',
      'Not Applicable': 'status-na',
      'Not Answered': 'status-unanswered'
    };

    const renderInput = (q) => {
      const val = q.answer_value || '';
      if (q.input_type === 'single_line') {
        return `<input class="input answer-input" data-qid="${q.question_id}" type="text" value="${App.esc(val)}" placeholder="${App.esc(I18n.t('enterConciseAnswer'))}" />`;
      }
      if (q.input_type === 'multi_line') {
        return `<textarea class="textarea answer-input" data-qid="${q.question_id}" placeholder="${App.esc(I18n.t('recordTeamAnswer'))}">${App.esc(val)}</textarea>`;
      }
      if (q.input_type === 'yes_no_not_decided') {
        return `
          <div class="radio-group" data-qid="${q.question_id}" data-type="yes_no">
            ${['Yes', 'No', 'Not Decided']
              .map(
                (opt) => `
              <label class="choice-pill">
                <input type="radio" name="q_${q.question_id}" value="${opt}" ${val === opt ? 'checked' : ''} />
                <span>${App.esc(I18n.optionLabel(opt))}</span>
              </label>
            `
              )
              .join('')}
          </div>
        `;
      }
      if (q.input_type === 'single_select') {
        return `
          <select class="select answer-input" data-qid="${q.question_id}">
            <option value="">${App.esc(I18n.t('selectOption'))}</option>
            ${q.options
              .map(
                (o) =>
                  `<option value="${App.esc(o.option_value)}" ${val === o.option_value ? 'selected' : ''}>${App.esc(I18n.optionLabel(o.option_label))}</option>`
              )
              .join('')}
          </select>
        `;
      }
      if (q.input_type === 'multi_select') {
        let selected = [];
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) selected = parsed;
        } catch {
          selected = val ? val.split(',').map((s) => s.trim()) : [];
        }
        return `
          <div class="checkbox-group" data-qid="${q.question_id}" data-type="multi_select">
            ${q.options
              .map(
                (o) => `
              <label class="choice-pill">
                <input type="checkbox" value="${App.esc(o.option_value)}" ${selected.includes(o.option_value) ? 'checked' : ''} />
                <span>${App.esc(I18n.optionLabel(o.option_label))}</span>
              </label>
            `
              )
              .join('')}
          </div>
        `;
      }
      return '';
    };

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${App.esc(sectionTitle)}</h2>
            <div style="font-size:12px;color:var(--text-subtle);">
              ${App.esc(I18n.t('resolvedProgressive', { completed: section.completed, total: section.total }))}
            </div>
          </div>
          <button class="btn btn-primary btn-sm save-section-btn">${App.esc(I18n.t('saveSectionBtn'))}</button>
        </div>
        <div class="card-body">
          ${
            questions.length === 0
              ? `<div style="color:var(--text-subtle);">${App.esc(I18n.t('noActiveQuestionsInSection'))}</div>`
              : questions
                  .map((q) => {
                    const qDisplayText = I18n.qText(q);
                    const qDisplayHelp = I18n.qHelp(q);
                    return `
                <div class="question-card ${statusClassMap[q.answer_status] || 'status-unanswered'}" data-qcard="${q.question_id}">
                  <div class="question-top">
                    <div class="question-title">
                      <span class="question-code">${App.esc(q.code)}</span>
                      <span>${App.esc(qDisplayText)}</span>
                      ${q.required ? `<span class="badge badge-req" style="margin-inline-start:6px;">${App.esc(I18n.t('required'))}</span>` : ''}
                    </div>
                  </div>
                  ${qDisplayHelp ? `<div class="question-help">${App.esc(qDisplayHelp)}</div>` : ''}
                  ${
                    q.question_text_snapshot && q.question_text_snapshot !== q.question_text && q.answer_status === 'Answered'
                      ? `<div class="alert alert-info" style="padding:6px 10px;font-size:12px;margin-bottom:8px;">${App.esc(I18n.t('historicalWording', { text: q.question_text_snapshot }))}</div>`
                      : ''
                  }
                  <div class="question-controls">
                    <div>
                      ${renderInput(q)}
                      <input class="input note-input" data-qid="${q.question_id}" type="text" value="${App.esc(q.notes || '')}" placeholder="${App.esc(I18n.t('optionalNotePlaceholder'))}" style="margin-top:8px;font-size:12px;" />
                    </div>
                    <div>
                      <label class="form-label" style="font-size:11px;color:var(--text-subtle);">${App.esc(I18n.t('answerStatusLabel'))}</label>
                      <select class="select status-select" data-qid="${q.question_id}">
                        ${['Not Answered', 'Answered', 'Not Applicable', 'Not Decided']
                          .map((st) => `<option value="${st}" ${q.answer_status === st ? 'selected' : ''}>${App.esc(I18n.answerStatus(st))}</option>`)
                          .join('')}
                      </select>
                    </div>
                  </div>
                </div>
              `;
                  })
                  .join('')
          }

          <div class="card" style="background:var(--surface-alt);margin-top:16px;">
            <div class="card-body">
              <label class="form-label">${App.esc(I18n.t('sectionNotesLabel', { section: sectionShort }))}</label>
              <textarea class="textarea" id="sectionNotesInput" placeholder="${App.esc(I18n.t('sectionNotesPlaceholder'))}">${App.esc(section.notes || '')}</textarea>
            </div>
          </div>

          <div class="sticky-save-bar">
            <span style="font-size:12px;color:var(--text-muted);">${App.esc(I18n.t('progressiveSaveHint'))}</span>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary save-section-btn">${App.esc(I18n.t('saveAnswersBtn'))}</button>
              <button class="btn save-next-btn">${App.esc(I18n.t('saveNextSectionBtn'))} ${I18n.arrowNext()}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.answer-input').forEach((inp) => {
      inp.addEventListener('input', () => {
        const qid = inp.dataset.qid;
        const stSelect = container.querySelector(`.status-select[data-qid="${qid}"]`);
        if (!stSelect) return;
        if (inp.value.trim() === 'Not Decided') {
          stSelect.value = 'Not Decided';
        } else if (inp.value.trim() !== '') {
          stSelect.value = 'Answered';
        }
      });
    });

    container.querySelectorAll('[data-type="yes_no"] input[type="radio"]').forEach((rad) => {
      rad.addEventListener('change', (e) => {
        const qid = e.target.closest('[data-qid]').dataset.qid;
        const stSelect = container.querySelector(`.status-select[data-qid="${qid}"]`);
        stSelect.value = e.target.value === 'Not Decided' ? 'Not Decided' : 'Answered';
      });
    });

    container.querySelectorAll('[data-type="multi_select"] input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        const group = e.target.closest('[data-qid]');
        const qid = group.dataset.qid;
        const checkedCount = group.querySelectorAll('input[type="checkbox"]:checked').length;
        const stSelect = container.querySelector(`.status-select[data-qid="${qid}"]`);
        if (checkedCount > 0) stSelect.value = 'Answered';
      });
    });

    const collectAndSave = async (nextTab) => {
      const payloadAnswers = questions.map((q) => {
        const qid = q.question_id;
        let val = '';
        if (q.input_type === 'yes_no_not_decided') {
          const checked = container.querySelector(`input[name="q_${qid}"]:checked`);
          val = checked ? checked.value : '';
        } else if (q.input_type === 'multi_select') {
          const checked = Array.from(
            container.querySelectorAll(`[data-qid="${qid}"][data-type="multi_select"] input:checked`)
          ).map((c) => c.value);
          val = JSON.stringify(checked);
        } else {
          const el = container.querySelector(`.answer-input[data-qid="${qid}"]`);
          val = el ? el.value : '';
        }

        const statusEl = container.querySelector(`.status-select[data-qid="${qid}"]`);
        const noteEl = container.querySelector(`.note-input[data-qid="${qid}"]`);
        let status = statusEl ? statusEl.value : 'Not Answered';
        if (status === 'Answered' && (!val || val === '[]')) {
          status = 'Not Answered';
        }

        return {
          question_id: qid,
          answer_status: status,
          answer_value: val,
          notes: noteEl ? noteEl.value : ''
        };
      });

      const secNotesVal = document.getElementById('sectionNotesInput').value;

      try {
        await App.api(`/api/concerns/${concern.id}/answers`, {
          method: 'PUT',
          body: JSON.stringify({
            answers: payloadAnswers,
            section_notes: [{ section_key: section.key, notes: secNotesVal }]
          })
        });
        App.showToast(I18n.t('toastSectionSaved', { section: sectionShort }), 'success');
        this.renderAssessment(concern.id, nextTab || section.key);
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    };

    container.querySelectorAll('.save-section-btn').forEach((b) => {
      b.addEventListener('click', () => collectAndSave(null));
    });

    container.querySelector('.save-next-btn').addEventListener('click', () => {
      const idx = concern.sections.findIndex((s) => s.key === section.key);
      const next = idx >= 0 && idx < concern.sections.length - 1 ? concern.sections[idx + 1].key : 'dependencies';
      collectAndSave(next);
    });
  },

  renderDependenciesTab(concern, container) {
    const otherConcerns = this.allConcernsCache.filter((c) => c.id !== concern.id);

    const buildConcernSvg = () => {
      const outgoing = concern.dependencies;
      const incoming = concern.dependents;
      if (outgoing.length === 0 && incoming.length === 0) {
        return `<div style="color:var(--text-subtle);font-size:13px;padding:12px;">${App.esc(I18n.t('addDepEmptyDiagram'))}</div>`;
      }
      const rows = Math.max(outgoing.length, incoming.length, 1);
      const height = Math.max(200, rows * 58 + 50);
      const centerY = height / 2;

      const incNodes = incoming
        .map((d, i) => {
          const y = 35 + i * 54;
          return `
            <line x1="210" y1="${y + 18}" x2="360" y2="${centerY}" stroke="${d.is_mandatory ? '#1d4ed8' : '#94a3b8'}" stroke-width="2" ${d.is_mandatory ? '' : 'stroke-dasharray="5,4"'} />
            <rect x="16" y="${y}" width="194" height="36" rx="6" fill="#eff6ff" stroke="#93c5fd" />
            <text x="113" y="${y + 22}" text-anchor="middle" font-size="12" font-weight="600" fill="#1e3a8a">${App.esc(d.source_concern_name.slice(0, 24))}</text>
          `;
        })
        .join('');

      const outNodes = outgoing
        .map((d, i) => {
          const y = 35 + i * 54;
          const label = d.target_concern_name || d.target_name;
          const isExternal = !d.target_concern_id;
          return `
            <line x1="560" y1="${centerY}" x2="700" y2="${y + 18}" stroke="${d.is_mandatory ? '#b45309' : '#94a3b8'}" stroke-width="2" ${d.is_mandatory ? '' : 'stroke-dasharray="5,4"'} />
            <rect x="700" y="${y}" width="204" height="36" rx="6" fill="${isExternal ? '#fff7ed' : '#f8fafc'}" stroke="${isExternal ? '#fdba74' : '#cbd5e1'}" />
            <text x="802" y="${y + 16}" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">${App.esc(label.slice(0, 24))}</text>
            <text x="802" y="${y + 29}" text-anchor="middle" font-size="10" fill="#64748b">${App.esc(I18n.depType(d.dependency_type))} (${App.esc(d.is_mandatory ? I18n.t('mandatory') : I18n.t('optional'))})</text>
          `;
        })
        .join('');

      return `
        <svg viewBox="0 0 920 ${height}" style="width:100%;max-height:360px;direction:ltr;">
          <text x="113" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">${App.esc(I18n.t('svgConsumers'))}</text>
          <text x="460" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">${App.esc(I18n.t('svgCurrent'))}</text>
          <text x="802" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">${App.esc(I18n.t('svgUpstream'))}</text>
          ${incNodes}
          ${outNodes}
          <rect x="360" y="${centerY - 26}" width="200" height="52" rx="8" fill="#0f2942" />
          <text x="460" y="${centerY + 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">${App.esc(concern.name.slice(0, 24))}</text>
        </svg>
      `;
    };

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${App.esc(I18n.t('depsTabTitle'))}</h2>
            <div style="font-size:12px;color:var(--text-subtle);">${App.esc(I18n.t('depsTabSubtitle', { name: concern.name }))}</div>
          </div>
          <button class="btn btn-primary btn-sm" id="addDepBtn">${App.esc(I18n.t('addDepBtn'))}</button>
        </div>
        <div class="card-body">
          <div class="svg-diagram-box" style="margin-bottom:16px;">
            ${buildConcernSvg()}
          </div>

          <h3 style="font-size:14px;margin:0 0 10px;">${App.esc(I18n.t('upstreamDepsTitle', { count: concern.dependencies.length }))}</h3>
          <div class="table-wrap" style="margin-bottom:20px;">
            <table>
              <thead>
                <tr>
                  <th>${App.esc(I18n.t('colDependsOn'))}</th>
                  <th>${App.esc(I18n.t('colType'))}</th>
                  <th>${App.esc(I18n.t('colCriticality'))}</th>
                  <th>${App.esc(I18n.t('colDescription'))}</th>
                  <th style="width:140px;">${App.esc(I18n.t('colActions'))}</th>
                </tr>
              </thead>
              <tbody>
                ${
                  concern.dependencies.length === 0
                    ? `<tr><td colspan="5" style="color:var(--text-subtle);">${App.esc(I18n.t('noOutgoingDeps'))}</td></tr>`
                    : concern.dependencies
                        .map((d) => {
                          const name = d.target_concern_name || d.target_name;
                          return `
                            <tr>
                              <td>
                                <strong>${App.esc(name)}</strong>
                                ${d.target_concern_id ? '' : `<span class="badge badge-unclassified" style="margin-inline-start:6px;">${App.esc(I18n.t('external'))}</span>`}
                              </td>
                              <td>${App.esc(I18n.depType(d.dependency_type))}</td>
                              <td>${d.is_mandatory ? `<span class="badge badge-req">${App.esc(I18n.t('mandatory'))}</span>` : `<span class="badge badge-draft">${App.esc(I18n.t('optional'))}</span>`}</td>
                              <td>${App.esc(d.description || '—')}</td>
                              <td>
                                <div class="table-actions">
                                  <button class="btn btn-sm edit-dep-btn" data-depid="${d.id}">${App.esc(I18n.t('edit'))}</button>
                                  <button class="btn btn-danger btn-sm del-dep-btn" data-depid="${d.id}">${App.esc(I18n.t('remove'))}</button>
                                </div>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>

          <h3 style="font-size:14px;margin:0 0 10px;">${App.esc(I18n.t('downstreamDepsTitle', { count: concern.dependents.length }))}</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${App.esc(I18n.t('colDependingOn', { name: concern.name }))}</th>
                  <th>${App.esc(I18n.t('colType'))}</th>
                  <th>${App.esc(I18n.t('colCriticality'))}</th>
                  <th>${App.esc(I18n.t('colDescription'))}</th>
                </tr>
              </thead>
              <tbody>
                ${
                  concern.dependents.length === 0
                    ? `<tr><td colspan="4" style="color:var(--text-subtle);">${App.esc(I18n.t('noIncomingDeps'))}</td></tr>`
                    : concern.dependents
                        .map(
                          (d) => `
                        <tr>
                          <td><a href="#" class="open-dep-concern" data-cid="${d.source_concern_id}" style="font-weight:600;color:var(--primary);">${App.esc(d.source_concern_name)}</a></td>
                          <td>${App.esc(I18n.depType(d.dependency_type))}</td>
                          <td>${App.esc(d.is_mandatory ? I18n.t('mandatory') : I18n.t('optional'))}</td>
                          <td>${App.esc(d.description || '—')}</td>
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

    const openDepModal = (existingDep = null) => {
      App.openModal(
        existingDep ? I18n.t('editDepTitle') : I18n.t('addDepTitle', { name: concern.name }),
        `
        <form id="depForm">
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('existingConcernLabel'))}</label>
            <select class="select" name="target_concern_id" id="depTargetSelect">
              <option value="">${App.esc(I18n.t('externalCustomOpt'))}</option>
              ${otherConcerns
                .map(
                  (oc) =>
                    `<option value="${oc.id}" ${existingDep && existingDep.target_concern_id === oc.id ? 'selected' : ''}>${App.esc(oc.name)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="form-group" id="customTargetGroup">
            <label class="form-label">${App.esc(I18n.t('customTargetLabel'))}</label>
            <input class="input" name="target_name" id="depTargetName" value="${App.esc(existingDep ? existingDep.target_name : '')}" placeholder="${App.esc(I18n.t('customTargetPlaceholder'))}" />
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">${App.esc(I18n.t('depTypeLabel'))}</label>
              <select class="select" name="dependency_type">
                ${['Runtime', 'Authentication/Security', 'Data', 'Messaging/Async', 'Observability', 'Infrastructure', 'Build/SDK']
                  .map((t) => `<option value="${t}" ${existingDep && existingDep.dependency_type === t ? 'selected' : ''}>${App.esc(I18n.depType(t))}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${App.esc(I18n.t('criticalityLabel'))}</label>
              <select class="select" name="is_mandatory">
                <option value="1" ${!existingDep || existingDep.is_mandatory ? 'selected' : ''}>${App.esc(I18n.t('mandatory'))}</option>
                <option value="0" ${existingDep && !existingDep.is_mandatory ? 'selected' : ''}>${App.esc(I18n.t('optional'))}</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('descriptionLabel'))}</label>
            <textarea class="textarea" name="description" placeholder="${App.esc(I18n.t('depDescPlaceholder'))}">${App.esc(existingDep ? existingDep.description : '')}</textarea>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn" onclick="App.closeModal()">${App.esc(I18n.t('cancel'))}</button>
            <button type="submit" class="btn btn-primary">${App.esc(existingDep ? I18n.t('saveDepBtn') : I18n.t('addDepSubmitBtn'))}</button>
          </div>
        </form>
        `
      );

      const sel = document.getElementById('depTargetSelect');
      const customGrp = document.getElementById('customTargetGroup');
      const syncVis = () => {
        customGrp.style.display = sel.value ? 'none' : 'block';
      };
      sel.addEventListener('change', syncVis);
      syncVis();

      document.getElementById('depForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const targetId = fd.get('target_concern_id') ? Number(fd.get('target_concern_id')) : null;
        const payload = {
          target_concern_id: targetId,
          target_name: fd.get('target_name'),
          dependency_type: fd.get('dependency_type'),
          is_mandatory: fd.get('is_mandatory') === '1',
          description: fd.get('description')
        };
        try {
          if (existingDep) {
            await App.api(`/api/concerns/${concern.id}/dependencies/${existingDep.id}`, {
              method: 'PUT',
              body: JSON.stringify(payload)
            });
          } else {
            await App.api(`/api/concerns/${concern.id}/dependencies`, {
              method: 'POST',
              body: JSON.stringify(payload)
            });
          }
          App.closeModal();
          App.showToast(I18n.t('toastDepSaved'), 'success');
          this.renderAssessment(concern.id, 'dependencies');
        } catch (err) {
          App.showToast(err.message, 'error');
        }
      });
    };

    document.getElementById('addDepBtn').addEventListener('click', () => openDepModal(null));
    container.querySelectorAll('.edit-dep-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dep = concern.dependencies.find((d) => d.id === Number(btn.dataset.depid));
        if (dep) openDepModal(dep);
      });
    });
    container.querySelectorAll('.del-dep-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await App.api(`/api/concerns/${concern.id}/dependencies/${btn.dataset.depid}`, { method: 'DELETE' });
          App.showToast(I18n.t('toastDepRemoved'), 'success');
          this.renderAssessment(concern.id, 'dependencies');
        } catch (err) {
          App.showToast(err.message, 'error');
        }
      });
    });
    container.querySelectorAll('.open-dep-concern').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        App.navigate('assessment', { id: Number(a.dataset.cid), tab: 'overview' });
      });
    });
  },

  renderDecisionsTab(concern, container) {
    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${App.esc(I18n.t('decisionsTitle'))}</h2>
            <div style="font-size:12px;color:var(--text-subtle);">${App.esc(I18n.t('decisionsSubtitle'))}</div>
          </div>
          <button class="btn btn-primary btn-sm" id="addDecisionBtn">${App.esc(I18n.t('recordDecisionBtn'))}</button>
        </div>
        <div class="card-body">
          ${
            concern.decisions.length === 0
              ? `<div style="color:var(--text-subtle);">${App.esc(I18n.t('noDecisions'))}</div>`
              : concern.decisions
                  .map(
                    (d) => `
                  <div class="card" style="margin-bottom:14px;border-inline-start:4px solid var(--primary);">
                    <div class="card-header">
                      <div>
                        <strong>${App.esc(d.title)}</strong>
                        <div style="font-size:12px;color:var(--text-subtle);margin-top:2px;">
                          ${App.esc(I18n.t('dateLabel'))}: ${App.esc(d.decision_date || 'N/A')} &middot; ${App.esc(I18n.t('participantsLabel'))}: ${App.esc(d.participants || I18n.t('notSpecified'))}
                        </div>
                      </div>
                      <div style="display:flex;gap:8px;align-items:center;">
                        ${App.decisionStatusBadge(d.status)}
                        <button class="btn btn-sm edit-dec-btn" data-decid="${d.id}">${App.esc(I18n.t('edit'))}</button>
                        <button class="btn btn-danger btn-sm del-dec-btn" data-decid="${d.id}">${App.esc(I18n.t('delete'))}</button>
                      </div>
                    </div>
                    <div class="card-body">
                      ${d.context ? `<p style="margin:0 0 8px;"><strong>${App.esc(I18n.t('contextLabel'))}:</strong> ${App.esc(d.context)}</p>` : ''}
                      ${
                        d.options && d.options.length > 0
                          ? `<div style="margin-bottom:8px;">
                              <strong>${App.esc(I18n.t('optionsConsideredLabel'))}:</strong>
                              <ul style="margin:4px 0 0;font-size:13px;">
                                ${d.options
                                  .map(
                                    (o) =>
                                      `<li><strong>${App.esc(o.option_title)}</strong> ${o.is_selected ? `<span class="badge badge-accepted">${App.esc(I18n.t('selectedBadge'))}</span>` : ''} ${o.pros ? `&mdash; <em>${App.esc(I18n.t('prosLabel'))}:</em> ${App.esc(o.pros)}` : ''} ${o.cons ? `| <em>${App.esc(I18n.t('consLabel'))}:</em> ${App.esc(o.cons)}` : ''}</li>`
                                  )
                                  .join('')}
                              </ul>
                            </div>`
                          : d.options_considered
                            ? `<p style="margin:0 0 8px;"><strong>${App.esc(I18n.t('optionsConsideredLabel'))}:</strong> ${App.esc(d.options_considered)}</p>`
                            : ''
                      }
                      <p style="margin:0 0 8px;"><strong>${App.esc(I18n.t('selectedOptionLabel'))}:</strong> ${App.esc(d.selected_option || '—')}</p>
                      <p style="margin:0 0 8px;"><strong>${App.esc(I18n.t('reasoningLabel'))}:</strong> ${App.esc(d.reasoning || '—')}</p>
                      <p style="margin:0;"><strong>${App.esc(I18n.t('consequencesLabel'))}:</strong> ${App.esc(d.consequences || '—')}</p>
                    </div>
                  </div>
                `
                  )
                  .join('')
          }
        </div>
      </div>
    `;

    const openDecisionModal = (existing = null) => {
      const initialOpts =
        existing && existing.options && existing.options.length > 0
          ? existing.options
          : [{ option_title: '', pros: '', cons: '', is_selected: 0 }];

      const renderOptionRow = (opt = {}) => `
        <div class="dec-opt-row" style="border:1px solid var(--border);padding:8px;border-radius:6px;margin-bottom:8px;background:var(--surface-alt);">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
            <input class="input opt-title" placeholder="${App.esc(I18n.t('optionTitlePlaceholder'))}" value="${App.esc(opt.option_title || '')}" />
            <label style="display:flex;align-items:center;gap:4px;white-space:nowrap;font-size:12px;">
              <input type="checkbox" class="opt-selected" ${opt.is_selected ? 'checked' : ''} /> ${App.esc(I18n.t('selectedBadge'))}
            </label>
            <button type="button" class="btn btn-danger btn-sm remove-opt-btn">&times;</button>
          </div>
          <div class="form-grid" style="gap:8px;">
            <input class="input opt-pros" placeholder="${App.esc(I18n.t('prosPlaceholder'))}" value="${App.esc(opt.pros || '')}" />
            <input class="input opt-cons" placeholder="${App.esc(I18n.t('consPlaceholder'))}" value="${App.esc(opt.cons || '')}" />
          </div>
        </div>
      `;

      App.openModal(
        existing ? I18n.t('editDecisionTitle') : I18n.t('recordDecisionTitle', { name: concern.name }),
        `
        <form id="decisionForm">
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('decisionTitleLabel'))}</label>
            <input class="input" name="title" required value="${App.esc(existing ? existing.title : '')}" placeholder="${App.esc(I18n.t('decisionTitlePlaceholder'))}" />
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">${App.esc(I18n.t('statusLabel'))}</label>
              <select class="select" name="status">
                ${['Proposed', 'Accepted', 'Rejected', 'Superseded']
                  .map((s) => `<option value="${s}" ${existing && existing.status === s ? 'selected' : ''}>${App.esc(I18n.decisionStatus(s))}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${App.esc(I18n.t('decisionDateLabel'))}</label>
              <input class="input" name="decision_date" type="date" value="${App.esc(existing ? existing.decision_date : new Date().toISOString().slice(0, 10))}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('participantsLabel'))}</label>
            <input class="input" name="participants" value="${App.esc(existing ? existing.participants : '')}" placeholder="${App.esc(I18n.t('participantsPlaceholder'))}" />
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('contextLabel'))}</label>
            <textarea class="textarea" name="context" placeholder="${App.esc(I18n.t('contextPlaceholder'))}">${App.esc(existing ? existing.context : '')}</textarea>
          </div>
          <div class="form-group">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label class="form-label" style="margin:0;">${App.esc(I18n.t('optionsConsideredLabel'))}</label>
              <button type="button" class="btn btn-sm" id="addDecOptionBtn">${App.esc(I18n.t('addOptionBtn'))}</button>
            </div>
            <div id="decOptionsList">${initialOpts.map(renderOptionRow).join('')}</div>
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('selectedOptionLabel'))}</label>
            <input class="input" name="selected_option" value="${App.esc(existing ? existing.selected_option : '')}" placeholder="${App.esc(I18n.t('selectedOptionPlaceholder'))}" />
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('reasoningLabel'))}</label>
            <textarea class="textarea" name="reasoning" placeholder="${App.esc(I18n.t('reasoningPlaceholder'))}">${App.esc(existing ? existing.reasoning : '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('consequencesLabel'))}</label>
            <textarea class="textarea" name="consequences" placeholder="${App.esc(I18n.t('consequencesPlaceholder'))}">${App.esc(existing ? existing.consequences : '')}</textarea>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn" onclick="App.closeModal()">${App.esc(I18n.t('cancel'))}</button>
            <button type="submit" class="btn btn-primary">${App.esc(existing ? I18n.t('updateDecisionBtn') : I18n.t('saveDecisionBtn'))}</button>
          </div>
        </form>
        `
      );

      const optsList = document.getElementById('decOptionsList');
      const bindRemove = () => {
        optsList.querySelectorAll('.remove-opt-btn').forEach((btn) => {
          btn.onclick = () => btn.closest('.dec-opt-row').remove();
        });
      };
      bindRemove();

      document.getElementById('addDecOptionBtn').addEventListener('click', () => {
        optsList.insertAdjacentHTML('beforeend', renderOptionRow());
        bindRemove();
      });

      document.getElementById('decisionForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const options = Array.from(optsList.querySelectorAll('.dec-opt-row'))
          .map((row) => ({
            option_title: row.querySelector('.opt-title').value.trim(),
            pros: row.querySelector('.opt-pros').value.trim(),
            cons: row.querySelector('.opt-cons').value.trim(),
            is_selected: row.querySelector('.opt-selected').checked
          }))
          .filter((o) => o.option_title);

        const payload = {
          concern_id: concern.id,
          title: fd.get('title'),
          status: fd.get('status'),
          decision_date: fd.get('decision_date'),
          participants: fd.get('participants'),
          context: fd.get('context'),
          selected_option: fd.get('selected_option'),
          reasoning: fd.get('reasoning'),
          consequences: fd.get('consequences'),
          options
        };

        try {
          if (existing) {
            await App.api(`/api/decisions/${existing.id}`, {
              method: 'PUT',
              body: JSON.stringify(payload)
            });
          } else {
            await App.api('/api/decisions', {
              method: 'POST',
              body: JSON.stringify(payload)
            });
          }
          App.closeModal();
          App.showToast(I18n.t('toastDecisionSaved'), 'success');
          this.renderAssessment(concern.id, 'decisions');
        } catch (err) {
          App.showToast(err.message, 'error');
        }
      });
    };

    document.getElementById('addDecisionBtn').addEventListener('click', () => openDecisionModal(null));
    container.querySelectorAll('.edit-dec-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dec = concern.decisions.find((d) => d.id === Number(btn.dataset.decid));
        if (dec) openDecisionModal(dec);
      });
    });
    container.querySelectorAll('.del-dec-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await App.api(`/api/decisions/${btn.dataset.decid}`, { method: 'DELETE' });
          App.showToast(I18n.t('toastDecisionDeleted'), 'success');
          this.renderAssessment(concern.id, 'decisions');
        } catch (err) {
          App.showToast(err.message, 'error');
        }
      });
    });
  },

  renderClassificationReviewTab(concern, container) {
    const analysis = concern.classificationAnalysis;
    const confirmedTypes = concern.classifications.map((c) => c.classification_type);

    container.innerHTML = `
      <div class="alert alert-info">
        ${App.esc(I18n.t('classReviewNotice'))}
      </div>

      ${this.renderEaRecommendationCard(concern, true)}

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${App.esc(I18n.t('systemAnalysisTitle'))}</h2>
        </div>
        <div class="card-body">
          <p style="margin:0;"><strong>${App.esc(I18n.t('analysisFindingLabel'))}</strong> ${App.esc(analysis.suggestionNote)}</p>
          ${
            analysis.suggested.length > 0
              ? `<p style="margin:8px 0 0;"><strong>${App.esc(I18n.t('suggestedTypesLabel'))}</strong> ${analysis.suggested.map((s) => `<span class="badge badge-classified">${App.esc(I18n.classification(s))}</span>`).join(' ')}</p>`
              : ''
          }
        </div>
      </div>

      <div class="analysis-grid">
        ${analysis.categories
          .map((cat) => {
            const isSuggested = analysis.suggested.includes(cat.type);
            return `
              <div class="analysis-card ${isSuggested ? 'suggested' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                  <strong style="font-size:15px;">${App.esc(I18n.classification(cat.type))}</strong>
                  <div style="display:flex;gap:6px;">
                    ${isSuggested ? `<span class="badge badge-classified">${App.esc(I18n.t('suggestedBadge'))}</span>` : ''}
                    <span class="badge badge-draft">${App.esc(I18n.t('evidenceScore', { score: cat.score }))}</span>
                  </div>
                </div>
                <p style="margin:0 0 10px;font-size:13px;color:var(--text-muted);">${App.esc(cat.summary)}</p>

                <div style="margin-bottom:8px;">
                  <strong style="font-size:12px;color:var(--success);">${App.esc(I18n.t('supportingAnswers', { count: cat.supportingAnswers.length }))}</strong>
                  ${
                    cat.supportingAnswers.length === 0
                      ? `<div style="font-size:12px;color:var(--text-subtle);">${App.esc(I18n.t('noneRecordedYet'))}</div>`
                      : `<ul class="evidence-list">${cat.supportingAnswers
                          .map((a) => `<li><strong>${App.esc(a.code)}</strong> (${App.esc(I18n.optionLabel(a.answer))}): ${App.esc(a.reason)}</li>`)
                          .join('')}</ul>`
                  }
                </div>

                <div style="margin-bottom:8px;">
                  <strong style="font-size:12px;color:var(--danger);">${App.esc(I18n.t('contradictingAnswers', { count: cat.contradictingAnswers.length }))}</strong>
                  ${
                    cat.contradictingAnswers.length === 0
                      ? `<div style="font-size:12px;color:var(--text-subtle);">${App.esc(I18n.t('noneLabel'))}</div>`
                      : `<ul class="evidence-list">${cat.contradictingAnswers
                          .map((a) => `<li><strong>${App.esc(a.code)}</strong> (${App.esc(I18n.optionLabel(a.answer))}): ${App.esc(a.reason)}</li>`)
                          .join('')}</ul>`
                  }
                </div>

                <div>
                  <strong style="font-size:12px;color:var(--text-muted);">${App.esc(I18n.t('considerationsLabel'))}</strong>
                  <ul class="evidence-list" style="color:var(--text-subtle);">
                    ${cat.considerations.map((c) => `<li>${App.esc(c)}</li>`).join('')}
                  </ul>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${App.esc(I18n.t('explicitConfirmTitle'))}</h2>
            <div style="font-size:12px;color:var(--text-subtle);">
              ${App.esc(concern.classification_confirmed ? I18n.t('confirmedSub') : I18n.t('notConfirmedSub'))}
            </div>
          </div>
          ${concern.classification_confirmed ? `<span class="badge badge-approved">${App.esc(I18n.t('confirmed'))}</span>` : `<span class="badge badge-awaiting">${App.esc(I18n.t('awaitingConfirmBadge'))}</span>`}
        </div>
        <div class="card-body">
          <form id="confirmClassificationForm">
            <div class="form-group">
              <label class="form-label">${App.esc(I18n.t('selectFinalTypesLabel'))}</label>
              <div class="checkbox-group" id="classTypeCheckboxes">
                ${[
                  'Shared Library / SDK',
                  'Platform Service',
                  'Infrastructure Service',
                  'Application / Module-Level'
                ]
                  .map(
                    (type) => `
                  <label class="choice-pill">
                    <input type="checkbox" name="classification_type" value="${type}" ${confirmedTypes.includes(type) ? 'checked' : ''} />
                    <span>${App.esc(I18n.classification(type))}</span>
                  </label>
                `
                  )
                  .join('')}
              </div>
              <div class="form-hint">${App.esc(I18n.t('multiTypeHint'))}</div>
            </div>

            <div class="form-group" id="separationGroup" style="display:none;">
              <label class="form-label">${App.esc(I18n.t('separationLabel'))}</label>
              <textarea class="textarea" name="multi_classification_separation" id="separationInput" placeholder="${App.esc(I18n.t('separationPlaceholder'))}">${App.esc(concern.multi_classification_separation || '')}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label">${App.esc(I18n.t('justificationLabel'))}</label>
              <textarea class="textarea" name="classification_justification" required placeholder="${App.esc(I18n.t('justificationPlaceholder'))}">${App.esc(concern.classification_justification || '')}</textarea>
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">${App.esc(I18n.t('execModelLabel'))}</label>
                <input class="input" name="execution_model" value="${App.esc(concern.execution_model || '')}" placeholder="${App.esc(I18n.t('execModelPlaceholder'))}" />
              </div>
              <div class="form-group">
                <label class="form-label">${App.esc(I18n.t('dataOwnershipLabel'))}</label>
                <input class="input" name="data_ownership" value="${App.esc(concern.data_ownership || '')}" placeholder="${App.esc(I18n.t('dataOwnershipPlaceholder'))}" />
              </div>
              <div class="form-group">
                <label class="form-label">${App.esc(I18n.t('deployModelLabel'))}</label>
                <input class="input" name="deployment_model" value="${App.esc(concern.deployment_model || '')}" placeholder="${App.esc(I18n.t('deployModelPlaceholder'))}" />
              </div>
              <div class="form-group">
                <label class="form-label">${App.esc(I18n.t('commMechLabel'))}</label>
                <input class="input" name="communication_mechanism" value="${App.esc(concern.communication_mechanism || '')}" placeholder="${App.esc(I18n.t('commMechPlaceholder'))}" />
              </div>
              <div class="form-group">
                <label class="form-label">${App.esc(I18n.t('availReqLabel'))}</label>
                <input class="input" name="availability_requirements" value="${App.esc(concern.availability_requirements || '')}" placeholder="${App.esc(I18n.t('availReqPlaceholder'))}" />
              </div>
              <div class="form-group">
                <label class="form-label">${App.esc(I18n.t('perfReqLabel'))}</label>
                <input class="input" name="performance_requirements" value="${App.esc(concern.performance_requirements || '')}" placeholder="${App.esc(I18n.t('perfReqPlaceholder'))}" />
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button type="submit" class="btn btn-success">${App.esc(I18n.t('confirmClassificationBtn'))}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const checkboxes = Array.from(document.querySelectorAll('#classTypeCheckboxes input[type="checkbox"]'));
    const sepGroup = document.getElementById('separationGroup');
    const syncSep = () => {
      const checkedCount = checkboxes.filter((cb) => cb.checked).length;
      sepGroup.style.display = checkedCount > 1 ? 'block' : 'none';
    };
    checkboxes.forEach((cb) => cb.addEventListener('change', syncSep));
    syncSep();

    const prefillBtn = document.getElementById('prefillEaRecBtn');
    if (prefillBtn && concern.eaRecommendation) {
      prefillBtn.addEventListener('click', () => {
        const rec = concern.eaRecommendation;
        const isAr = I18n.isRtl();
        checkboxes.forEach((cb) => {
          cb.checked = rec.types.includes(cb.value);
        });
        syncSep();
        const form = document.getElementById('confirmClassificationForm');
        const justEl = form.querySelector('[name="classification_justification"]');
        const sepEl = form.querySelector('[name="multi_classification_separation"]');
        if (justEl) {
          justEl.value = isAr ? rec.rationaleAr || rec.rationale : rec.rationale;
        }
        if (sepEl && (rec.separation || rec.separationAr)) {
          sepEl.value = isAr ? rec.separationAr || rec.separation : rec.separation;
        }
        App.showToast(I18n.t('eaRecPrefilledToast'), 'info');
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    document.getElementById('confirmClassificationForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const selected = checkboxes.filter((cb) => cb.checked).map((cb, idx) => ({
        type: cb.value,
        is_primary: idx === 0
      }));

      try {
        await App.api(`/api/concerns/${concern.id}/classification`, {
          method: 'PUT',
          body: JSON.stringify({
            classifications: selected,
            classification_justification: fd.get('classification_justification'),
            multi_classification_separation: fd.get('multi_classification_separation'),
            execution_model: fd.get('execution_model'),
            data_ownership: fd.get('data_ownership'),
            deployment_model: fd.get('deployment_model'),
            communication_mechanism: fd.get('communication_mechanism'),
            availability_requirements: fd.get('availability_requirements'),
            performance_requirements: fd.get('performance_requirements')
          })
        });
        App.showToast(I18n.t('toastClassConfirmed'), 'success');
        this.renderAssessment(concern.id, 'classification_review');
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    });
  }
};
