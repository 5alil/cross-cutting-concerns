const { db } = require('../database/database');
const { analyzeClassification } = require('./classificationAnalyzer');
const { getEaRecommendation } = require('./eaRecommendations');

function formatValue(val) {
  if (!val) return '';
  if (val.startsWith('[') && val.endsWith(']')) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.join(', ');
    } catch {
      // fall through
    }
  }
  return val;
}

function getBlueprintData() {
  const concerns = db
    .prepare(
      `
      SELECT c.*, cat.name AS category_name
      FROM concerns c
      JOIN concern_categories cat ON cat.id = c.category_id
      ORDER BY cat.display_order ASC, c.name ASC
      `
    )
    .all();

  const classificationsRows = db
    .prepare('SELECT * FROM concern_classifications ORDER BY is_primary DESC, id ASC')
    .all();
  const classByConcern = {};
  for (const row of classificationsRows) {
    if (!classByConcern[row.concern_id]) classByConcern[row.concern_id] = [];
    classByConcern[row.concern_id].push(row);
  }

  const answerRows = db
    .prepare(
      `
      SELECT ca.*, q.code, q.section, q.question_text, q.required, q.display_order, q.is_active
      FROM concern_answers ca
      JOIN questions q ON q.id = ca.question_id
      WHERE q.is_active = 1
      ORDER BY q.display_order ASC
      `
    )
    .all();
  const answersByConcern = {};
  for (const row of answerRows) {
    if (!answersByConcern[row.concern_id]) answersByConcern[row.concern_id] = [];
    answersByConcern[row.concern_id].push(row);
  }

  const depRows = db
    .prepare(
      `
      SELECT d.*, sc.name AS source_name, tc.name AS resolved_target_name
      FROM dependencies d
      JOIN concerns sc ON sc.id = d.source_concern_id
      LEFT JOIN concerns tc ON tc.id = d.target_concern_id
      ORDER BY sc.name ASC, d.is_mandatory DESC, d.target_name ASC
      `
    )
    .all();
  const depsBySource = {};
  for (const d of depRows) {
    if (!depsBySource[d.source_concern_id]) depsBySource[d.source_concern_id] = [];
    depsBySource[d.source_concern_id].push({
      id: d.id,
      targetConcernId: d.target_concern_id,
      targetName: d.resolved_target_name || d.target_name,
      dependencyType: d.dependency_type,
      description: d.description,
      isMandatory: Boolean(d.is_mandatory)
    });
  }

  const decisionRows = db
    .prepare(
      `
      SELECT ad.*, c.name AS concern_name
      FROM architecture_decisions ad
      JOIN concerns c ON c.id = ad.concern_id
      ORDER BY ad.created_at DESC
      `
    )
    .all();
  const decisionOptionRows = db.prepare('SELECT * FROM decision_options ORDER BY id ASC').all();
  const optsByDecision = {};
  for (const opt of decisionOptionRows) {
    if (!optsByDecision[opt.decision_id]) optsByDecision[opt.decision_id] = [];
    optsByDecision[opt.decision_id].push(opt);
  }

  const decisionsByConcern = {};
  const allDecisions = decisionRows.map((d) => {
    const item = {
      id: d.id,
      concernId: d.concern_id,
      concernName: d.concern_name,
      title: d.title,
      context: d.context,
      optionsConsidered: d.options_considered,
      options: optsByDecision[d.id] || [],
      selectedOption: d.selected_option,
      reasoning: d.reasoning,
      consequences: d.consequences,
      status: d.status,
      decisionDate: d.decision_date,
      participants: d.participants
    };
    if (!decisionsByConcern[d.concern_id]) decisionsByConcern[d.concern_id] = [];
    decisionsByConcern[d.concern_id].push(item);
    return item;
  });

  const enrichedConcerns = concerns.map((c) => {
    const answers = answersByConcern[c.id] || [];
    const byCode = {};
    for (const a of answers) {
      if (a.code) byCode[a.code] = a;
    }
    const getAns = (code) => {
      const a = byCode[code];
      if (!a || a.answer_status !== 'Answered' || !a.answer_value) return '';
      return formatValue(a.answer_value);
    };

    const totalQuestions = answers.length;
    const answeredCount = answers.filter((a) => a.answer_status === 'Answered').length;
    const notApplicableCount = answers.filter((a) => a.answer_status === 'Not Applicable').length;
    const unresolvedRequired = answers.filter(
      (a) => a.required && (a.answer_status === 'Not Answered' || a.answer_status === 'Not Decided')
    );

    const analysis = analyzeClassification(answers);
    const eaRecommendation = getEaRecommendation(c.name);
    const confirmedTypes = (classByConcern[c.id] || []).map((cl) => ({
      type: cl.classification_type,
      isPrimary: Boolean(cl.is_primary),
      notes: cl.notes
    }));

    const unresolvedQuestionsList = [];
    for (const a of answers) {
      if (a.answer_status === 'Not Decided' || (a.required && a.answer_status === 'Not Answered')) {
        unresolvedQuestionsList.push({
          code: a.code,
          question: a.question_text,
          status: a.answer_status,
          required: Boolean(a.required)
        });
      }
    }
    const q50 = getAns('Q50');
    if (q50) {
      unresolvedQuestionsList.push({
        code: 'Q50',
        question: 'Recorded unresolved workshop questions',
        status: 'Open Item',
        detail: q50
      });
    }

    return {
      id: c.id,
      name: c.name,
      description: c.description,
      category: c.category_name,
      status: c.status,
      classificationConfirmed: Boolean(c.classification_confirmed),
      confirmedClassifications: c.classification_confirmed ? confirmedTypes : [],
      recommendedClassifications: c.classification_confirmed
        ? []
        : analysis.suggested.length > 0
          ? analysis.suggested
          : eaRecommendation
            ? eaRecommendation.types
            : [],
      eaRecommendation: eaRecommendation || null,
      classificationSuggestionNote: analysis.suggestionNote,
      classificationJustification: c.classification_justification,
      multiClassificationSeparation: c.multi_classification_separation,
      progress: {
        total: totalQuestions,
        answered: answeredCount,
        notApplicable: notApplicableCount,
        unresolvedRequiredCount: unresolvedRequired.length
      },
      purpose: [getAns('Q01'), getAns('Q02')].filter(Boolean).join(' — '),
      scope: {
        applications: getAns('Q03'),
        modules: getAns('Q04'),
        adoptionScope: getAns('Q05'),
        capabilityNature: getAns('Q06')
      },
      ownership: {
        centralized: getAns('Q07'),
        ownerTeam: getAns('Q08'),
        ownsData: getAns('Q09'),
        dataType: getAns('Q10'),
        dataOwnershipNotes: c.data_ownership
      },
      executionModel: c.execution_model || getAns('Q13'),
      deploymentModel: c.deployment_model,
      communication: c.communication_mechanism || [
        getAns('Q21') ? `Sync: ${getAns('Q21')}` : '',
        getAns('Q22') ? `Async: ${getAns('Q22')}` : '',
        getAns('Q23') ? `Broker: ${getAns('Q23')}` : ''
      ].filter(Boolean).join('; '),
      dependencies: depsBySource[c.id] || [],
      performanceRequirements: c.performance_requirements || [
        getAns('Q27') ? `Volume: ${getAns('Q27')}` : '',
        getAns('Q28') ? `Latency: ${getAns('Q28')}` : '',
        getAns('Q29') ? `Horizontal Scaling: ${getAns('Q29')}` : '',
        getAns('Q30') ? `Caching: ${getAns('Q30')}` : ''
      ].filter(Boolean).join('; '),
      securityRequirements: [
        getAns('Q33') ? `Sensitive Data: ${getAns('Q33')}` : '',
        getAns('Q34') ? `AuthN: ${getAns('Q34')}` : '',
        getAns('Q35') ? `AuthZ: ${getAns('Q35')}` : '',
        getAns('Q36') ? `Audit: ${getAns('Q36')}` : '',
        getAns('Q37') ? `Encryption: ${getAns('Q37')}` : '',
        getAns('Q38') ? `Retention: ${getAns('Q38')}` : ''
      ].filter(Boolean).join('; '),
      reliabilityRequirements: c.availability_requirements || [
        getAns('Q42') ? `Availability: ${getAns('Q42')}` : '',
        getAns('Q43') ? `DR: ${getAns('Q43')}` : '',
        getAns('Q44') ? `Failure Handling: ${getAns('Q44')}` : ''
      ].filter(Boolean).join('; '),
      implementationRecommendations: {
        recommendedApproach: getAns('Q47'),
        candidateTechnologies: getAns('Q48'),
        acceptanceCriteria: getAns('Q51')
      },
      architecturalRisks: getAns('Q49'),
      openQuestions: unresolvedQuestionsList,
      decisions: decisionsByConcern[c.id] || [],
      updatedAt: c.updated_at
    };
  });

  const confirmedByType = {
    'Platform Service': [],
    'Infrastructure Service': [],
    'Shared Library / SDK': [],
    'Application / Module-Level': []
  };

  for (const c of enrichedConcerns) {
    if (c.classificationConfirmed) {
      for (const cls of c.confirmedClassifications) {
        if (confirmedByType[cls.type]) {
          confirmedByType[cls.type].push(c);
        }
      }
    }
  }

  const confirmedDecisions = allDecisions.filter((d) => d.status === 'Accepted');
  const pendingDecisions = allDecisions.filter((d) => d.status === 'Proposed');
  const historicalDecisions = allDecisions.filter((d) => d.status === 'Rejected' || d.status === 'Superseded');

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalConcerns: enrichedConcerns.length,
      classifiedConfirmedCount: enrichedConcerns.filter((c) => c.classificationConfirmed).length,
      approvedCount: enrichedConcerns.filter((c) => c.status === 'Approved').length,
      underDiscussionCount: enrichedConcerns.filter((c) => c.status === 'Under Discussion').length,
      awaitingDecisionsCount: enrichedConcerns.filter((c) => c.status === 'Awaiting Decisions').length,
      totalDependencies: depRows.length,
      acceptedDecisionsCount: confirmedDecisions.length,
      pendingDecisionsCount: pendingDecisions.length
    },
    concerns: enrichedConcerns,
    dependencies: depRows.map((d) => ({
      source: d.source_name,
      target: d.resolved_target_name || d.target_name,
      isInternalConcern: Boolean(d.target_concern_id),
      type: d.dependency_type,
      mandatory: Boolean(d.is_mandatory),
      description: d.description
    })),
    classifiedGroups: confirmedByType,
    decisions: {
      confirmed: confirmedDecisions,
      pending: pendingDecisions,
      historical: historicalDecisions
    }
  };
}

