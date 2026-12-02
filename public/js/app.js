window.App = {
  state: {
    currentView: 'dashboard',
    categories: [],
    sections: [],
    activeConcernId: null,
    activeAssessmentTab: 'overview'
  },

  async init() {
    this.applyStaticTranslations();
    this.bindGlobalEvents();
    try {
      const meta = await this.api('/api/categories');
      this.state.categories = meta.categories || [];
      this.state.sections = meta.sections || [];
    } catch (err) {
      this.showToast('Failed to load initial metadata: ' + err.message, 'error');
    }
    this.navigate('dashboard');
  },

  applyStaticTranslations() {
    document.title = I18n.t('appTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = I18n.t(el.dataset.i18n);
    });
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      langBtn.textContent = I18n.t('langButton');
    }
  },

  bindGlobalEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('sidebar').classList.remove('open');
        this.navigate(btn.dataset.view);
      });
    });

    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });

    document.getElementById('langToggleBtn').addEventListener('click', () => {
      I18n.toggle();
      this.applyStaticTranslations();
      this.navigate(this.state.currentView, {
        id: this.state.activeConcernId,
        tab: this.state.activeAssessmentTab
      });
    });

    document.getElementById('globalAddConcernBtn').addEventListener('click', () => {
      window.ConcernsView.openCreateModal();
    });

    document.getElementById('modalCloseBtn').addEventListener('click', () => this.closeModal());
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') this.closeModal();
    });
  },

  async api(url, options = {}) {
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options
    };
    const res = await fetch(url, config);
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = (data && data.error) || `Request failed (${res.status})`;
      const err = new Error(msg);
      err.payload = data;
      throw err;
    }
    return data;
  },

  navigate(view, params = {}) {
    this.state.currentView = view;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const isMatch =
        btn.dataset.view === view ||
        (view === 'assessment' && btn.dataset.view === 'concerns');
      btn.classList.toggle('active', isMatch);
    });

    const content = document.getElementById('appContent');
    content.innerHTML = `<div class="loading-state">${this.esc(I18n.t('loading'))}</div>`;

    if (view === 'dashboard') {
      this.setBreadcrumbs([{ label: I18n.t('navDashboard') }]);
      this.renderDashboard();
    } else if (view === 'concerns') {
      this.setBreadcrumbs([{ label: I18n.t('navConcerns') }]);
      window.ConcernsView.renderList();
    } else if (view === 'assessment') {
      this.state.activeConcernId = params.id;
      this.state.activeAssessmentTab = params.tab || 'overview';
      window.ConcernsView.renderAssessment(params.id, this.state.activeAssessmentTab);
    } else if (view === 'questions') {
      this.setBreadcrumbs([{ label: I18n.t('navQuestions') }]);
      window.QuestionsView.render();
    } else if (view === 'dependencies') {
      this.setBreadcrumbs([{ label: I18n.t('navDependencies') }]);
      window.BlueprintView.renderDependencyMap();
    } else if (view === 'blueprint') {
      this.setBreadcrumbs([{ label: I18n.t('navBlueprint') }]);
      window.BlueprintView.renderBlueprint();
    }
  },

  setBreadcrumbs(items) {
    const el = document.getElementById('breadcrumbs');
    el.innerHTML = items
      .map((item, idx) => {
        if (item.onClick && idx < items.length - 1) {
          return `<span class="crumb-link" data-crumb-idx="${idx}">${this.esc(item.label)}</span>`;
        }
        return `<span>${this.esc(item.label)}</span>`;
      })
      .join(' <span style="color:#94a3b8;margin:0 4px;">/</span> ');

    items.forEach((item, idx) => {
      if (item.onClick) {
        const node = el.querySelector(`[data-crumb-idx="${idx}"]`);
        if (node) node.addEventListener('click', item.onClick);
      }
    });
  },

  async renderDashboard() {
    const content = document.getElementById('appContent');
    try {
      const [data, allConcerns] = await Promise.all([
        this.api('/api/concerns/dashboard'),
        this.api('/api/concerns')
      ]);
      const m = data.metrics;
      const groups = [
        { key: 'Platform Service', title: I18n.classification('Platform Service'), desc: I18n.t('groupDescPlatform'), badge: 'badge-platform' },
        { key: 'Infrastructure Service', title: I18n.classification('Infrastructure Service'), desc: I18n.t('groupDescInfra'), badge: 'badge-infra' },
        { key: 'Shared Library / SDK', title: I18n.classification('Shared Library / SDK'), desc: I18n.t('groupDescLib'), badge: 'badge-lib' },
        { key: 'Application / Module-Level', title: I18n.classification('Application / Module-Level'), desc: I18n.t('groupDescApp'), badge: 'badge-app' },
        { key: 'Unclassified', title: I18n.t('awaitingClassificationTitle'), desc: I18n.t('groupDescUnclassified'), badge: 'badge-unclassified' }
      ];

      content.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">${this.esc(I18n.t('dashTitle'))}</h1>
            <p class="page-subtitle">${this.esc(I18n.t('dashSubtitle'))}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn" id="dashViewConcernsBtn">${this.esc(I18n.t('manageConcerns'))}</button>
            <button class="btn" id="dashBlueprintBtn">${this.esc(I18n.t('generateBlueprint'))}</button>
            <button class="btn btn-primary" id="dashAddConcernBtn">${this.esc(I18n.t('addConcernBtn'))}</button>
          </div>
        </div>

        <div class="kpi-grid kpi-grid-dash">
          <div class="kpi-card">
            <div class="kpi-label">${this.esc(I18n.t('kpiTotalConcerns'))}</div>
            <div class="kpi-value">${m.totalConcerns}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiUnderDiscussionHint', { count: m.underDiscussion }))}</div>
          </div>
          <div class="kpi-card kpi-platform">
            <div class="kpi-label">${this.esc(I18n.t('kpiPlatformServices'))}</div>
            <div class="kpi-value" style="color:var(--purple);">${m.platformServicesCount}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiPlatformHint'))}</div>
          </div>
          <div class="kpi-card kpi-infra">
            <div class="kpi-label">${this.esc(I18n.t('kpiInfraServices'))}</div>
            <div class="kpi-value" style="color:#c2410c;">${m.infrastructureServicesCount}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiInfraHint'))}</div>
          </div>
          <div class="kpi-card kpi-lib">
            <div class="kpi-label">${this.esc(I18n.t('kpiSharedLibs'))}</div>
            <div class="kpi-value" style="color:var(--info);">${m.sharedLibrariesCount}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiSharedLibsHint'))}</div>
          </div>
          <div class="kpi-card kpi-app">
            <div class="kpi-label">${this.esc(I18n.t('kpiAppLevel'))}</div>
            <div class="kpi-value" style="color:var(--success);">${m.applicationLevelCount}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiAppLevelHint'))}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${this.esc(I18n.t('kpiFullyAssessed'))}</div>
            <div class="kpi-value" style="color:var(--success);">${m.fullyAssessedCount}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiIncompleteHint', { count: m.incompleteAnswersCount }))}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${this.esc(I18n.t('kpiPendingDecisions'))}</div>
            <div class="kpi-value" style="color:var(--warning);">${m.pendingArchitecturalDecisions}</div>
            <div class="kpi-hint">${this.esc(I18n.t('kpiAwaitingHint', { count: m.awaitingDecisionsCount }))}</div>
          </div>
        </div>

        ${window.EcosystemOverview.render(allConcerns)}

        <div class="section-divider-header">
          <h2 class="page-title" style="font-size:18px;">${this.esc(I18n.t('groupedTitle'))}</h2>
          <p class="page-subtitle">${this.esc(I18n.t('groupedSubtitle', { confirmed: m.classifiedCount, awaiting: m.totalConcerns - m.classifiedCount }))}</p>
        </div>

        <div class="classification-groups-grid">
          ${groups
            .map((g) => {
              const items = data.groupedByClassification[g.key] || [];
              return `
                <div class="card" style="${g.key === 'Unclassified' ? 'grid-column: 1 / -1;' : ''}">
                  <div class="card-header">
                    <div>
                      <h2 class="card-title">${this.esc(g.title)} <span class="badge ${g.badge}">${items.length}</span></h2>
                      <div style="font-size:12px;color:var(--text-subtle);margin-top:2px;">${this.esc(g.desc)}</div>
                    </div>
                  </div>
                  <div class="card-body">
                    ${
                      items.length === 0
                        ? `<div style="color:var(--text-subtle);font-size:13px;">${this.esc(I18n.t('noConcernsInGroup'))}</div>`
                        : `<div class="group-chip-list">
                            ${items
                              .map(
                                (c) => `
                                <button class="concern-chip" data-open-concern="${c.id}">
                                  <span>${this.esc(I18n.concernName(c.name))}</span>
                                  ${this.statusBadge(c.status)}
                                  <span style="font-size:11px;color:var(--text-subtle);">${c.answered_count}/${c.total_questions}</span>
                                </button>
                              `
                              )
                              .join('')}
                          </div>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;

      document.getElementById('dashAddConcernBtn').addEventListener('click', () => window.ConcernsView.openCreateModal());
      document.getElementById('dashViewConcernsBtn').addEventListener('click', () => this.navigate('concerns'));
      document.getElementById('dashBlueprintBtn').addEventListener('click', () => this.navigate('blueprint'));
      content.querySelectorAll('[data-open-concern]').forEach((el) => {
        el.addEventListener('click', () => this.navigate('assessment', { id: Number(el.dataset.openConcern) }));
      });
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger">${this.esc(err.message)}</div>`;
    }
  },

  esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  statusBadge(status) {
    const map = {
      Draft: 'badge-draft',
      'Under Discussion': 'badge-discussion',
      'Awaiting Decisions': 'badge-awaiting',
      Classified: 'badge-classified',
      Approved: 'badge-approved'
    };
    return `<span class="badge ${map[status] || 'badge-draft'}">${this.esc(I18n.status(status))}</span>`;
  },

  classificationBadges(concern) {
    if (!concern.classification_confirmed || !concern.classifications || concern.classifications.length === 0) {
      return `<span class="badge badge-unclassified">${this.esc(I18n.classification('Unclassified'))}</span>`;
    }
    const map = {
      'Shared Library / SDK': 'badge-lib',
      'Platform Service': 'badge-platform',
      'Infrastructure Service': 'badge-infra',
      'Application / Module-Level': 'badge-app'
    };
    return concern.classifications
      .map((c) => {
        const type = c.classification_type || c.type;
        return `<span class="badge ${map[type] || 'badge-unclassified'}">${this.esc(I18n.classification(type))}</span>`;
      })
      .join(' ');
  },

  decisionStatusBadge(status) {
    const map = {
      Proposed: 'badge-proposed',
      Accepted: 'badge-accepted',
      Rejected: 'badge-rejected',
      Superseded: 'badge-superseded'
    };
    return `<span class="badge ${map[status] || 'badge-draft'}">${this.esc(I18n.decisionStatus(status))}</span>`;
  },

  formatDate(dt) {
    if (!dt) return '—';
    return String(dt).replace('T', ' ').slice(0, 16);
  },

  openModal(title, htmlContent) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = htmlContent;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
    document.getElementById('modalBody').innerHTML = '';
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4000);
  }
};

document.addEventListener('DOMContentLoaded', () => window.App.init());
