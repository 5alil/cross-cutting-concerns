window.EcosystemOverview = {
  getContent(lang = 'en') {
    const isAr = lang === 'ar';
    return {
      ui: isAr
        ? {
            overviewTitle: 'نظرة عامة على معمارية المنظومة',
            overviewSub: 'الهيكل المرجعي الذي يفصل تطبيقات الأعمال، وخدمات المنصة القابلة للنشر المستقل، وخدمات البنية التحتية، وحزم التطوير المدمجة',
            legendApp: 'تطبيقات الأعمال',
            legendPlatform: 'خدمات المنصة (مستقلة)',
            legendInfra: 'البنية التحتية (مستقلة)',
            legendLib: 'الحزم المشتركة (مدمجة)',
            layer1Kicker: 'الطبقة 1',
            layer1Title: 'تطبيقات الأعمال',
            layer1Pill: 'ضمن دورة حياة التطبيق المالك',
            layer1Desc: 'عدة تطبيقات أعمال مستقلة تستهلك قدرات المنصة المشتركة وحزم التطوير الهندسية وموارد البنية التحتية مباشرة عند المبرر المعماري.',
            embedsSdkTag: 'تدمج حزم SDK',
            connectorApis: 'واجهات APIs / أحداث / عقود معرّفة',
            connectorDirectInfra: 'وصول مباشر للبنية التحتية (عند وجود مبرر معماري)',
            layer2Kicker: 'الطبقة 2',
            layer2Title: 'خدمات المنصة',
            layer2Pill: 'تطبيقات برمجية قابلة للنشر المستقل',
            layer2Desc: 'قدرات برمجية مؤسسية تُنشر وتُحدّث بشكل مستقل. تمتلك كل خدمة دورة حياة نشرها وبياناتها وعقود APIs أو الأحداث الخاصة بها.',
            connectorInfra: 'تُستهلك من تطبيقات الأعمال وخدمات المنصة معاً',
            layer3Kicker: 'الطبقة 3',
            layer3Title: 'خدمات البنية التحتية',
            layer3Pill: 'مكونات تقنية منشورة بشكل مستقل',
            layer3Desc: 'بيئات تشغيل وموارد تقنية تأسيسية تُدار وتُنشر بشكل مستقل وتُستهلك عبر بروتوكولات قياسية.',
            foundationKicker: 'الأساس الهندسي المشترك',
            foundationTitle: 'المكتبات المشتركة وحزم التطوير (SDKs)',
            foundationPill: 'مدمجة داخل العمليات — ليست خدمات منشورة مستقلة',
            foundationDesc: 'تُوزع كحزم برمجية مُرقّمة (NuGet / npm) وتُدمج مباشرة داخل تطبيقات الأعمال وخدمات المنصة دون عملية نشر مستقلة.',
            embeddedPkg: 'حزمة مدمجة',
            deployTitle: 'نموذج النشر (Deployment Model)',
            deploySub: 'كيف ترتبط التصنيفات المعمارية الأربعة بالتغليف التشغيلي وملكية النشر',
            principlesTitle: 'المبادئ المعمارية',
            separationTitle: 'الفصل المنطقي مقابل الفصل الفيزيائي',
            separationSub: 'قرارات معمارية مستقلة — لا تخلط بين استقلالية النشر وتخصيص عتاد منفصل',
            practicalExampleLabel: 'مثال عملي:',
            practicalExampleText: 'يمكن لعدة خدمات منصة منشورة بشكل مستقل أن تتشارك نفس عنقود Kubernetes (بنية تحتية فيزيائية مشتركة) مع الحفاظ على خطوط إطلاق مستقلة وحدود موارد تشغيلية وقواعد بيانات أو مخططات (Schemas) منفصلة.'
          }
        : {
            overviewTitle: 'Ecosystem Architecture Overview',
            overviewSub: 'Reference structure separating Business Applications, independently deployable Platform Services, Infrastructure Services, and embedded Engineering SDKs',
            legendApp: 'Business Apps',
            legendPlatform: 'Platform Services (Independent)',
            legendInfra: 'Infrastructure (Independent)',
            legendLib: 'Shared SDKs (Embedded)',
            layer1Kicker: 'Layer 1',
            layer1Title: 'Business Applications',
            layer1Pill: 'Owning Application Lifecycle',
            layer1Desc: 'Multiple independent business applications consuming shared platform capabilities, shared engineering SDKs, and direct infrastructure resources where justified.',
            embedsSdkTag: 'Embeds SDKs',
            connectorApis: 'APIs / Events / Contracts',
            connectorDirectInfra: 'Direct Infrastructure Access (when architecturally justified)',
            layer2Kicker: 'Layer 2',
            layer2Title: 'Platform Services',
            layer2Pill: 'Independently Deployable Applications',
            layer2Desc: 'Independently deployed enterprise software capabilities. Each service owns its deployment lifecycle, domain state, and API/event contracts.',
            connectorInfra: 'Consumed by both Business Applications & Platform Services',
            layer3Kicker: 'Layer 3',
            layer3Title: 'Infrastructure Services',
            layer3Pill: 'Independently Deployed Technical Components',
            layer3Desc: 'Foundational technical runtimes and managed resources operated independently, consumed via standard protocols by applications and platform services.',
            foundationKicker: 'Shared Engineering Foundation',
            foundationTitle: 'Shared Libraries & SDKs',
            foundationPill: 'Embedded In-Process — NOT Deployed Services',
            foundationDesc: 'Distributed as versioned packages (NuGet / npm) and compiled directly inside Business Applications and Platform Services. No separate runtime deployment.',
            embeddedPkg: 'Embedded Package',
            deployTitle: 'Deployment Model',
            deploySub: 'How the four architectural classifications map to runtime packaging and deployment ownership',
            principlesTitle: 'Architectural Principles',
            separationTitle: 'Logical vs. Physical Separation',
            separationSub: 'Independent architectural decisions — do not conflate deployment independence with dedicated hardware',
            practicalExampleLabel: 'Practical Example:',
            practicalExampleText: 'Multiple independently deployed Platform Services can share the same Kubernetes cluster (shared physical infrastructure) while maintaining separate release pipelines, runtime resource limits, and dedicated databases or schemas.'
          },

      businessApplications: isAr
        ? [
            { name: 'التطبيق أ (Application A)', tag: 'بوابة المستفيدين' },
            { name: 'التطبيق ب (Application B)', tag: 'الامتثال والتراخيص' },
            { name: 'التطبيق ج (Application C)', tag: 'إدارة الحالات' },
            { name: 'تطبيقات مستقبلية', tag: 'نطاقات قادمة', dashed: true }
          ]
        : [
            { name: 'Application A', tag: 'Citizen Portal' },
            { name: 'Application B', tag: 'Compliance & Licensing' },
            { name: 'Application C', tag: 'Case Management' },
            { name: 'Future Applications', tag: 'Upcoming Domains', dashed: true }
          ],

      platformServices: isAr
        ? [
            { name: 'منصة الهوية', concernMatch: 'Identity Management', contract: 'OIDC / OAuth2 API' },
            { name: 'منصة التفويض والصلاحيات', concernMatch: 'Authorization', contract: 'Policy / RBAC API' },
            { name: 'منصة الإشعارات', concernMatch: 'Notifications', contract: 'أحداث غير متزامنة و API' },
            { name: 'منصة إدارة الوثائق', concernMatch: 'Document Management', contract: 'REST وروابط موقعة' },
            { name: 'منصة سير العمل', concernMatch: null, contract: 'تنسيق العمليات والأحداث' },
            { name: 'منصة التكامل', concernMatch: null, contract: 'بوابة وموائمات التكامل' },
            { name: 'منصة الإعدادات', concernMatch: 'Configuration Management', contract: 'API الإعدادات والتحديث' }
          ]
        : [
            { name: 'Identity Platform', concernMatch: 'Identity Management', contract: 'OIDC / OAuth2 API' },
            { name: 'Authorization Platform', concernMatch: 'Authorization', contract: 'Policy / RBAC API' },
            { name: 'Notification Platform', concernMatch: 'Notifications', contract: 'Async Events & API' },
            { name: 'Document Management Platform', concernMatch: 'Document Management', contract: 'REST & Pre-signed URLs' },
            { name: 'Workflow Platform', concernMatch: null, contract: 'Orchestration API & Events' },
            { name: 'Integration Platform', concernMatch: null, contract: 'Gateway & Adapters' },
            { name: 'Configuration Platform', concernMatch: 'Configuration Management', contract: 'Config API & Push' }
          ],

      infrastructureServices: isAr
        ? [
            { name: 'بنية قواعد البيانات', detail: 'عناقيد PostgreSQL / SQL' },
            { name: 'التخزين المؤقت الموزع (Redis)', detail: 'مخزن مفاتيح فائق السرعة' },
            { name: 'وسيط الرسائل (RabbitMQ / Kafka)', detail: 'طوابير دائمة ونشر/اشتراك' },
            { name: 'تخزين الكائنات (Object Storage)', detail: 'مخزن ملفات متوافق مع S3' },
            { name: 'بنية المراقبة والرصد', detail: 'تخزين السجلات والمقاييس والتتبع' },
            { name: 'منسّق الحاويات (Orchestration)', detail: 'Kubernetes / شبكة التشغيل' }
          ]
        : [
            { name: 'Database Infrastructure', detail: 'PostgreSQL / SQL Clusters' },
            { name: 'Distributed Cache (Redis)', detail: 'Low-latency Key-Value Store' },
            { name: 'Message Broker (RabbitMQ / Kafka)', detail: 'Durable Pub/Sub & Queues' },
            { name: 'Object Storage', detail: 'S3-Compatible Blob Store' },
            { name: 'Observability Infrastructure', detail: 'Logs, Metrics & Traces Store' },
            { name: 'Container Orchestration', detail: 'Kubernetes / Runtime Mesh' }
          ],

      sharedFoundation: isAr
        ? [
            { name: 'حزمة السجلات (Logging SDK)', concernMatch: 'Logging' },
            { name: 'حزمة المراقبة (Observability SDK)', concernMatch: 'Observability' },
            { name: 'مكتبات الأمن', concernMatch: null },
            { name: 'معالجة الاستثناءات', concernMatch: 'Exception Handling' },
            { name: 'مكتبات التحقق (Validation)', concernMatch: null },
            { name: 'معايير واجهات API', concernMatch: null },
            { name: 'العقود المشتركة', concernMatch: null }
          ]
        : [
            { name: 'Logging SDK', concernMatch: 'Logging' },
            { name: 'Observability SDK', concernMatch: 'Observability' },
            { name: 'Security Libraries', concernMatch: null },
            { name: 'Exception Handling', concernMatch: 'Exception Handling' },
            { name: 'Validation Libraries', concernMatch: null },
            { name: 'API Standards', concernMatch: null },
            { name: 'Common Contracts', concernMatch: null }
          ],

      deploymentModels: [
        {
          classification: I18n.classification('Shared Library / SDK'),
          model: isAr ? 'مدمج (Embedded)' : 'Embedded',
          description: isAr
            ? 'شيفرة برمجية تُوزّع وتُنفّذ داخل التطبيقات المستهلكة'
            : 'Code distributed and executed inside consuming applications',
          theme: 'lib',
          icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/><path d="M14 4l-4 16"/></svg>'
        },
        {
          classification: I18n.classification('Platform Service'),
          model: isAr ? 'تطبيق مستقل' : 'Independent Application',
          description: isAr
            ? 'قدرة برمجية تُنشر وتُدار بشكل مستقل'
            : 'Independently deployed software capability',
          theme: 'platform',
          icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="8" y="13" width="8" height="8" rx="1.5"/><path d="M7 11v2a2 2 0 0 0 2 2h1"/><path d="M17 11v2a2 2 0 0 1-2 2h-1"/></svg>'
        },
        {
          classification: I18n.classification('Infrastructure Service'),
          model: isAr ? 'مكون بنية تحتية مستقل' : 'Independent Infrastructure Component',
          description: isAr
            ? 'مورد تقني يُنشر ويُشغّل بشكل مستقل'
            : 'Independently deployed technical resource',
          theme: 'infra',
          icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/></svg>'
        },
        {
          classification: I18n.classification('Application / Module-Level'),
          model: isAr ? 'جزء من التطبيق المالك' : 'Part of Owning Application',
          description: isAr
            ? 'قدرة مملوكة محلياً وتُنشر مع التطبيق نفسه'
            : 'Locally owned capability deployed with its application',
          theme: 'app',
          icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 10v10"/></svg>'
        }
      ],

      principles: isAr
        ? [
            { num: 1, title: 'النشر المستقل', desc: 'تمتلك مكونات المنصة والبنية التحتية دورات حياة نشر مستقلة.' },
            { num: 2, title: 'البنية التحتية المشتركة', desc: 'الاستقلالية في النشر لا تتطلب بالضرورة بنية تحتية فيزيائية منفصلة.' },
            { num: 3, title: 'الحوكمة المركزية', desc: 'تلتزم القدرات المشتركة بمعايير وضوابط موحدة على مستوى المنظومة.' },
            { num: 4, title: 'التنفيذ الموزع', desc: 'تجنب الاعتماديات التشغيلية المركزية غير الضرورية في المسار الحرج.' },
            { num: 5, title: 'الارتباط المرن (Loose Coupling)', desc: 'تتواصل التطبيقات عبر عقود وواجهات معرّفة ومستقرة.' },
            { num: 6, title: 'ملكية البيانات', desc: 'لكل خدمة منصة ولكل تطبيق حدود واضحة ومحددة لملكية البيانات.' },
            { num: 7, title: 'الأداء أولاً', desc: 'تقليل الاتصال الشبكي والاعتماديات المتزامنة غير اللازمة.' }
          ]
        : [
            { num: 1, title: 'Independent Deployment', desc: 'Platform and infrastructure components have independent deployment lifecycles.' },
            { num: 2, title: 'Shared Infrastructure', desc: 'Independent deployment does not require separate physical infrastructure.' },
            { num: 3, title: 'Centralized Governance', desc: 'Shared capabilities follow common ecosystem standards.' },
            { num: 4, title: 'Distributed Execution', desc: 'Avoid unnecessary centralized runtime dependencies.' },
            { num: 5, title: 'Loose Coupling', desc: 'Applications communicate through defined contracts.' },
            { num: 6, title: 'Data Ownership', desc: 'Each platform service and application has clearly defined data ownership.' },
            { num: 7, title: 'Performance First', desc: 'Minimize unnecessary network communication and synchronous dependencies.' }
          ],

      separationDimensions: isAr
        ? [
            { name: 'الفصل المنطقي', desc: 'استقلالية المسؤوليات والملكية الهندسية.', badge: 'الملكية والحدود' },
            { name: 'فصل النشر', desc: 'استقلالية دورة الإطلاق والنشر والتحديث.', badge: 'وتيرة الإطلاق' },
            { name: 'العزل التشغيلي', desc: 'استقلالية تخصيص الموارد وحدود التنفيذ.', badge: 'المعالج والذاكرة' },
            { name: 'عزل البيانات', desc: 'استقلالية ملكية البيانات وضوابط الوصول.', badge: 'المخططات والقواعد' },
            { name: 'الفصل الفيزيائي', desc: 'خوادم أو عناقيد أو بنية تحتية منفصلة فعلياً.', badge: 'العتاد والعناقيد' }
          ]
        : [
            { name: 'Logical Separation', desc: 'Independent responsibilities and ownership.', badge: 'Ownership & Boundaries' },
            { name: 'Deployment Separation', desc: 'Independent release and deployment lifecycle.', badge: 'Release Cadence' },
            { name: 'Runtime Isolation', desc: 'Independent resource allocation and execution boundaries.', badge: 'Compute & Memory' },
            { name: 'Data Isolation', desc: 'Independent ownership and access boundaries.', badge: 'Schemas & Databases' },
            { name: 'Physical Separation', desc: 'Separate servers, clusters, or infrastructure.', badge: 'Hardware / Clusters' }
          ]
    };
  },

  render(concernsList = []) {
    const c = this.getContent(I18n.lang);
    const u = c.ui;
    const concernIdByName = {};
    for (const item of concernsList) {
      concernIdByName[item.name.toLowerCase()] = item.id;
    }

    const renderLinkChip = (name, sub, extraClass = '', concernMatch = null, dashed = false) => {
      const matchId = concernMatch ? concernIdByName[concernMatch.toLowerCase()] : null;
      const tagAttr = matchId ? `data-open-concern="${matchId}"` : '';
      return `
        <div class="arch-node ${extraClass} ${matchId ? 'clickable' : ''} ${dashed ? 'dashed' : ''}" ${tagAttr}>
          <div class="arch-node-title">${App.esc(name)}</div>
          ${sub ? `<div class="arch-node-sub">${App.esc(sub)}</div>` : ''}
        </div>
      `;
    };

    return `
      <section class="ecosystem-overview" aria-label="${App.esc(u.overviewTitle)}">
        <div class="card ecosystem-diagram-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${App.esc(u.overviewTitle)}</h2>
              <div style="font-size:12px;color:var(--text-subtle);margin-top:2px;">
                ${App.esc(u.overviewSub)}
              </div>
            </div>
            <div class="arch-legend">
              <span class="legend-item"><span class="legend-dot dot-app"></span>${App.esc(u.legendApp)}</span>
              <span class="legend-item"><span class="legend-dot dot-platform"></span>${App.esc(u.legendPlatform)}</span>
              <span class="legend-item"><span class="legend-dot dot-infra"></span>${App.esc(u.legendInfra)}</span>
              <span class="legend-item"><span class="legend-dot dot-lib"></span>${App.esc(u.legendLib)}</span>
            </div>
          </div>
          <div class="card-body">
            <div class="arch-diagram">
              <div class="arch-runtime-stack">
                <!-- Layer 1: Business Applications -->
                <div class="arch-layer layer-app">
                  <div class="arch-layer-head">
                    <div>
                      <span class="layer-kicker">${App.esc(u.layer1Kicker)}</span>
                      <strong class="layer-title">${App.esc(u.layer1Title)}</strong>
                    </div>
                    <span class="layer-pill pill-app">${App.esc(u.layer1Pill)}</span>
                  </div>
                  <div class="arch-layer-desc">${App.esc(u.layer1Desc)}</div>
                  <div class="arch-nodes-grid grid-4">
                    ${c.businessApplications
                      .map((a) => renderLinkChip(a.name, `${a.tag} · ${u.embedsSdkTag}`, 'node-app', null, a.dashed))
                      .join('')}
                  </div>
                </div>

                <!-- Dual Flow Connectors -->
                <div class="arch-connectors">
                  <div class="connector-branch">
                    <span class="connector-arrow">&darr;</span>
                    <span class="connector-label">${App.esc(u.connectorApis)}</span>
                  </div>
                  <div class="connector-branch direct-infra-branch">
                    <span class="connector-arrow">&darr;</span>
                    <span class="connector-label">${App.esc(u.connectorDirectInfra)}</span>
                  </div>
                </div>

                <!-- Layer 2: Platform Services -->
                <div class="arch-layer layer-platform">
                  <div class="arch-layer-head">
                    <div>
                      <span class="layer-kicker">${App.esc(u.layer2Kicker)}</span>
                      <strong class="layer-title">${App.esc(u.layer2Title)}</strong>
                    </div>
                    <span class="layer-pill pill-platform">${App.esc(u.layer2Pill)}</span>
                  </div>
                  <div class="arch-layer-desc">${App.esc(u.layer2Desc)}</div>
                  <div class="arch-nodes-grid grid-platform">
                    ${c.platformServices
                      .map((p) => renderLinkChip(p.name, `${p.contract} · ${u.embedsSdkTag}`, 'node-platform', p.concernMatch))
                      .join('')}
                  </div>
                </div>

                <!-- Connector to Infrastructure -->
                <div class="arch-connectors single">
                  <div class="connector-branch">
                    <span class="connector-arrow">&darr;</span>
                    <span class="connector-label">${App.esc(u.connectorInfra)}</span>
                  </div>
                </div>

                <!-- Layer 3: Infrastructure Services -->
                <div class="arch-layer layer-infra">
                  <div class="arch-layer-head">
                    <div>
                      <span class="layer-kicker">${App.esc(u.layer3Kicker)}</span>
                      <strong class="layer-title">${App.esc(u.layer3Title)}</strong>
                    </div>
                    <span class="layer-pill pill-infra">${App.esc(u.layer3Pill)}</span>
                  </div>
                  <div class="arch-layer-desc">${App.esc(u.layer3Desc)}</div>
                  <div class="arch-nodes-grid grid-3">
                    ${c.infrastructureServices
                      .map((inf) => renderLinkChip(inf.name, inf.detail, 'node-infra'))
                      .join('')}
                  </div>
                </div>
              </div>

              <!-- Shared Engineering Foundation -->
              <div class="arch-foundation-band">
                <div class="arch-layer-head">
                  <div>
                    <span class="layer-kicker">${App.esc(u.foundationKicker)}</span>
                    <strong class="layer-title">${App.esc(u.foundationTitle)}</strong>
                  </div>
                  <span class="layer-pill pill-lib">${App.esc(u.foundationPill)}</span>
                </div>
                <div class="arch-layer-desc">${App.esc(u.foundationDesc)}</div>
                <div class="arch-nodes-grid grid-sdk">
                  ${c.sharedFoundation
                    .map((sdk) => renderLinkChip(sdk.name, u.embeddedPkg, 'node-lib', sdk.concernMatch))
                    .join('')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Deployment Model -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${App.esc(u.deployTitle)}</h2>
              <div style="font-size:12px;color:var(--text-subtle);margin-top:2px;">${App.esc(u.deploySub)}</div>
            </div>
          </div>
          <div class="card-body">
            <div class="deployment-grid">
              ${c.deploymentModels
                .map(
                  (dm) => `
                  <div class="deploy-card deploy-${dm.theme}">
                    <div class="deploy-card-top">
                      <div class="deploy-icon icon-${dm.theme}">${dm.icon}</div>
                      <span class="deploy-model-tag tag-${dm.theme}">${App.esc(dm.model)}</span>
                    </div>
                    <div class="deploy-title">${App.esc(dm.classification)}</div>
                    <div class="deploy-desc">${App.esc(dm.description)}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Architectural Principles & Logical vs Physical Separation -->
        <div class="ecosystem-two-col">
          <div class="card" style="margin-bottom:0;">
            <div class="card-header">
              <h2 class="card-title">${App.esc(u.principlesTitle)}</h2>
            </div>
            <div class="card-body">
              <div class="principles-list">
                ${c.principles
                  .map(
                    (p) => `
                    <div class="principle-item">
                      <div class="principle-num">${p.num}</div>
                      <div>
                        <div class="principle-title">${App.esc(p.title)}</div>
                        <div class="principle-desc">${App.esc(p.desc)}</div>
                      </div>
                    </div>
                  `
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="card" style="margin-bottom:0;">
            <div class="card-header">
              <div>
                <h2 class="card-title">${App.esc(u.separationTitle)}</h2>
                <div style="font-size:12px;color:var(--text-subtle);margin-top:2px;">${App.esc(u.separationSub)}</div>
              </div>
            </div>
            <div class="card-body">
              <div class="separation-list">
                ${c.separationDimensions
                  .map(
                    (s) => `
                    <div class="separation-item">
                      <div class="separation-head">
                        <strong>${App.esc(s.name)}</strong>
                        <span class="badge badge-draft">${App.esc(s.badge)}</span>
                      </div>
                      <div class="separation-desc">${App.esc(s.desc)}</div>
                    </div>
                  `
                  )
                  .join('')}
              </div>
              <div class="alert alert-info" style="margin-top:12px;margin-bottom:0;">
                <strong>${App.esc(u.practicalExampleLabel)}</strong> ${App.esc(u.practicalExampleText)}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