function generateMarkdownBlueprint(data = getBlueprintData(), lang = 'en') {
  const isAr = lang === 'ar';
  const lines = [];
  const push = (...items) => lines.push(...items);

  const clsAr = {
    'Platform Service': 'خدمة منصة',
    'Infrastructure Service': 'خدمة بنية تحتية',
    'Shared Library / SDK': 'مكتبة مشتركة / حزمة تطوير (SDK)',
    'Application / Module-Level': 'على مستوى التطبيق / الوحدة'
  };
  const trCls = (t) => (isAr ? clsAr[t] || t : t);

  push(isAr ? '# المخطط المعماري للاهتمامات المشتركة' : '# Cross-Cutting Concerns Architecture Blueprint');
  push('');
  push(
    isAr
      ? `> تم التوليد بتاريخ ${data.generatedAt.slice(0, 10)} من سجلات ورش العمل الفعلية في مهندس الاهتمامات المشتركة.`
      : `> Generated on ${data.generatedAt.slice(0, 10)} from live Cross-Cutting Concerns Architect workshop records.`
  );
  push(
    isAr
      ? '> **دليل القراءة:** يفصل هذا المخطط بصرامة بين **القرارات المؤكدة** (المعتمدة صراحةً من الفريق)، و**التوصيات** (مقترحات النظام أو الورشة بانتظار الاعتماد)، و**القرارات المعلقة** (`Proposed`)، و**الأسئلة غير المحسومة**.'
      : '> **Legend:** This blueprint strictly separates **Confirmed Decisions** (explicitly approved by the team), **Recommendations** (system suggestions or workshop proposals awaiting sign-off), **Pending Decisions** (`Proposed`), and **Unresolved Questions**.'
  );
  push('');

  // 1. Executive Summary
  push(isAr ? '## 1. الملخص التنفيذي' : '## 1. Executive Summary');
  push('');
  push(isAr ? `- **إجمالي الاهتمامات المسجلة:** ${data.summary.totalConcerns}` : `- **Total Cataloged Concerns:** ${data.summary.totalConcerns}`);
  push(isAr ? `- **التصنيفات المؤكدة:** ${data.summary.classifiedConfirmedCount} من ${data.summary.totalConcerns}` : `- **Confirmed Classifications:** ${data.summary.classifiedConfirmedCount} of ${data.summary.totalConcerns}`);
  push(isAr ? `- **الاهتمامات المعتمدة معمارياً:** ${data.summary.approvedCount}` : `- **Architecturally Approved Concerns:** ${data.summary.approvedCount}`);
  push(isAr ? `- **قيد النقاش:** ${data.summary.underDiscussionCount}` : `- **Under Discussion:** ${data.summary.underDiscussionCount}`);
  push(isAr ? `- **بانتظار القرارات:** ${data.summary.awaitingDecisionsCount}` : `- **Awaiting Decisions:** ${data.summary.awaitingDecisionsCount}`);
  push(isAr ? `- **الاعتماديات الموثقة بين الاهتمامات:** ${data.summary.totalDependencies}` : `- **Mapped Inter-Concern Dependencies:** ${data.summary.totalDependencies}`);
  push(isAr ? `- **القرارات المعمارية المعتمدة (Accepted):** ${data.summary.acceptedDecisionsCount}` : `- **Confirmed (Accepted) ADRs:** ${data.summary.acceptedDecisionsCount}`);
  push(isAr ? `- **القرارات المعمارية المعلقة (Proposed):** ${data.summary.pendingDecisionsCount}` : `- **Pending (Proposed) ADRs:** ${data.summary.pendingDecisionsCount}`);
  push('');

  // 2. Architecture Vision
  push(isAr ? '## 2. الرؤية المعمارية' : '## 2. Architecture Vision');
  push('');
  push(
    isAr
      ? 'بناء منظومة برمجيات حكومية متماسكة وآمنة وقابلة للرصد عبر الفصل المنهجي بين البنية التحتية المشتركة، وقدرات المنصة المحوكمة مركزياً، وحزم التطوير القياسية، ووحدات التطبيقات النطاقية استناداً إلى أدلة ورش العمل المعمارية.'
      : 'Establish a cohesive, secure, and observable government software ecosystem by systematically separating shared infrastructure, centrally governed platform capabilities, standardized developer SDKs, and domain-owned application modules based on evidence gathered in architecture workshops.'
  );
  push('');

  // 3. Architecture Principles
  push(isAr ? '## 3. المبادئ المعمارية' : '## 3. Architecture Principles');
  push('');
  if (isAr) {
    push('1. **التصنيف المبني على الأدلة:** تُشتق حدود التنفيذ من الملكية ونموذج التشغيل وإدارة البيانات والأمن والمتطلبات التشغيلية لا من المسميات.');
    push('2. **التأكيد الصريح من الفريق:** يكتفي التحليل الآلي بعرض الأدلة الداعمة والمعارضة؛ أما التصنيف واعتماد التقنيات فيتطلبان موافقة الفريق صراحةً.');
    push('3. **فصل المسؤوليات بوضوح:** الاهتمامات الهجينة عبر عدة طبقات يجب أن توثق حدود المسؤولية بين حزم SDK وخدمات المنصة والبنية التحتية.');
    push('4. **المرونة وعدم إعاقة المسار الحرج:** القدرات الواقعة في المسار الحرج يجب أن تحدد أنماط الفشل والمسارات البديلة ومستويات التوافرية.');
    push('5. **تتبع القرارات:** يوثق كل قرار معماري السياق والخيارات المدروسة والمبررات والتبعات والمشاركين.');
  } else {
    push('1. **Evidence-Based Classification:** Implementation boundaries are derived from ownership, runtime execution, data stewardship, security, and operational requirements rather than naming conventions.');
    push('2. **Explicit Team Confirmation:** Automated analysis only surfaces supporting and contradicting evidence; architectural classification and technology choices require explicit team approval.');
    push('3. **Clear Separation of Responsibilities:** Hybrid concerns spanning multiple architectural layers must explicitly document boundary contracts between in-process SDKs, platform services, and infrastructure.');
    push('4. **Resilience & Non-Blocking Cross-Cutting Paths:** Shared capabilities on the critical request path must define failure modes, fallback strategies, and availability SLAs.');
    push('5. **Decision Traceability:** Every architectural decision records context, evaluated options, rationale, consequences, and participants.');
  }
  push('');

  // 4. Concerns Inventory
  push(isAr ? '## 4. سجل الاهتمامات المشتركة' : '## 4. Concerns Inventory');
  push('');
  for (const c of data.concerns) {
    const classBadge = c.classificationConfirmed
      ? `${isAr ? 'مؤكد' : 'Confirmed'}: ${c.confirmedClassifications.map((x) => trCls(x.type)).join(' + ')}`
      : c.recommendedClassifications.length
        ? `${isAr ? 'غير مؤكد (توصية مقترحة' : 'Unconfirmed (Recommended'}: ${c.recommendedClassifications.map(trCls).join(' + ')})`
        : isAr
          ? 'غير مصنف (بانتظار تقييم الورشة)'
          : 'Unclassified (Pending Workshop Assessment)';

    push(`### ${c.name}`);
    push('');
    push(
      isAr
        ? `- **الفئة:** ${c.category} | **الحالة:** ${c.status} | **تقدم التقييم:** ${c.progress.answered}/${c.progress.total} مُجاب (${c.progress.unresolvedRequiredCount} إلزامي غير محسوم)`
        : `- **Category:** ${c.category} | **Status:** ${c.status} | **Assessment Progress:** ${c.progress.answered}/${c.progress.total} answered (${c.progress.unresolvedRequiredCount} mandatory unresolved)`
    );
    push(`- **${isAr ? 'الوصف' : 'Description'}:** ${c.description || (isAr ? '_غير مسجل_' : '_Not recorded_')}`);
    push(`- **${isAr ? 'الغرض' : 'Purpose'}:** ${c.purpose || (isAr ? '_غير محسوم / غير مسجل_' : '_Unresolved / Not recorded_')}`);
    push(`- **${isAr ? 'النطاق' : 'Scope'}:** ${[c.scope.adoptionScope, c.scope.applications, c.scope.modules].filter(Boolean).join(' | ') || (isAr ? '_غير محسوم_' : '_Unresolved / Not recorded_')}`);
    push(`- **${isAr ? 'التصنيف' : 'Classification'}:** ${classBadge}`);
    if (c.classificationConfirmed && c.classificationJustification) {
      push(`- **${isAr ? 'مبرر التصنيف (مؤكد)' : 'Classification Justification (Confirmed)'}:** ${c.classificationJustification}`);
    }
    if (c.multiClassificationSeparation) {
      push(`- **${isAr ? 'فصل المسؤوليات' : 'Responsibilities Separation'}:** ${c.multiClassificationSeparation}`);
    }
    push(`- **${isAr ? 'الملكية' : 'Ownership'}:** ${[c.ownership.ownerTeam, c.ownership.centralized ? `Centralized: ${c.ownership.centralized}` : '', c.ownership.dataType ? `Data: ${c.ownership.dataType}` : '', c.ownership.dataOwnershipNotes].filter(Boolean).join(' | ') || (isAr ? '_غير محسوم_' : '_Unresolved_')}`);
    push(`- **${isAr ? 'نموذج التنفيذ' : 'Execution Model'}:** ${c.executionModel || (isAr ? '_غير محسوم_' : '_Unresolved_')}`);
    if (c.deploymentModel) push(`- **${isAr ? 'نموذج النشر' : 'Deployment Model'}:** ${c.deploymentModel}`);
    push(`- **${isAr ? 'التواصل' : 'Communication'}:** ${c.communication || (isAr ? '_غير محسوم_' : '_Unresolved_')}`);
    if (c.dependencies.length > 0) {
      push(`- **${isAr ? 'الاعتماديات' : 'Dependencies'}:** ${c.dependencies.map((d) => `${d.targetName} (${d.dependencyType}, ${d.isMandatory ? (isAr ? 'إلزامي' : 'Mandatory') : (isAr ? 'اختياري' : 'Optional')})`).join('; ')}`);
    } else {
      push(isAr ? '- **الاعتماديات:** _لا توجد اعتماديات مسجلة_' : '- **Dependencies:** _None recorded_');
    }
    push(`- **${isAr ? 'متطلبات الأداء' : 'Performance Requirements'}:** ${c.performanceRequirements || (isAr ? '_غير محسوم_' : '_Unresolved_')}`);
    push(`- **${isAr ? 'متطلبات الأمن' : 'Security Requirements'}:** ${c.securityRequirements || (isAr ? '_غير محسوم_' : '_Unresolved_')}`);
    push(`- **${isAr ? 'متطلبات الموثوقية' : 'Reliability Requirements'}:** ${c.reliabilityRequirements || (isAr ? '_غير محسوم_' : '_Unresolved_')}`);
    push(`- **${isAr ? 'توصيات التنفيذ (إرشاد غير مؤكد)' : 'Implementation Recommendations (Unconfirmed Guidance)'}:** ${c.implementationRecommendations.recommendedApproach || (isAr ? '_غير مسجل_' : '_None recorded_')}`);
    if (c.implementationRecommendations.candidateTechnologies) {
      push(`- **${isAr ? 'التقنيات المرشحة للتقييم (غير معتمدة)' : 'Candidate Technologies for Evaluation (Not Approved)'}:** ${c.implementationRecommendations.candidateTechnologies}`);
    }
    push(`- **${isAr ? 'المخاطر المعمارية' : 'Architectural Risks'}:** ${c.architecturalRisks || (isAr ? '_غير مسجل_' : '_None recorded_')}`);
    if (c.openQuestions.length > 0) {
      const openSummary = c.openQuestions
        .slice(0, 8)
        .map((oq) => (oq.detail ? `${oq.code}: ${oq.detail}` : `${oq.code} (${oq.status}): ${oq.question}`))
        .join(' | ');
      const extra = c.openQuestions.length > 8 ? ` (+${c.openQuestions.length - 8})` : '';
      push(`- **${isAr ? 'الأسئلة المفتوحة' : 'Open Questions'}:** ${openSummary}${extra}`);
    } else {
      push(isAr ? '- **الأسئلة المفتوحة:** لا يوجد' : '- **Open Questions:** None');
    }
    push('');
  }

  // 5. Architecture Classification Matrix
  push(isAr ? '## 5. مصفوفة التصنيف المعماري' : '## 5. Architecture Classification Matrix');
  push('');
  push(
    isAr
      ? '| الاهتمام | الفئة | الحالة | التصنيف المؤكد | توصية النظام (غير مؤكدة) | التقدم |'
      : '| Concern | Category | Status | Confirmed Classification | System Recommendation (Unconfirmed) | Progress |'
  );
  push('| --- | --- | --- | --- | --- | --- |');
  for (const c of data.concerns) {
    const confirmed = c.classificationConfirmed
      ? c.confirmedClassifications.map((x) => trCls(x.type)).join(', ')
      : isAr
        ? '_غير مؤكد_'
        : '_Not Confirmed_';
    const rec = !c.classificationConfirmed && c.recommendedClassifications.length
      ? c.recommendedClassifications.map(trCls).join(', ')
      : '—';
    push(`| ${c.name} | ${c.category} | ${c.status} | ${confirmed} | ${rec} | ${c.progress.answered}/${c.progress.total} |`);
  }
  push('');

  // 6. Dependencies Matrix
  push(isAr ? '## 6. مصفوفة الاعتماديات' : '## 6. Dependencies Matrix');
  push('');
  if (data.dependencies.length === 0) {
    push(isAr ? '_لا توجد اعتماديات مسجلة بعد._' : '_No dependencies recorded yet._');
  } else {
    push(
      isAr
        ? '| الاهتمام المصدر | يعتمد على | النوع | الإلزامية | الوصف |'
        : '| Source Concern | Depends On | Type | Criticality | Description |'
    );
    push('| --- | --- | --- | --- | --- |');
    for (const d of data.dependencies) {
      push(`| ${d.source} | ${d.target}${d.isInternalConcern ? '' : (isAr ? ' (خارجي)' : ' (External)')} | ${d.type} | ${d.mandatory ? (isAr ? 'إلزامي' : 'Mandatory') : (isAr ? 'اختياري' : 'Optional')} | ${d.description || '—'} |`);
    }
  }
  push('');

  // 7-10 Confirmed Groups
  const groupSections = isAr
    ? [
        { num: 7, title: 'خدمات المنصة المشتركة', key: 'Platform Service', empty: 'لا توجد اهتمامات مؤكدة كخدمات منصة حالياً.' },
        { num: 8, title: 'خدمات البنية التحتية', key: 'Infrastructure Service', empty: 'لا توجد اهتمامات مؤكدة كخدمات بنية تحتية حالياً.' },
        { num: 9, title: 'المكتبات المشتركة وحزم التطوير (SDKs)', key: 'Shared Library / SDK', empty: 'لا توجد اهتمامات مؤكدة كمكتبات مشتركة حالياً.' },
        { num: 10, title: 'القدرات على مستوى التطبيق', key: 'Application / Module-Level', empty: 'لا توجد اهتمامات مؤكدة على مستوى التطبيق حالياً.' }
      ]
    : [
        { num: 7, title: 'Shared Platform Services', key: 'Platform Service', empty: 'No concerns are currently confirmed as Platform Services.' },
        { num: 8, title: 'Infrastructure Services', key: 'Infrastructure Service', empty: 'No concerns are currently confirmed as Infrastructure Services.' },
        { num: 9, title: 'Shared Libraries and SDKs', key: 'Shared Library / SDK', empty: 'No concerns are currently confirmed as Shared Libraries / SDKs.' },
        { num: 10, title: 'Application-Level Capabilities', key: 'Application / Module-Level', empty: 'No concerns are currently confirmed as Application / Module-Level capabilities.' }
      ];

  for (const gs of groupSections) {
    push(`## ${gs.num}. ${gs.title}`);
    push('');
    const list = data.classifiedGroups[gs.key] || [];
    if (list.length === 0) {
      push(`_${gs.empty}_`);
    } else {
      for (const item of list) {
        push(`- **${item.name}** (${item.status}) — ${item.classificationJustification || item.description}`);
        if (item.multiClassificationSeparation) {
          push(`  - *${isAr ? 'فصل الحدود' : 'Boundary Separation'}:* ${item.multiClassificationSeparation}`);
        }
      }
    }
    push('');
  }

  // 11. Architecture Decisions
  push(isAr ? '## 11. القرارات المعمارية' : '## 11. Architecture Decisions');
  push('');
  push(isAr ? '### القرارات المؤكدة (Accepted)' : '### Confirmed Decisions (Accepted)');
  push('');
  if (data.decisions.confirmed.length === 0) {
    push(isAr ? '_لا توجد قرارات معمارية معتمدة مسجلة بعد._' : '_No accepted architectural decisions recorded yet._');
  } else {
    for (const d of data.decisions.confirmed) {
      push(`- **[${d.concernName}] ${d.title}** (${d.decisionDate || 'N/A'})`);
      push(`  - *${isAr ? 'الخيار المعتمد' : 'Selected Option'}:* ${d.selectedOption || '—'}`);
      push(`  - *${isAr ? 'المبرر' : 'Reasoning'}:* ${d.reasoning || '—'}`);
      if (d.consequences) push(`  - *${isAr ? 'التبعات' : 'Consequences'}:* ${d.consequences}`);
      if (d.participants) push(`  - *${isAr ? 'المشاركون' : 'Participants'}:* ${d.participants}`);
    }
  }
  push('');

  push(isAr ? '### القرارات المعلقة (Proposed)' : '### Pending Decisions (Proposed)');
  push('');
  if (data.decisions.pending.length === 0) {
    push(isAr ? '_لا توجد قرارات مقترحة معلقة._' : '_No pending proposed architectural decisions._');
  } else {
    for (const d of data.decisions.pending) {
      push(`- **[${d.concernName}] ${d.title}** (Status: Proposed)`);
      push(`  - *${isAr ? 'الخيار المقترح' : 'Proposed Option'}:* ${d.selectedOption || (isAr ? 'قيد التقييم' : 'Under evaluation')}`);
      if (d.context) push(`  - *${isAr ? 'السياق' : 'Context'}:* ${d.context}`);
      if (d.reasoning) push(`  - *${isAr ? 'المبرر الأولي' : 'Rationale so far'}:* ${d.reasoning}`);
    }
  }
  push('');

  // 12. Open Questions and Risks
  push(isAr ? '## 12. الأسئلة المفتوحة والمخاطر' : '## 12. Open Questions and Risks');
  push('');
  for (const c of data.concerns) {
    if (c.architecturalRisks || c.openQuestions.length > 0) {
      push(`### ${c.name}`);
      if (c.architecturalRisks) {
        push(`- **${isAr ? 'المخاطر المسجلة' : 'Recorded Risks'}:** ${c.architecturalRisks}`);
      }
      if (c.openQuestions.length > 0) {
        push(`- **${isAr ? `الأسئلة غير المحسومة (${c.openQuestions.length})` : `Unresolved / Undecided Questions (${c.openQuestions.length})`}:**`);
        for (const oq of c.openQuestions.slice(0, 10)) {
          push(`  - ${oq.code}: ${oq.detail || oq.question} _[${oq.status}]_`);
        }
        if (c.openQuestions.length > 10) {
          push(
            isAr
              ? `  - _...و ${c.openQuestions.length - 10} أسئلة إضافية غير محسومة._`
              : `  - _...and ${c.openQuestions.length - 10} additional unresolved questions._`
          );
        }
      }
      push('');
    }
  }

  // 13. Implementation Roadmap (strictly backed by confirmed decisions/classifications)
  push(isAr ? '## 13. خارطة طريق التنفيذ' : '## 13. Implementation Roadmap');
  push('');
  push(
    isAr
      ? '> تقتصر البنود أدناه على العناصر المدعومة بـ **تصنيفات مؤكدة** أو **قرارات معمارية معتمدة (Accepted)**. لا تُدرج التوصيات غير المؤكدة قبل موافقة الفريق.'
      : '> Only items backed by **confirmed classifications** or **Accepted architectural decisions** are included below. Unconfirmed recommendations are excluded until approved by the team.'
  );
  push('');
  const confirmedConcerns = data.concerns.filter((c) => c.classificationConfirmed);
  if (confirmedConcerns.length === 0 && data.decisions.confirmed.length === 0) {
    push(
      isAr
        ? '_لا يمكن اعتماد بنود لخارطة الطريق بعد لعدم وجود تصنيفات مؤكدة أو قرارات معتمدة._'
        : '_No roadmap items can be finalized yet because no concerns have confirmed classifications or accepted decisions._'
    );
  } else {
    for (const c of confirmedConcerns) {
      const acceptedForConcern = data.decisions.confirmed.filter((d) => d.concernId === c.id);
      const types = c.confirmedClassifications.map((x) => trCls(x.type)).join(' + ');
      push(`- **${c.name}** — ${isAr ? 'مؤكد كـ' : 'Confirmed as'} **${types}** (${c.status})`);
      if (c.deploymentModel) {
        push(`  - *${isAr ? 'نموذج النشر المؤكد' : 'Confirmed Deployment Model'}:* ${c.deploymentModel}`);
      }
      for (const ad of acceptedForConcern) {
        push(`  - *${isAr ? 'قرار معتمد' : 'Accepted Decision'}:* ${ad.title} -> ${ad.selectedOption}`);
      }
    }
  }
  push('');

  return lines.join('\n');
}

module.exports = {
  getBlueprintData,
  generateMarkdownBlueprint
};
