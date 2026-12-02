window.QuestionsView = {
  selectedSection: '',
  showInactive: true,

  async render() {
    const content = document.getElementById('appContent');
    try {
      const data = await App.api('/api/questions');
      const sections = data.sections || [];
      let questions = data.questions || [];

      if (this.selectedSection) {
        questions = questions.filter((q) => q.section === this.selectedSection);
      }
      if (!this.showInactive) {
        questions = questions.filter((q) => q.is_active);
      }

      content.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">${App.esc(I18n.t('qmTitle'))}</h1>
            <p class="page-subtitle">${App.esc(I18n.t('qmSubtitle'))}</p>
          </div>
          <button class="btn btn-primary" id="addQuestionBtn">${App.esc(I18n.t('addQuestionBtn'))}</button>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="toolbar">
              <select class="select" id="qSectionFilter">
                <option value="">${App.esc(I18n.t('allSectionsCount', { count: data.questions.length }))}</option>
                ${sections
                  .map(
                    (s) =>
                      `<option value="${s.key}" ${this.selectedSection === s.key ? 'selected' : ''}>${App.esc(I18n.section(s.key, false))}</option>`
                  )
                  .join('')}
              </select>
              <label class="choice-pill">
                <input type="checkbox" id="qShowInactive" ${this.showInactive ? 'checked' : ''} />
                <span>${App.esc(I18n.t('showDisabledQuestions'))}</span>
              </label>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style="width:70px;">${App.esc(I18n.t('colOrder'))}</th>
                    <th style="width:70px;">${App.esc(I18n.t('colCode'))}</th>
                    <th>${App.esc(I18n.t('colQuestion'))}</th>
                    <th>${App.esc(I18n.t('colSection'))}</th>
                    <th>${App.esc(I18n.t('colInputType'))}</th>
                    <th>${App.esc(I18n.t('colRequired'))}</th>
                    <th>${App.esc(I18n.t('colCategories'))}</th>
                    <th>${App.esc(I18n.t('colStatus'))}</th>
                    <th style="width:210px;">${App.esc(I18n.t('colActions'))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    questions.length === 0
                      ? `<tr><td colspan="9" style="text-align:center;color:var(--text-subtle);padding:20px;">${App.esc(I18n.t('noQuestionsMatch'))}</td></tr>`
                      : questions
                          .map(
                            (q, idx) => `
                        <tr style="${q.is_active ? '' : 'opacity:0.6;background:#f8fafc;'}">
                          <td>
                            <div style="display:flex;align-items:center;gap:4px;">
                              <span>${q.display_order}</span>
                              <button class="btn btn-sm move-up-btn" data-id="${q.id}" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
                              <button class="btn btn-sm move-down-btn" data-id="${q.id}" ${idx === questions.length - 1 ? 'disabled' : ''}>&darr;</button>
                            </div>
                          </td>
                          <td><strong>${App.esc(q.code)}</strong></td>
                          <td>
                            <div style="font-weight:600;">${App.esc(I18n.qText(q))}</div>
                            ${I18n.qHelp(q) ? `<div style="font-size:12px;color:var(--text-subtle);margin-top:2px;">${App.esc(I18n.qHelp(q))}</div>` : ''}
                            ${
                              q.options && q.options.length > 0
                                ? `<div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${App.esc(I18n.t('optionsPrefix'))} ${q.options.map((o) => App.esc(I18n.optionLabel(o.option_label))).join(' | ')}</div>`
                                : ''
                            }
                          </td>
                          <td>${App.esc(I18n.section(q.section, false))}</td>
                          <td>${App.esc(I18n.inputType(q.input_type))}</td>
                          <td>${q.required ? `<span class="badge badge-req">${App.esc(I18n.t('required'))}</span>` : `<span class="badge badge-draft">${App.esc(I18n.t('optional'))}</span>`}</td>
                          <td style="font-size:12px;">
                            ${
                              q.applicable_categories.length === 0
                                ? App.esc(I18n.t('allCategoriesLabel'))
                                : q.applicable_categories.map((c) => App.esc(I18n.category(c.name))).join(', ')
                            }
                          </td>
                          <td>${q.is_active ? `<span class="badge badge-approved">${App.esc(I18n.t('active'))}</span>` : `<span class="badge badge-draft">${App.esc(I18n.t('disabled'))}</span>`}</td>
                          <td>
                            <div class="table-actions">
                              <button class="btn btn-sm edit-q-btn" data-id="${q.id}">${App.esc(I18n.t('edit'))}</button>
                              <button class="btn btn-sm toggle-q-btn" data-id="${q.id}">${App.esc(q.is_active ? I18n.t('disable') : I18n.t('enable'))}</button>
                            </div>
                          </td>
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

      document.getElementById('qSectionFilter').addEventListener('change', (e) => {
        this.selectedSection = e.target.value;
        this.render();
      });
      document.getElementById('qShowInactive').addEventListener('change', (e) => {
        this.showInactive = e.target.checked;
        this.render();
      });

      document.getElementById('addQuestionBtn').addEventListener('click', () => this.openQuestionModal(null, sections));
      content.querySelectorAll('.edit-q-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const q = data.questions.find((item) => item.id === Number(btn.dataset.id));
          if (q) this.openQuestionModal(q, sections);
        });
      });

      content.querySelectorAll('.toggle-q-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await App.api(`/api/questions/${btn.dataset.id}/toggle`, { method: 'PATCH' });
            App.showToast(I18n.t('toastQuestionToggled'), 'success');
            this.render();
          } catch (err) {
            App.showToast(err.message, 'error');
          }
        });
      });

      const swapOrder = async (idxA, idxB) => {
        const a = questions[idxA];
        const b = questions[idxB];
        if (!a || !b) return;
        try {
          await App.api('/api/questions/reorder', {
            method: 'PUT',
            body: JSON.stringify({
              items: [
                { id: a.id, display_order: b.display_order },
                { id: b.id, display_order: a.display_order }
              ]
            })
          });
          this.render();
        } catch (err) {
          App.showToast(err.message, 'error');
        }
      };

      content.querySelectorAll('.move-up-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = questions.findIndex((q) => q.id === Number(btn.dataset.id));
          if (idx > 0) swapOrder(idx, idx - 1);
        });
      });
      content.querySelectorAll('.move-down-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = questions.findIndex((q) => q.id === Number(btn.dataset.id));
          if (idx >= 0 && idx < questions.length - 1) swapOrder(idx, idx + 1);
        });
      });
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger">${App.esc(err.message)}</div>`;
    }
  },

  openQuestionModal(existing, sections) {
    const selectedCatIds = existing ? existing.applicable_categories.map((c) => c.id) : [];
    const optionsLines = existing && existing.options ? existing.options.map((o) => o.option_label).join('\n') : '';

    App.openModal(
      existing ? I18n.t('editQuestionTitle', { code: existing.code }) : I18n.t('addQuestionTitle'),
      `
      <form id="questionForm">
        <div class="alert alert-info" style="font-size:12px;">
          ${App.esc(existing ? I18n.t('editQuestionInfo') : I18n.t('addQuestionInfo'))}
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('codeLabel'))}</label>
            <input class="input" name="code" value="${App.esc(existing ? existing.code : '')}" placeholder="${App.esc(I18n.t('codePlaceholder'))}" />
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('sectionLabel'))}</label>
            <select class="select" name="section" required>
              ${sections
                .map((s) => `<option value="${s.key}" ${existing && existing.section === s.key ? 'selected' : ''}>${App.esc(I18n.section(s.key, false))}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('questionTextLabel'))}</label>
          <textarea class="textarea" name="question_text" required placeholder="${App.esc(I18n.t('questionTextPlaceholder'))}">${App.esc(existing ? existing.question_text : '')}</textarea>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('inputTypeLabel'))}</label>
            <select class="select" name="input_type" id="qInputTypeSelect">
              ${['single_line', 'multi_line', 'single_select', 'multi_select', 'yes_no_not_decided']
                .map((t) => `<option value="${t}" ${existing && existing.input_type === t ? 'selected' : ''}>${App.esc(I18n.inputType(t))}</option>`)
                .join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${App.esc(I18n.t('requirementLabel'))}</label>
            <select class="select" name="required">
              <option value="1" ${!existing || existing.required ? 'selected' : ''}>${App.esc(I18n.t('required'))}</option>
              <option value="0" ${existing && !existing.required ? 'selected' : ''}>${App.esc(I18n.t('optional'))}</option>
            </select>
          </div>
        </div>

        <div class="form-group" id="qOptionsGroup" style="display:none;">
          <label class="form-label">${App.esc(I18n.t('selectionOptionsLabel'))}</label>
          <textarea class="textarea" name="options_text">${App.esc(optionsLines)}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('helpDescriptionLabel'))}</label>
          <input class="input" name="help_description" value="${App.esc(existing ? existing.help_description : '')}" placeholder="${App.esc(I18n.t('helpDescriptionPlaceholder'))}" />
        </div>

        <div class="form-group">
          <label class="form-label">${App.esc(I18n.t('applicableCategoriesLabel'))}</label>
          <div class="checkbox-group" id="qCategoryCheckboxes">
            ${App.state.categories
              .map(
                (c) => `
              <label class="choice-pill">
                <input type="checkbox" value="${c.id}" ${selectedCatIds.includes(c.id) ? 'checked' : ''} />
                <span>${App.esc(I18n.category(c.name))}</span>
              </label>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn" onclick="App.closeModal()">${App.esc(I18n.t('cancel'))}</button>
          <button type="submit" class="btn btn-primary">${App.esc(existing ? I18n.t('saveQuestionBtn') : I18n.t('createQuestionBtn'))}</button>
        </div>
      </form>
      `
    );

    const typeSel = document.getElementById('qInputTypeSelect');
    const optsGrp = document.getElementById('qOptionsGroup');
    const syncOpts = () => {
      optsGrp.style.display = typeSel.value === 'single_select' || typeSel.value === 'multi_select' ? 'block' : 'none';
    };
    typeSel.addEventListener('change', syncOpts);
    syncOpts();

    document.getElementById('questionForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const catIds = Array.from(document.querySelectorAll('#qCategoryCheckboxes input:checked')).map((cb) => Number(cb.value));
      const options = String(fd.get('options_text') || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        code: fd.get('code'),
        section: fd.get('section'),
        question_text: fd.get('question_text'),
        input_type: fd.get('input_type'),
        required: fd.get('required') === '1',
        help_description: fd.get('help_description'),
        options,
        category_ids: catIds
      };

      try {
        if (existing) {
          await App.api(`/api/questions/${existing.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        } else {
          await App.api('/api/questions', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        }
        App.closeModal();
        App.showToast(I18n.t('toastQuestionSaved'), 'success');
        this.render();
      } catch (err) {
        App.showToast(err.message, 'error');
      }
    });
  }
};
