window.I18n = {
  lang: localStorage.getItem('cca_lang') || 'en',

  isRtl() {
    return this.lang === 'ar';
  },

  setLang(lang) {
    this.lang = lang === 'ar' ? 'ar' : 'en';
    localStorage.setItem('cca_lang', this.lang);
    document.documentElement.lang = this.lang;
    document.documentElement.dir = this.isRtl() ? 'rtl' : 'ltr';
  },

  toggle() {
    this.setLang(this.lang === 'ar' ? 'en' : 'ar');
  },

  t(key, vars = {}) {
    const dict = this.translations[this.lang] || this.translations.en;
    let str = dict[key] !== undefined ? dict[key] : this.translations.en[key] !== undefined ? this.translations.en[key] : key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
    return str;
  },

  arrowNext() {
    return this.isRtl() ? '&larr;' : '&rarr;';
  },

  arrowBack() {
    return this.isRtl() ? '&rarr;' : '&larr;';
  },

  status(val) {
    return this.statusMap[this.lang]?.[val] || val;
  },

  classification(val) {
    return this.classificationMap[this.lang]?.[val] || val;
  },

  category(val) {
    return this.categoryMap[this.lang]?.[val] || val;
  },

  section(key, short = false) {
    const entry = this.sectionMap[this.lang]?.[key];
    if (!entry) return key;
    return short ? entry.short : entry.full;
  },

  answerStatus(val) {
    return this.answerStatusMap[this.lang]?.[val] || val;
  },

  decisionStatus(val) {
    return this.decisionStatusMap[this.lang]?.[val] || val;
  },

  depType(val) {
    return this.depTypeMap[this.lang]?.[val] || val;
  },

  inputType(val) {
    return this.inputTypeMap[this.lang]?.[val] || val;
  },

  qText(q) {
    if (this.lang === 'ar' && q.code && this.questionsAr[q.code]?.text) {
      return this.questionsAr[q.code].text;
    }
    return q.question_text;
  },

  qHelp(q) {
    if (this.lang === 'ar' && q.code && this.questionsAr[q.code]?.help) {
      return this.questionsAr[q.code].help;
    }
    return q.help_description || '';
  },

  optionLabel(val) {
    if (this.lang === 'ar' && this.optionsAr[val]) {
      return this.optionsAr[val];
    }
    return val;
  },

  concernName(name) {
    if (this.lang === 'ar' && name && this.concernsAr[name]?.name) {
      return this.concernsAr[name].name;
    }
    return name;
  },

  concernDesc(name, fallback = '') {
    if (this.lang === 'ar' && name && this.concernsAr[name]?.desc) {
      return this.concernsAr[name].desc;
    }
    return fallback;
  },

  concernsAr: {
    'Identity Management': {
      name: 'إدارة الهوية (Identity Management)',
      desc: 'المصادقة المركزية، وتسجيل الدخول الموحد (SSO)، وإصدار الرموز، وإدارة دورة حياة هوية المستخدمين والخدمات عبر المنظومة الحكومية.'
    },
    Authorization: {
      name: 'التفويض والصلاحيات (Authorization)',
      desc: 'تقييم سياسات التحكم بالوصول المبني على الأدوار والسمات (RBAC/ABAC) عبر الخدمات وواجهات البرمجة.'
    },
    Auditing: {
      name: 'التدقيق (Auditing)',
      desc: 'تسجيل واستعلام غير قابل للتلاعب للإجراءات الأمنية والامتثالية والحرجة للأنظمة والمستخدمين.'
    },
    Logging: {
      name: 'تسجيل الأحداث (Logging)',
      desc: 'توحيد السجلات المهيكلة، وتمرير معرف الترابط (Correlation ID)، ومعايير ترحيل السجلات عبر خدمات Node.js و.NET.'
    },
    Caching: {
      name: 'التخزين المؤقت (Caching)',
      desc: 'بنية وأنماط التخزين المؤقت الموزع والمحلي لتقليل الحمل على قواعد البيانات وتحسين زمن الاستجابة.'
    },
    Messaging: {
      name: 'المراسلة غير المتزامنة (Messaging)',
      desc: 'ناقل الأحداث غير المتزامن ووسيط الرسائل الموثوق للتكامل المرن بين الخدمات.'
    },
    'Configuration Management': {
      name: 'إدارة الإعدادات (Configuration Management)',
      desc: 'توزيع وإدارة الإعدادات المركزية والديناميكية والخاصة بكل بيئة تشغيل للتطبيقات.'
    },
    'Document Management': {
      name: 'إدارة الوثائق (Document Management)',
      desc: 'رفع الوثائق والمرفقات الحكومية وفحصها أمنياً وفهرسة بياناتها الوصفية وإدارة إصداراتها واسترجاعها بأمان.'
    },
    Notifications: {
      name: 'الإشعارات (Notifications)',
      desc: 'إرسال الإشعارات متعددة القنوات (البريد، الرسائل القصيرة، الإشعارات الفورية، داخل التطبيق) مع القوالب وتتبع التسليم.'
    },
    'Exception Handling': {
      name: 'معالجة الاستثناءات (Exception Handling)',
      desc: 'تصنيف الأخطاء بشكل موحد، وصيغة RFC 7807 ProblemDetails، وتعقيم رسائل الخطأ الآمنة عبر واجهات API.'
    },
    Observability: {
      name: 'المراقبة والرصد (Observability)',
      desc: 'التتبع الموزع، وجمع المقاييس، وفحوصات الجاهزية، ولوحات القياس التليمتري الموحدة.'
    },
    Localization: {
      name: 'التوطين وتعدد اللغات (Localization)',
      desc: 'إدارة الموارد متعددة اللغات (العربية/الإنجليزية)، والتنسيق المحلي، ودعم اتجاه RTL/LTR.'
    },
    'Feature Management': {
      name: 'إدارة الميزات (Feature Management)',
      desc: 'أعلام الميزات (Feature Flags)، والإطلاق التدريجي، وتبديل القدرات وقت التشغيل دون إعادة نشر التطبيقات.'
    },
    'Secrets Management': {
      name: 'إدارة الأسرار (Secrets Management)',
      desc: 'التخزين الآمن، والتدوير، والحقن وقت التشغيل لبيانات اعتماد قواعد البيانات ومفاتيح API والشهادات.'
    },
    'API Management & Gateway': {
      name: 'إدارة واجهات البرمجة والبوابة (API Gateway)',
      desc: 'التوجيه المركزي للطلبات، وإنهاء TLS، وإدارة إصدارات API، ومواءمة المخططات، وإتاحة واجهات الشركاء B2B/G2G.'
    },
    'Integration & External Mediation': {
      name: 'التكامل والوساطة الخارجية (Integration)',
      desc: 'موائمات قياسية، وتحويل البروتوكولات والصيغ، والربط الصادر مع الجهات الحكومية والأنظمة الإرثية.'
    },
    'Workflow & Process Orchestration': {
      name: 'تنسيق سير العمل والعمليات (Workflow)',
      desc: 'مسارات الموافقات الحكومية طويلة الأمد، والمهام البشرية، ومؤقتات SLA، وتنسيق الساغا وآلات الحالة.'
    },
    'Rate Limiting & Throttling': {
      name: 'تحديد المعدل والحصص (Rate Limiting)',
      desc: 'فرض الحصص، والتحكم بالذروات، والتقييد حسب المستأجر أو العنوان، والحماية من إساءة الاستخدام.'
    },
    'Resilience & Fault Tolerance': {
      name: 'المرونة وتحمل الأعطال (Resilience)',
      desc: 'توحيد المهلات الزمنية، وإعادة المحاولة، وقواطع الدائرة، وعزل الموارد، وآليات التدهور الرشيق.'
    },
    'Validation & Input Sanitization': {
      name: 'التحقق وتعقيم المدخلات (Validation)',
      desc: 'التحقق الهيكلي ومن مخططات البيانات، وتعقيم المدخلات، وتوحيد عقود أخطاء التحقق، وفصلها عن قواعد النطاق.'
    },
    'Idempotency & Distributed Locking': {
      name: 'عدم التكرار والأقفال الموزعة (Idempotency)',
      desc: 'دلالات إعادة المحاولة الآمنة عبر مفاتيح عدم التكرار، ومنع الإرسال المكرر، والتحكم بالتزامن الموزع.'
    },
    'Background Jobs & Scheduling': {
      name: 'المهام الخلفية والجدولة (Background Jobs)',
      desc: 'معالجة الدفعات المجدولة، والمطابقات الدورية، والتنفيذ المؤجل، وتنسيق المهام الموزعة.'
    },
    'Cryptography, Digital Signatures & PKI': {
      name: 'التشفير والتوقيع الرقمي والبنية التحتية للمفاتيح (PKI)',
      desc: 'إدارة دورة حياة الشهادات، والتوقيع الرقمي لملفات XML/JSON/PDF، والتحقق، والختم الزمني، والتكامل مع HSM.'
    },
    'Data Privacy, PII Masking & Retention': {
      name: 'خصوصية البيانات وإخفاء PII والاحتفاظ',
      desc: 'التشفير على مستوى الحقول، وإخفاء البيانات الشخصية، ووسم تصنيف البيانات، وإنفاذ سياسات الاحتفاظ والأرشفة.'
    },
    'Multi-Tenancy & Context Propagation': {
      name: 'تعدد المستأجرين وتمرير السياق',
      desc: 'تمرير معرفات الترابط والمستأجر والجهة وسياق التفويض واللغة عبر ترويسات HTTP وgRPC والرسائل غير المتزامنة.'
    },
    'Health Checks & Service Discovery': {
      name: 'فحوصات الجاهزية واكتشاف الخدمات',
      desc: 'توحيد فحوصات الحياة والجاهزية والاعتماديات وعقود تسجيل الخدمات واكتشافها عبر العناقيد.'
    }
  },

  statusMap: {
    en: {
      Draft: 'Draft',
      'Under Discussion': 'Under Discussion',
      'Awaiting Decisions': 'Awaiting Decisions',
      Classified: 'Classified',
      Approved: 'Approved'
    },
    ar: {
      Draft: 'مسودة',
      'Under Discussion': 'قيد النقاش',
      'Awaiting Decisions': 'بانتظار القرارات',
      Classified: 'مصنّف',
      Approved: 'معتمد'
    }
  },

  classificationMap: {
    en: {
      'Shared Library / SDK': 'Shared Library / SDK',
      'Platform Service': 'Platform Service',
      'Infrastructure Service': 'Infrastructure Service',
      'Application / Module-Level': 'Application / Module-Level',
      Unclassified: 'Unclassified'
    },
    ar: {
      'Shared Library / SDK': 'مكتبة مشتركة / حزمة تطوير (SDK)',
      'Platform Service': 'خدمة منصة (Platform Service)',
      'Infrastructure Service': 'خدمة بنية تحتية',
      'Application / Module-Level': 'على مستوى التطبيق / الوحدة',
      Unclassified: 'غير مصنّف'
    }
  },

  categoryMap: {
    en: {
      'Security & Identity': 'Security & Identity',
      'Observability & Diagnostics': 'Observability & Diagnostics',
      'Messaging & Integration': 'Messaging & Integration',
      'Data & Storage': 'Data & Storage',
      'Configuration & Governance': 'Configuration & Governance',
      'Resilience & Application Core': 'Resilience & Application Core'
    },
    ar: {
      'Security & Identity': 'الأمن وإدارة الهوية',
      'Observability & Diagnostics': 'المراقبة والتشخيص',
      'Messaging & Integration': 'المراسلة والتكامل',
      'Data & Storage': 'البيانات والتخزين',
      'Configuration & Governance': 'الإعدادات والحوكمة',
      'Resilience & Application Core': 'المرونة ونواة التطبيقات'
    }
  },

  sectionMap: {
    en: {
      A_PURPOSE_SCOPE: { full: 'Purpose & Scope', short: 'Purpose & Scope' },
      B_OWNERSHIP: { full: 'Ownership & Responsibilities', short: 'Ownership' },
      C_CLASSIFICATION: { full: 'Architectural Classification', short: 'Classification' },
      D_COMMUNICATION: { full: 'Communication & Dependencies', short: 'Communication' },
      E_PERFORMANCE: { full: 'Performance & Scalability', short: 'Performance' },
      F_SECURITY: { full: 'Security & Governance', short: 'Security' },
      G_RELIABILITY: { full: 'Reliability & Operations', short: 'Reliability' },
      H_IMPLEMENTATION: { full: 'Implementation Strategy', short: 'Implementation Strategy' }
    },
    ar: {
      A_PURPOSE_SCOPE: { full: 'الغرض والنطاق', short: 'الغرض والنطاق' },
      B_OWNERSHIP: { full: 'الملكية والمسؤوليات', short: 'الملكية' },
      C_CLASSIFICATION: { full: 'التصنيف المعماري', short: 'التصنيف' },
      D_COMMUNICATION: { full: 'الاتصال والاعتماديات', short: 'الاتصال' },
      E_PERFORMANCE: { full: 'الأداء وقابلية التوسع', short: 'الأداء' },
      F_SECURITY: { full: 'الأمن والحوكمة', short: 'الأمن' },
      G_RELIABILITY: { full: 'الموثوقية والتشغيل', short: 'الموثوقية' },
      H_IMPLEMENTATION: { full: 'استراتيجية التنفيذ', short: 'استراتيجية التنفيذ' }
    }
  },

  answerStatusMap: {
    en: {
      'Not Answered': 'Not Answered',
      Answered: 'Answered',
      'Not Applicable': 'Not Applicable',
      'Not Decided': 'Not Decided'
    },
    ar: {
      'Not Answered': 'غير مُجاب',
      Answered: 'تمت الإجابة',
      'Not Applicable': 'لا ينطبق',
      'Not Decided': 'لم يُحسم بعد'
    }
  },

  decisionStatusMap: {
    en: {
      Proposed: 'Proposed',
      Accepted: 'Accepted',
      Rejected: 'Rejected',
      Superseded: 'Superseded'
    },
    ar: {
      Proposed: 'مقترح',
      Accepted: 'معتمد',
      Rejected: 'مرفوض',
      Superseded: 'مُستبدل'
    }
  },

  depTypeMap: {
    en: {
      Runtime: 'Runtime',
      'Authentication/Security': 'Authentication/Security',
      Data: 'Data',
      'Messaging/Async': 'Messaging/Async',
      Observability: 'Observability',
      Infrastructure: 'Infrastructure',
      'Build/SDK': 'Build/SDK'
    },
    ar: {
      Runtime: 'وقت التشغيل (Runtime)',
      'Authentication/Security': 'المصادقة / الأمن',
      Data: 'البيانات',
      'Messaging/Async': 'المراسلة / غير المتزامن',
      Observability: 'المراقبة والتتبع',
      Infrastructure: 'البنية التحتية',
      'Build/SDK': 'البناء / حزمة التطوير'
    }
  },

  inputTypeMap: {
    en: {
      single_line: 'Single-line text',
      multi_line: 'Multi-line text',
      single_select: 'Single selection',
      multi_select: 'Multiple selection',
      yes_no_not_decided: 'Yes / No / Not Decided'
    },
    ar: {
      single_line: 'نص من سطر واحد',
      multi_line: 'نص متعدد الأسطر',
      single_select: 'اختيار فردي',
      multi_select: 'اختيار متعدد',
      yes_no_not_decided: 'نعم / لا / لم يُحسم بعد'
    }
  },

  optionsAr: {
    Yes: 'نعم',
    No: 'لا',
    'Not Decided': 'لم يُحسم بعد',
    'Not Applicable': 'لا ينطبق',
    'All applications': 'جميع التطبيقات',
    'Selected applications': 'تطبيقات محددة',
    'Core platform services only': 'خدمات المنصة الأساسية فقط',
    'Purely technical capability': 'قدرة تقنية بحتة',
    'Contains business functionality': 'تحتوي على منطق أعمال',
    'Hybrid (technical core with configurable business policies)': 'هجينة (نواة تقنية مع سياسات أعمال قابلة للتهيئة)',
    'Platform Engineering Team': 'فريق هندسة المنصة',
    'Security & Identity Team': 'فريق الأمن والهوية',
    'Infrastructure & Cloud Ops Team': 'فريق البنية التحتية والعمليات السحابية',
    'Individual Application Teams': 'فرق التطبيقات الفردية',
    'Shared Governance / Inner-Source': 'حوكمة مشتركة / تطوير داخلي مشترك',
    'No data managed': 'لا تدير أي بيانات',
    'Purely technical / operational data': 'بيانات تقنية / تشغيلية بحتة',
    'Business / domain data': 'بيانات أعمال / نطاقية',
    'Both technical and business data': 'بيانات تقنية وبيانات أعمال معاً',
    'No customization (strict standard)': 'بدون تخصيص (معيار صارم)',
    'Configuration-driven customization': 'تخصيص عبر الإعدادات فقط',
    'Extensible via code hooks / plugins': 'قابلة للتوسيع عبر إضافات برمجية',
    'Full application autonomy': 'استقلالية كاملة لكل تطبيق',
    'Inside applications (in-process)': 'داخل التطبيقات (ضمن نفس العملية)',
    'Independently (separate runtime/process)': 'بشكل مستقل (عملية/بيئة تشغيل منفصلة)',
    'Both (in-process client/SDK + independent service)': 'كلاهما (مكتبة عميل داخل التطبيق + خدمة مستقلة)',
    'Yes - Network APIs (REST / gRPC / GraphQL)': 'نعم - واجهات برمجة شبكية (REST / gRPC / GraphQL)',
    'Yes - In-process SDK / Language APIs only': 'نعم - واجهات SDK برمجية داخلية فقط',
    'Infrastructure protocol endpoint': 'نقطة نهاية ببروتوكول بنية تحتية',
    'No external APIs': 'بدون واجهات برمجية خارجية',
    'Reusable code / package': 'شيفرة / حزمة برمجية قابلة لإعادة الاستخدام',
    'Software capability (independently consumable)': 'قدرة برمجية (قابلة للاستهلاك المستقل)',
    'Technical resource / runtime infrastructure': 'مورد تقني / بنية تحتية تشغيلية',
    'Application / module-specific logic': 'منطق خاص بالتطبيق / الوحدة',
    'Multiple components combined': 'مكونات متعددة مجتمعة',
    'Yes - fully autonomous': 'نعم - استقلالية تامة',
    'Yes - degraded or cached fallback': 'نعم - وضع مخفّض أو بديل مخبّأ',
    'No - hard runtime dependency': 'لا - اعتمادية تشغيلية إلزامية',
    'Low (< 10 req/s)': 'منخفض (< 10 طلبات/ث)',
    'Moderate (10 - 500 req/s)': 'متوسط (10 - 500 طلب/ث)',
    'High (500 - 5,000 req/s)': 'مرتفع (500 - 5,000 طلب/ث)',
    'Very High (> 5,000 req/s)': 'مرتفع جداً (> 5,000 طلب/ث)',
    'Batch / Periodic bursts': 'دُفعات / ذروات دورية',
    'Sub-millisecond (< 1 ms, in-process)': 'أقل من ميلي ثانية (< 1 ms، داخل العملية)',
    'Ultra-low latency (< 10 ms)': 'زمن استجابة منخفض جداً (< 10 ms)',
    'Standard real-time (< 100 ms)': 'زمن حقيقي قياسي (< 100 ms)',
    'Relaxed (< 1 s)': 'مرن (< 1 ثانية)',
    'Asynchronous / eventual': 'غير متزامن / اتساق لاحق',
    'No caching needed': 'لا حاجة للتخزين المؤقت',
    'Local in-memory caching': 'تخزين مؤقت محلي في الذاكرة',
    'Distributed caching': 'تخزين مؤقت موزع',
    'Multi-tier (local + distributed)': 'متعدد المستويات (محلي + موزع)',
    'In transit only (TLS / mTLS)': 'أثناء النقل فقط (TLS / mTLS)',
    'At rest only': 'أثناء التخزين فقط',
    'Both in transit and at rest': 'أثناء النقل والتخزين معاً',
    'End-to-end / envelope / field-level encryption': 'تشفير شامل / على مستوى الحقول',
    'No encryption required': 'لا يتطلب تشفيراً',
    'Mission-critical (99.99%+)': 'حرج للغاية (99.99%+)',
    'High availability (99.9%)': 'توفر عالٍ (99.9%)',
    'Standard availability (99.5%)': 'توفر قياسي (99.5%)',
    'Best effort / non-critical': 'أفضل جهد / غير حرج',
    'Retry with exponential backoff': 'إعادة المحاولة بتأخير تصاعدي',
    'Circuit breaker': 'قاطع الدائرة (Circuit Breaker)',
    'Dead-letter queue (DLQ)': 'طابور الرسائل الفاشلة (DLQ)',
    'Graceful degradation / fallback': 'تدهور رشيق / مسار بديل',
    'Fail-closed / reject request': 'إغلاق آمن / رفض الطلب',
    'Local buffering / disk spool': 'تخزين مؤقت محلي على القرص',
    'Immediate incident alerting': 'تنبيه فوري للحوادث'
  },

  questionsAr: {
    Q01: { text: 'ما المشكلة التي يعالجها هذا الاهتمام التقني؟', help: 'صف المشكلة التقنية أو التشغيلية الأساسية التي يعالجها عبر المنظومة.' },
    Q02: { text: 'لماذا تحتاج المنظومة إلى هذا الاهتمام؟', help: 'وضّح القيمة المضافة أو متطلبات التوحيد والامتثال والكفاءة.' },
    Q03: { text: 'ما هي التطبيقات التي تحتاج إلى هذه القدرة؟', help: 'اذكر البوابات الحكومية أو الأنظمة الخلفية أو الخدمات التي تحتاجها.' },
    Q04: { text: 'ما الوحدات داخل التطبيقات التي تحتاج إليها؟', help: 'حدد وحدات API أو خدمات النطاق أو المهام الخلفية أو واجهات المستخدم.' },
    Q05: { text: 'هل هذه القدرة مطلوبة لجميع التطبيقات أم لتطبيقات محددة فقط؟', help: 'يساعد في تحديد نطاق التوحيد واستراتيجية الاعتماد.' },
    Q06: { text: 'هل هي قدرة تقنية بحتة أم تحتوي على منطق أعمال؟', help: 'القدرات ذات منطق الأعمال تميل غالباً إلى خدمات المنصة أو مستوى التطبيق.' },
    Q07: { text: 'هل يجب أن تخضع هذه القدرة لملكية مركزية؟', help: 'الملكية المركزية ترجّح خدمات المنصة أو البنية التحتية أو حزم SDK المركزية.' },
    Q08: { text: 'من الجهة المسؤولة عن تنفيذها وصيانتها؟', help: 'حدد الفريق الهندسي أو التشغيلي المسؤول.' },
    Q09: { text: 'هل تمتلك هذه القدرة أي بيانات خاصة بها؟', help: 'القدرات التي تدير بيانات مرجعية نادراً ما تصلح كمجرد مكتبة SDK.' },
    Q10: { text: 'هل تدير بيانات أعمال أم بيانات تقنية بحتة؟', help: 'لتحديد تصنيف البيانات وحوكمتها وحدود الخدمة.' },
    Q11: { text: 'هل يمكن للتطبيقات تنفيذ هذه القدرة بشكل مستقل؟', help: 'تقييم مخاطر التفاوت الأمني أو التنظيمي في حال التنفيذ المستقل.' },
    Q12: { text: 'هل يُسمح للتطبيقات بتخصيص سلوكها؟', help: 'تحديد درجة التوحيد مقابل استقلالية التطبيقات.' },
    Q13: { text: 'هل يجب أن تعمل هذه القدرة داخل التطبيقات أم بشكل مستقل؟', help: 'معيار رئيسي للتمييز بين المكتبات المدمجة والخدمات المستقلة.' },
    Q14: { text: 'هل تحتاج إلى توفير واجهات برمجية (APIs)؟', help: 'واجهات الشبكة تشير لخدمة منصة، والواجهات البرمجية تشير لـ SDK.' },
    Q15: { text: 'هل تحتاج إلى تواصل غير متزامن؟', help: 'مثل نشر الأحداث أو الطوابير أو المعالجة الخلفية.' },
    Q16: { text: 'هل هي بالأساس شيفرة قابلة لإعادة الاستخدام أم قدرة برمجية أم مورد تقني؟', help: 'يرتبط مباشرة بأنواع التصنيف المعماري الأربعة.' },
    Q17: { text: 'هل تتطلب دورة حياة نشر مستقلة؟', help: 'إذا لزم التحديث أو التوسع دون إعادة نشر التطبيقات، يفضّل خدمة مستقلة.' },
    Q18: { text: 'هل يمكن تنفيذها كمكتبة أو حزمة تطوير (SDK)؟', help: 'راعِ تعدد لغات البرمجة وإلزامية الحوكمة المركزية.' },
    Q19: { text: 'ما الاهتمامات الأخرى في المنظومة التي تعتمد عليها؟', help: 'حدد الاعتماديات الصاعدة مثل الهوية أو السجلات أو الأسرار.' },
    Q20: { text: 'ما الاهتمامات الأخرى التي تعتمد عليها؟', help: 'حدد المستهلكين أو الاهتمامات التابعة لهذه القدرة.' },
    Q21: { text: 'هل تتطلب تواصلاً متزامناً؟', help: 'مثل التحقق الفوري أو الاستعلامات المتزامنة.' },
    Q22: { text: 'هل يمكن تنفيذ عملياتها بشكل غير متزامن؟', help: 'مثل إرسال الإشعارات أو ترحيل سجلات التدقيق.' },
    Q23: { text: 'هل تحتاج إلى وسيط رسائل (Message Broker)؟', help: 'تحديد الحاجة لطوابير دائمة أو نشر/اشتراك.' },
    Q24: { text: 'هل تتطلب الوصول إلى بنية تحتية مشتركة؟', help: 'مثل قواعد البيانات المشتركة أو Redis أو تخزين الكائنات.' },
    Q25: { text: 'هل يمكنها العمل عند تعطل خدمة منصة أخرى؟', help: 'تقييم مخاطر الأعطال المتسلسلة والعمل في الوضع المخفّض.' },
    Q26: { text: 'هل تقع هذه القدرة ضمن المسار الحرج لطلبات المستخدم؟', help: 'تؤثر مباشرة على زمن الاستجابة والتوافرية للمستخدم.' },
    Q27: { text: 'ما حجم الطلبات المتوقع؟', help: 'تقدير معدل التدفق في أوقات الذروة.' },
    Q28: { text: 'ما متطلبات زمن الاستجابة المتوقع؟', help: 'ميزانية الكمون (Latency) للعمليات المعتادة.' },
    Q29: { text: 'هل تتطلب توسعاً أفقياً (Horizontal Scaling)؟', help: 'هل تحتاج نسخاً متعددة أو عناقيد موزعة للنمو.' },
    Q30: { text: 'هل تحتاج تخزيناً مؤقتاً محلياً أم موزعاً؟', help: 'الموازنة بين اتساق الإبطال وتقليل رحلات الشبكة.' },
    Q31: { text: 'هل يمكن تنفيذ عملياتها في الخلفية؟', help: 'يوضح ملاءمتها للعمال الخلفيين والطوابير.' },
    Q32: { text: 'ماذا يحدث تحت الضغط العالي؟', help: 'صف آليات الضغط العكسي وتحديد المعدل والتوسع.' },
    Q33: { text: 'هل تتعامل مع معلومات حساسة أو مصنفة؟', help: 'تشمل البيانات الشخصية والبيانات المالية والأسرار.' },
    Q34: { text: 'هل تتطلب مصادقة (Authentication)؟', help: 'هل يجب التحقق من هوية المتصلين.' },
    Q35: { text: 'هل تتطلب تفويضاً (Authorization)؟', help: 'هل يجب تطبيق صلاحيات وأدوار دقيقة.' },
    Q36: { text: 'هل تحتاج إلى تدقيق (Auditing)؟', help: 'هل يجب تسجيل أثر أمني وتنظيمي للعمليات.' },
    Q37: { text: 'هل تحتاج إلى تشفير؟', help: 'حدد متطلبات التشفير أثناء النقل والتخزين.' },
    Q38: { text: 'هل توجد متطلبات للاحتفاظ بالبيانات (Retention)؟', help: 'مثلاً 90 يوماً أو 7 سنوات وفق الأنظمة الحكومية.' },
    Q39: { text: 'هل تتطلب حوكمة مركزية؟', help: 'مثل مراجعة المعمارية المؤسسية والامتثال الأمني.' },
    Q40: { text: 'ماذا يحدث إذا أصبحت هذه القدرة غير متاحة؟', help: 'صف أثر الانقطاع على الأعمال والتشغيل والأمن.' },
    Q41: { text: 'هل تستطيع التطبيقات مواصلة العمل بدونها؟', help: 'يحدد الحاجة لآلية Fail-Open أو Fail-Closed.' },
    Q42: { text: 'هل تتطلب توافرية عالية (High Availability)؟', help: 'مستوى اتفاقية التوافرية المستهدف (SLA).' },
    Q43: { text: 'هل تتطلب خطة تعافٍ من الكوارث (DR)؟', help: 'راعِ التبديل عبر المناطق وأهداف RPO و RTO.' },
    Q44: { text: 'كيف يجب التعامل مع الإخفاقات؟', help: 'اختر أنماط المرونة ومعالجة الأخطاء المناسبة.' },
    Q45: { text: 'هل تحتاج إلى مراقبة وتنبيهات؟', help: 'تشمل فحوصات الجاهزية ومؤشرات التشبع والتنبيهات.' },
    Q46: { text: 'ما متطلبات النسخ الاحتياطي والاستعادة؟', help: 'حدد وتيرة النسخ والاستعادة أو وضّح أنها عديمة الحالة.' },
    Q47: { text: 'ما منهجية التنفيذ الموصى بها؟', help: 'لخّص مقترح البناء أو الشراء أو التبني لمناقشة الورشة.' },
    Q48: { text: 'ما الخيارات التقنية التي ينبغي تقييمها؟', help: 'اذكر التقنيات المرشحة للتقييم (ليست معتمدة بعد).' },
    Q49: { text: 'ما أبرز المخاطر المعمارية؟', help: 'سجّل نقاط الفشل الأحادية أو الكمون أو صعوبات التبني.' },
    Q50: { text: 'ما القرارات التي لا تزال غير محسومة؟', help: 'قائمة بالأسئلة المعمارية المفتوحة التي تحتاج متابعة.' },
    Q51: { text: 'ما معايير القبول لهذه القدرة؟', help: 'عرّف معايير الجاهزية الوظيفية والأمنية والتشغيلية.' }
  },

  translations: {
    en: {
      appTitle: 'Cross-Cutting Concerns Architect',
      brandTitle: 'Concerns Architect',
      brandSub: 'Workshop & Decision Tool',
      navDashboard: 'Dashboard',
      navConcerns: 'Concerns Inventory',
      navDependencies: 'Dependency Map',
      navQuestions: 'Question Manager',
      navBlueprint: 'Architecture Blueprint',
      sidebarNote: 'Local SQLite Persistence',
      sidebarNoteSub: 'Government Ecosystem EA',
      newConcernBtn: '+ New Concern',
      addConcernBtn: '+ Add Concern',
      loading: 'Loading...',
      loadingApp: 'Loading Cross-Cutting Concerns Architect...',
      langButton: 'العربية',
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      duplicate: 'Duplicate',
      assess: 'Assess',
      remove: 'Remove',
      open: 'Open',
      reset: 'Reset',
      required: 'Required',
      optional: 'Optional',
      mandatory: 'Mandatory',
      external: 'External',
      active: 'Active',
      disabled: 'Disabled',
      confirmed: 'Confirmed',
      pending: 'Pending',
      complete: 'Complete',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      allClassifications: 'All Classifications',

      // Dashboard
      dashTitle: 'Cross-Cutting Concerns Dashboard',
      dashSubtitle: 'Government software ecosystem architecture overview, classification telemetry & workshop status',
      manageConcerns: 'Manage Concerns',
      generateBlueprint: 'Generate Blueprint',
      kpiTotalConcerns: 'Total Concerns',
      kpiUnderDiscussionHint: '{count} under discussion',
      kpiPlatformServices: 'Platform Services',
      kpiPlatformHint: 'Confirmed independent apps',
      kpiInfraServices: 'Infrastructure Services',
      kpiInfraHint: 'Confirmed technical runtimes',
      kpiSharedLibs: 'Shared Libraries / SDKs',
      kpiSharedLibsHint: 'Confirmed embedded packages',
      kpiAppLevel: 'Application-Level',
      kpiAppLevelHint: 'Locally owned capabilities',
      kpiFullyAssessed: 'Fully Assessed',
      kpiIncompleteHint: '{count} incomplete answers',
      kpiPendingDecisions: 'Pending Decisions',
      kpiAwaitingHint: '{count} concerns awaiting sign-off',
      groupedTitle: 'Concerns Grouped by Classification',
      groupedSubtitle: 'Live grouping from SQLite ({confirmed} confirmed · {awaiting} awaiting confirmation)',
      groupDescPlatform: 'Independently consumable software capabilities',
      groupDescInfra: 'Technical resources and runtime infrastructure',
      groupDescLib: 'Reusable in-process packages (npm / NuGet)',
      groupDescApp: 'Capabilities owned inside applications/modules',
      groupDescUnclassified: 'Concerns requiring workshop assessment or team confirmation',
      noConcernsInGroup: 'No concerns in this group yet.',
      awaitingClassificationTitle: 'Awaiting Classification Confirmation',

      // Concerns Inventory
      inventoryTitle: 'Concerns Inventory',
      inventorySubtitle: 'Search, manage, and open cross-cutting concerns for workshop assessment',
      searchPlaceholder: 'Search concerns by name or description...',
      colConcernName: 'Concern Name',
      colDescription: 'Description',
      colCategory: 'Category',
      colClassification: 'Classification',
      colStatus: 'Status',
      colAnsweredQuestions: 'Answered Questions',
      colLastUpdated: 'Last Updated',
      colActions: 'Actions',
      noMatchingConcerns: 'No concerns match the current filters.',
      depsCount: '{count} deps',
      decisionsCount: '{count} decisions',
      createConcernTitle: 'Add New Cross-Cutting Concern',
      editConcernTitle: 'Edit Concern: {name}',
      deleteConcernTitle: 'Confirm Concern Deletion',
      deleteConcernPrompt: 'Are you sure you want to delete',
      deleteConcernWarn: 'This will permanently remove its questionnaire answers, recorded architecture decisions, dependencies, and history.',
      deleteConcernConfirmBtn: 'Delete Concern',
      concernNameLabel: 'Concern Name *',
      concernNamePlaceholder: 'e.g., Rate Limiting & Throttling',
      categoryLabel: 'Category *',
      statusLabel: 'Status',
      statusApproveHint: 'Note: "Approved" requires all mandatory questions to be answered/N/A and classification confirmed.',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'Summarize what this concern addresses in the ecosystem...',
      initialNotesLabel: 'Initial Workshop Notes',
      workshopNotesLabel: 'Workshop Notes',
      notesPlaceholder: 'Optional context or participants...',
      createAndAssessBtn: 'Create & Start Assessment',
      saveChangesBtn: 'Save Changes',

      // Assessment Workspace
      statusPrefix: 'Status',
      editInfoBtn: 'Edit Info',
      allConcernsBack: 'All Concerns',
      progressSummary: '{answered} / {total} questions answered ({pct}%) · {na} N/A · {nd} Not Decided',
      mandatoryUnresolved: '{count} mandatory question(s) unresolved',
      allMandatoryResolved: 'All mandatory questions resolved',
      tabOverview: 'Overview',
      tabDependencies: 'Dependencies',
      tabDecisions: 'Final Decisions',
      tabClassificationReview: 'Classification Review',
      overviewTitle: 'Assessment Overview',
      continueQuestionnaire: 'Continue Questionnaire',
      classificationPendingBanner: 'Classification Pending Confirmation:',
      confirmedClassificationBanner: 'Confirmed Classification:',
      sectionCompletionTitle: 'Section Completion',
      colSection: 'Section',
      colCompleted: 'Completed',
      colMandatoryUnresolved: 'Mandatory Unresolved',
      colAction: 'Action',
      pendingCount: '{count} pending',
      saveWorkshopNotes: 'Save Workshop Notes',
      recentHistoryTitle: 'Recent Assessment History',
      noHistory: 'No history recorded yet.',
      saveSectionBtn: 'Save Section',
      saveAnswersBtn: 'Save Answers',
      saveNextSectionBtn: 'Save & Next Section',
      progressiveSaveHint: 'Answers persist locally in SQLite. You can pause and resume at any time.',
      resolvedProgressive: '{completed} / {total} resolved · Progressive save supported',
      noActiveQuestionsInSection: 'No active questions in this section for this concern category.',
      answerStatusLabel: 'Answer Status',
      optionalNotePlaceholder: 'Optional workshop notes / rationale...',
      enterConciseAnswer: 'Enter concise answer...',
      recordTeamAnswer: 'Record team answer and rationale...',
      selectOption: '-- Select option --',
      historicalWording: 'Historical question wording when answered: "{text}"',
      sectionNotesLabel: 'Section Notes & Workshop Discussion ({section})',
      sectionNotesPlaceholder: 'Capture open points, disagreements, or action items from this section...',

      // Dependencies
      depsTabTitle: 'Dependencies & Consumers',
      depsTabSubtitle: 'Link upstream concerns or shared infrastructure required by {name}',
      addDepBtn: '+ Add Dependency',
      addDepEmptyDiagram: 'Add dependencies below to see the relationship diagram.',
      svgConsumers: 'CONSUMERS (DEPEND ON THIS)',
      svgCurrent: 'CURRENT CONCERN',
      svgUpstream: 'DEPENDENCIES (UPSTREAM)',
      upstreamDepsTitle: 'Upstream Dependencies ({count})',
      downstreamDepsTitle: 'Downstream Dependents ({count})',
      colDependsOn: 'Depends On',
      colType: 'Type',
      colCriticality: 'Criticality',
      colDependingOn: 'Concern Depending on {name}',
      noOutgoingDeps: 'No outgoing dependencies recorded.',
      noIncomingDeps: 'No other cataloged concerns declare a dependency on this concern yet.',
      editDepTitle: 'Edit Dependency',
      addDepTitle: 'Add Dependency for {name}',
      existingConcernLabel: 'Existing Ecosystem Concern',
      externalCustomOpt: '-- External / Custom Component --',
      customTargetLabel: 'Custom / External Dependency Name *',
      customTargetPlaceholder: 'e.g., Object Storage (S3), HSM, SMS Gateway',
      depTypeLabel: 'Dependency Type',
      criticalityLabel: 'Criticality',
      depDescPlaceholder: 'Explain how and why this dependency is used...',
      saveDepBtn: 'Save Dependency',
      addDepSubmitBtn: 'Add Dependency',

      // Decisions
      decisionsTitle: 'Architecture Decisions (ADRs)',
      decisionsSubtitle: 'Record why the architecture team chose a specific option and preserve decision history',
      recordDecisionBtn: '+ Record Decision',
      noDecisions: 'No architectural decisions recorded yet for this concern.',
      dateLabel: 'Date',
      participantsLabel: 'Participants',
      notSpecified: 'Not specified',
      contextLabel: 'Context',
      optionsConsideredLabel: 'Options Considered',
      selectedOptionLabel: 'Selected Option',
      selectedBadge: 'Selected',
      prosLabel: 'Pros',
      consLabel: 'Cons',
      reasoningLabel: 'Reasoning',
      consequencesLabel: 'Consequences',
      editDecisionTitle: 'Edit Architecture Decision',
      recordDecisionTitle: 'Record Architecture Decision: {name}',
      decisionTitleLabel: 'Decision Title *',
      decisionTitlePlaceholder: 'e.g., Use Centralized OIDC Service with Local JWT Validation',
      decisionDateLabel: 'Decision Date',
      participantsPlaceholder: 'e.g., Chief Architect, Security Lead, Platform Team',
      contextPlaceholder: 'Architectural problem, constraints, and forces...',
      addOptionBtn: '+ Add Option',
      optionTitlePlaceholder: 'Option title...',
      prosPlaceholder: 'Pros...',
      consPlaceholder: 'Cons...',
      selectedOptionPlaceholder: 'Chosen architectural option...',
      reasoningPlaceholder: 'Why this option was selected over alternatives...',
      consequencesPlaceholder: 'Trade-offs, operational impact, follow-up actions...',
      updateDecisionBtn: 'Update Decision',
      saveDecisionBtn: 'Save Decision',

      // Classification Review
      classReviewNotice: 'Evidence-Based Classification Review: Suggestions below are derived exclusively from the team\'s questionnaire answers (never the concern name). The system never auto-approves a classification — the team must explicitly confirm it and record justification.',
      systemAnalysisTitle: 'System Analysis & Suggestion (Unconfirmed Guidance)',
      analysisFindingLabel: 'Analysis Finding:',
      suggestedTypesLabel: 'Suggested Implementation Type(s):',
      suggestedBadge: 'Suggested',
      evidenceScore: 'Evidence Score: {score}',
      supportingAnswers: 'Supporting Answers ({count})',
      contradictingAnswers: 'Contradicting Answers ({count})',
      noneRecordedYet: 'None recorded yet.',
      noneLabel: 'None.',
      considerationsLabel: 'Architectural Considerations',
      explicitConfirmTitle: 'Explicit Team Classification Confirmation',
      confirmedSub: 'Classification has been explicitly confirmed by the team.',
      notConfirmedSub: 'Not yet confirmed by the team.',
      awaitingConfirmBadge: 'Awaiting Confirmation',
      selectFinalTypesLabel: 'Select Final Implementation Type(s) *',
      multiTypeHint: 'You may select multiple implementation types when a concern genuinely spans multiple architectural layers.',
      separationLabel: 'Separation of Responsibilities (Required for Multi-Type Classification) *',
      separationPlaceholder: 'Explain clearly what each selected architectural component owns and how they interact...',
      justificationLabel: 'Explicit Classification Justification *',
      justificationPlaceholder: 'Document why the team confirmed this classification based on questionnaire evidence...',
      execModelLabel: 'Execution Model (Centralized vs Distributed)',
      execModelPlaceholder: 'e.g., Centralized cluster + distributed edge SDK',
      dataOwnershipLabel: 'Data Ownership',
      dataOwnershipPlaceholder: 'e.g., Owns policy store; stateless client cache',
      deployModelLabel: 'Deployment Model',
      deployModelPlaceholder: 'e.g., Kubernetes active-active + NuGet/npm packages',
      commMechLabel: 'Communication Mechanism',
      commMechPlaceholder: 'e.g., Synchronous HTTPS/gRPC + async AMQP events',
      availReqLabel: 'Availability Requirements',
      availReqPlaceholder: 'e.g., 99.99% multi-AZ with local fallback',
      perfReqLabel: 'Performance Requirements',
      perfReqPlaceholder: 'e.g., < 10 ms p95, 2,000 req/s',
      confirmClassificationBtn: 'Confirm Final Classification',

      // Question Manager
      qmTitle: 'Questionnaire Management',
      qmSubtitle: 'Configure workshop assessment questions in SQLite. New questions propagate to applicable concerns; editing preserves historical answers.',
      addQuestionBtn: '+ Add Question',
      allSectionsCount: 'All Sections ({count})',
      showDisabledQuestions: 'Show disabled questions',
      colOrder: 'Order',
      colCode: 'Code',
      colQuestion: 'Question',
      colInputType: 'Input Type',
      colRequired: 'Required',
      colCategories: 'Categories',
      allCategoriesLabel: 'All categories',
      optionsPrefix: 'Options:',
      enable: 'Enable',
      disable: 'Disable',
      noQuestionsMatch: 'No questions match this filter.',
      editQuestionTitle: 'Edit Question {code}',
      addQuestionTitle: 'Add New Assessment Question',
      editQuestionInfo: 'Historical answers recorded for existing concerns are preserved and will not be overwritten.',
      addQuestionInfo: 'Adding a question automatically assigns it to all existing applicable concerns.',
      codeLabel: 'Code',
      codePlaceholder: 'Auto (e.g., Q52)',
      sectionLabel: 'Section *',
      questionTextLabel: 'Question Text *',
      questionTextPlaceholder: 'Enter the architectural question...',
      inputTypeLabel: 'Input Type *',
      requirementLabel: 'Requirement',
      selectionOptionsLabel: 'Selection Options (one per line)',
      helpDescriptionLabel: 'Help Description',
      helpDescriptionPlaceholder: 'Guidance for architects during workshops...',
      applicableCategoriesLabel: 'Applicable Concern Categories (leave unchecked for ALL categories)',
      saveQuestionBtn: 'Save Question',
      createQuestionBtn: 'Create Question',

      // Dependency Map & Blueprint
      depMapTitle: 'Ecosystem Dependency Map',
      depMapSubtitle: 'Visual overview of inter-concern and external infrastructure dependencies (click any concern node to open it)',
      visualDiagramTitle: 'Visual Dependency Diagram',
      legendExternal: 'External Resource',
      depsMatrixTitle: 'Dependencies Matrix ({count})',
      colSourceConcern: 'Source Concern',
      blueprintTitle: 'Cross-Cutting Concerns Architecture Blueprint',
      blueprintSubtitle: 'Generated directly from stored workshop records, separating confirmed decisions from recommendations and open questions',
      copyMarkdown: 'Copy Markdown',
      copyJson: 'Copy JSON',
      downloadMarkdown: 'Download Markdown (.md)',
      downloadJson: 'Download JSON (.json)',
      viewMarkdown: 'Markdown Blueprint',
      viewJson: 'Structured JSON',
      generatedAt: 'Generated: {date}',
      confirmedClassificationsStat: 'Confirmed Classifications',
      acceptedAdrsStat: 'Accepted ADRs',
      pendingAdrsStat: 'Pending ADRs',
      dependenciesStat: 'Dependencies',

      // Toasts
      toastCreatedConcern: 'Created "{name}" with active questionnaire',
      toastConcernUpdated: 'Concern updated',
      toastConcernDeleted: 'Deleted "{name}"',
      toastDuplicated: 'Duplicated as "{name}"',
      toastStatusUpdated: 'Status updated to {status}',
      toastNotesSaved: 'Workshop notes saved',
      toastSectionSaved: 'Saved {section} answers',
      toastDepSaved: 'Dependency saved',
      toastDepRemoved: 'Dependency removed',
      toastDecisionSaved: 'Architecture decision saved',
      toastDecisionDeleted: 'Decision deleted',
      toastClassConfirmed: 'Classification explicitly confirmed!',
      toastQuestionSaved: 'Question saved',
      toastQuestionToggled: 'Question status updated',
      toastCopied: 'Copied blueprint to clipboard',
      toastCopyFailed: 'Copy failed; use Download button instead.',

      // EA Recommendations
      eaRecTitle: 'Senior EA Architect Recommendation',
      eaRecUnconfirmedBadge: 'EA Recommendation (Unconfirmed)',
      eaRecMatchesConfirmed: 'Matches Confirmed Classification',
      eaRecRecommendedLabel: 'Recommended Classification:',
      eaRecWhy: 'Architectural Rationale (Why):',
      eaRecSeparation: 'Recommended Separation of Responsibilities:',
      eaRecKeyQuestions: 'Key Workshop Questions to Validate:',
      eaRecPrefillBtn: 'Pre-fill Confirmation Form with EA Recommendation',
      eaRecPrefilledToast: 'Pre-filled form with EA recommendation. Review and click Confirm Final Classification.',
      eaRecInventoryPrefix: 'EA Rec:'
    },

    ar: {
      appTitle: 'مهندس الاهتمامات المشتركة',
      brandTitle: 'مهندس الاهتمامات',
      brandSub: 'أداة ورش العمل والقرارات المعمارية',
      navDashboard: 'لوحة المعلومات',
      navConcerns: 'سجل الاهتمامات',
      navDependencies: 'خريطة الاعتماديات',
      navQuestions: 'إدارة الأسئلة',
      navBlueprint: 'المخطط المعماري',
      sidebarNote: 'حفظ محلي في SQLite',
      sidebarNoteSub: 'المعمارية المؤسسية الحكومية',
      newConcernBtn: '+ اهتمام جديد',
      addConcernBtn: '+ إضافة اهتمام',
      loading: 'جارٍ التحميل...',
      loadingApp: 'جارٍ تحميل مهندس الاهتمامات المشتركة...',
      langButton: 'English',
      close: 'إغلاق',
      cancel: 'إلغاء',
      save: 'حفظ',
      edit: 'تعديل',
      delete: 'حذف',
      duplicate: 'نسخ',
      assess: 'تقييم',
      remove: 'إزالة',
      open: 'فتح',
      reset: 'إعادة ضبط',
      required: 'إلزامي',
      optional: 'اختياري',
      mandatory: 'إلزامي',
      external: 'خارجي',
      active: 'نشط',
      disabled: 'معطّل',
      confirmed: 'مؤكد',
      pending: 'معلق',
      complete: 'مكتمل',
      allCategories: 'جميع الفئات',
      allStatuses: 'جميع الحالات',
      allClassifications: 'جميع التصنيفات',

      // Dashboard
      dashTitle: 'لوحة معلومات الاهتمامات المشتركة',
      dashSubtitle: 'نظرة شاملة على بنية المنظومة الحكومية، مؤشرات التصنيف، وحالة ورش العمل المعمارية',
      manageConcerns: 'إدارة الاهتمامات',
      generateBlueprint: 'توليد المخطط المعماري',
      kpiTotalConcerns: 'إجمالي الاهتمامات',
      kpiUnderDiscussionHint: '{count} قيد النقاش',
      kpiPlatformServices: 'خدمات المنصة',
      kpiPlatformHint: 'تطبيقات مستقلة مؤكدة',
      kpiInfraServices: 'خدمات البنية التحتية',
      kpiInfraHint: 'مكونات تشغيلية مؤكدة',
      kpiSharedLibs: 'المكتبات المشتركة / SDK',
      kpiSharedLibsHint: 'حزم برمجية مدمجة مؤكدة',
      kpiAppLevel: 'على مستوى التطبيق',
      kpiAppLevelHint: 'قدرات مملوكة محلياً',
      kpiFullyAssessed: 'مكتملة التقييم',
      kpiIncompleteHint: '{count} بإجابات غير مكتملة',
      kpiPendingDecisions: 'قرارات معلقة',
      kpiAwaitingHint: '{count} اهتمامات بانتظار الاعتماد',
      groupedTitle: 'الاهتمامات مصنفة حسب النوع المعماري',
      groupedSubtitle: 'تجميع مباشر من SQLite ({confirmed} مؤكد · {awaiting} بانتظار التأكيد)',
      groupDescPlatform: 'قدرات برمجية قابلة للاستهلاك والنشر بشكل مستقل',
      groupDescInfra: 'موارد تقنية وبيئات تشغيلية مستقلة',
      groupDescLib: 'حزم برمجية مدمجة داخل التطبيقات (npm / NuGet)',
      groupDescApp: 'قدرات مملوكة ومنفذة داخل التطبيقات والوحدات',
      groupDescUnclassified: 'اهتمامات تتطلب استكمال التقييم أو تأكيد الفريق المعماري',
      noConcernsInGroup: 'لا توجد اهتمامات في هذه المجموعة بعد.',
      awaitingClassificationTitle: 'بانتظار تأكيد التصنيف',

      // Concerns Inventory
      inventoryTitle: 'سجل الاهتمامات المشتركة',
      inventorySubtitle: 'البحث والإدارة وفتح الاهتمامات لإجراء التقييم المعماري في ورش العمل',
      searchPlaceholder: 'ابحث بالاسم أو الوصف...',
      colConcernName: 'اسم الاهتمام',
      colDescription: 'الوصف',
      colCategory: 'الفئة',
      colClassification: 'التصنيف',
      colStatus: 'الحالة',
      colAnsweredQuestions: 'الأسئلة المُجابة',
      colLastUpdated: 'آخر تحديث',
      colActions: 'الإجراءات',
      noMatchingConcerns: 'لا توجد اهتمامات مطابقة لمعايير البحث الحالية.',
      depsCount: '{count} اعتماديات',
      decisionsCount: '{count} قرارات',
      createConcernTitle: 'إضافة اهتمام مشترك جديد',
      editConcernTitle: 'تعديل الاهتمام: {name}',
      deleteConcernTitle: 'تأكيد حذف الاهتمام',
      deleteConcernPrompt: 'هل أنت متأكد من حذف',
      deleteConcernWarn: 'سيؤدي ذلك إلى إزالة إجابات الاستبيان والقرارات المعمارية والاعتماديات والسجل التاريخي نهائياً.',
      deleteConcernConfirmBtn: 'حذف الاهتمام',
      concernNameLabel: 'اسم الاهتمام *',
      concernNamePlaceholder: 'مثال: تحديد معدل الطلبات (Rate Limiting)',
      categoryLabel: 'الفئة *',
      statusLabel: 'الحالة',
      statusApproveHint: 'ملاحظة: تتطلب حالة "معتمد" الإجابة على جميع الأسئلة الإلزامية وتأكيد التصنيف المعماري.',
      descriptionLabel: 'الوصف',
      descriptionPlaceholder: 'لخّص المشكلة أو القدرة التي يعالجها هذا الاهتمام...',
      initialNotesLabel: 'ملاحظات الورشة الأولية',
      workshopNotesLabel: 'ملاحظات ورشة العمل',
      notesPlaceholder: 'سياق إضافي أو أسماء المشاركين...',
      createAndAssessBtn: 'إنشاء وبدء التقييم',
      saveChangesBtn: 'حفظ التعديلات',

      // Assessment Workspace
      statusPrefix: 'الحالة',
      editInfoBtn: 'تعديل البيانات',
      allConcernsBack: 'كل الاهتمامات',
      progressSummary: 'تمت الإجابة على {answered} / {total} سؤالاً ({pct}%) · {na} لا ينطبق · {nd} لم يُحسم',
      mandatoryUnresolved: '{count} سؤالاً إلزامياً غير محسوم',
      allMandatoryResolved: 'تم استيفاء جميع الأسئلة الإلزامية',
      tabOverview: 'نظرة عامة',
      tabDependencies: 'الاعتماديات',
      tabDecisions: 'القرارات النهائية',
      tabClassificationReview: 'مراجعة التصنيف',
      overviewTitle: 'ملخص التقييم',
      continueQuestionnaire: 'متابعة الاستبيان',
      classificationPendingBanner: 'التصنيف بانتظار التأكيد:',
      confirmedClassificationBanner: 'التصنيف المؤكد:',
      sectionCompletionTitle: 'اكتمال الأقسام',
      colSection: 'القسم',
      colCompleted: 'المكتمل',
      colMandatoryUnresolved: 'الإلزامية غير المحسومة',
      colAction: 'الإجراء',
      pendingCount: '{count} معلق',
      saveWorkshopNotes: 'حفظ ملاحظات الورشة',
      recentHistoryTitle: 'سجل التعديلات الأخير',
      noHistory: 'لا يوجد سجل تاريخي بعد.',
      saveSectionBtn: 'حفظ القسم',
      saveAnswersBtn: 'حفظ الإجابات',
      saveNextSectionBtn: 'حفظ والانتقال للقسم التالي',
      progressiveSaveHint: 'تُحفظ الإجابات محلياً في SQLite ويمكنك التوقف والاستئناف في أي وقت.',
      resolvedProgressive: 'تم استيفاء {completed} / {total} · الحفظ التدريجي متاح',
      noActiveQuestionsInSection: 'لا توجد أسئلة نشطة في هذا القسم لفئة هذا الاهتمام.',
      answerStatusLabel: 'حالة الإجابة',
      optionalNotePlaceholder: 'ملاحظات ورشة العمل أو المبررات (اختياري)...',
      enterConciseAnswer: 'أدخل إجابة موجزة...',
      recordTeamAnswer: 'سجّل إجابة الفريق والمبررات...',
      selectOption: '-- اختر خياراً --',
      historicalWording: 'صيغة السؤال التاريخية عند الإجابة: "{text}"',
      sectionNotesLabel: 'ملاحظات القسم ونقاش ورشة العمل ({section})',
      sectionNotesPlaceholder: 'دوّن النقاط المفتوحة أو نقاط الاختلاف أو مهام المتابعة لهذا القسم...',

      // Dependencies
      depsTabTitle: 'الاعتماديات والمستهلكون',
      depsTabSubtitle: 'اربط الاهتمامات الصاعدة أو موارد البنية التحتية التي يعتمد عليها {name}',
      addDepBtn: '+ إضافة اعتمادية',
      addDepEmptyDiagram: 'أضف اعتماديات أدناه لعرض مخطط العلاقات.',
      svgConsumers: 'المستهلكون (يعتمدون عليه)',
      svgCurrent: 'الاهتمام الحالي',
      svgUpstream: 'الاعتماديات (الصاعدة)',
      upstreamDepsTitle: 'الاعتماديات الصاعدة ({count})',
      downstreamDepsTitle: 'المستهلكون التابعون ({count})',
      colDependsOn: 'يعتمد على',
      colType: 'النوع',
      colCriticality: 'الأهمية',
      colDependingOn: 'الاهتمام المعتمد على {name}',
      noOutgoingDeps: 'لا توجد اعتماديات صادرة مسجلة.',
      noIncomingDeps: 'لا توجد اهتمامات أخرى مسجلة تعتمد على هذا الاهتمام حالياً.',
      editDepTitle: 'تعديل الاعتمادية',
      addDepTitle: 'إضافة اعتمادية لـ {name}',
      existingConcernLabel: 'اهتمام قائم في المنظومة',
      externalCustomOpt: '-- مكون خارجي / مخصص --',
      customTargetLabel: 'اسم الاعتمادية الخارجية / المخصصة *',
      customTargetPlaceholder: 'مثال: تخزين الكائنات (S3)، بوابة رسائل SMS',
      depTypeLabel: 'نوع الاعتمادية',
      criticalityLabel: 'درجة الإلزام',
      depDescPlaceholder: 'اشرح كيف ولماذا تُستخدم هذه الاعتمادية...',
      saveDepBtn: 'حفظ الاعتمادية',
      addDepSubmitBtn: 'إضافة الاعتمادية',

      // Decisions
      decisionsTitle: 'القرارات المعمارية (ADRs)',
      decisionsSubtitle: 'توثيق سبب اختيار الفريق المعماري لخيار محدد وحفظ تاريخ القرارات',
      recordDecisionBtn: '+ تسجيل قرار',
      noDecisions: 'لا توجد قرارات معمارية مسجلة لهذا الاهتمام بعد.',
      dateLabel: 'التاريخ',
      participantsLabel: 'المشاركون',
      notSpecified: 'غير محدد',
      contextLabel: 'السياق',
      optionsConsideredLabel: 'الخيارات المدروسة',
      selectedOptionLabel: 'الخيار المعتمد',
      selectedBadge: 'مختار',
      prosLabel: 'المزايا',
      consLabel: 'العيوب',
      reasoningLabel: 'المبررات',
      consequencesLabel: 'التبعات والأثر',
      editDecisionTitle: 'تعديل القرار المعماري',
      recordDecisionTitle: 'تسجيل قرار معماري: {name}',
      decisionTitleLabel: 'عنوان القرار *',
      decisionTitlePlaceholder: 'مثال: اعتماد خدمة OIDC مركزية مع التحقق المحلي من JWT',
      decisionDateLabel: 'تاريخ القرار',
      participantsPlaceholder: 'مثال: كبير المعماريين، قائد الأمن، فريق المنصة',
      contextPlaceholder: 'المشكلة المعمارية والقيود والدوافع...',
      addOptionBtn: '+ إضافة خيار',
      optionTitlePlaceholder: 'عنوان الخيار...',
      prosPlaceholder: 'المزايا...',
      consPlaceholder: 'العيوب...',
      selectedOptionPlaceholder: 'الخيار المعماري المختار...',
      reasoningPlaceholder: 'لماذا تم اختيار هذا الخيار دون البدائل الأخرى...',
      consequencesPlaceholder: 'المقايضات والأثر التشغيلي وإجراءات المتابعة...',
      updateDecisionBtn: 'تحديث القرار',
      saveDecisionBtn: 'حفظ القرار',

      // Classification Review
      classReviewNotice: 'مراجعة التصنيف المبنية على الأدلة: المقترحات أدناه مستخلصة حصراً من إجابات الاستبيان (وليس من اسم الاهتمام). لا يعتمد النظام أي تصنيف تلقائياً — يجب على الفريق تأكيده صراحةً وتوثيق المبرر.',
      systemAnalysisTitle: 'تحليل النظام والاقتراح (إرشاد غير مؤكد)',
      analysisFindingLabel: 'نتيجة التحليل:',
      suggestedTypesLabel: 'النوع/الأنواع المقترحة للتنفيذ:',
      suggestedBadge: 'مقترح',
      evidenceScore: 'رصيد الأدلة: {score}',
      supportingAnswers: 'الإجابات الداعمة ({count})',
      contradictingAnswers: 'الإجابات المعارضة ({count})',
      noneRecordedYet: 'لم يُسجل شيء بعد.',
      noneLabel: 'لا يوجد.',
      considerationsLabel: 'الاعتبارات المعمارية',
      explicitConfirmTitle: 'تأكيد الفريق الصريح للتصنيف المعماري',
      confirmedSub: 'تم تأكيد التصنيف صراحةً من قِبل الفريق.',
      notConfirmedSub: 'لم يتم التأكيد من الفريق بعد.',
      awaitingConfirmBadge: 'بانتظار التأكيد',
      selectFinalTypesLabel: 'اختر نوع/أنواع التنفيذ النهائية *',
      multiTypeHint: 'يمكنك اختيار أكثر من نوع تنفيذ عندما يمتد الاهتمام فعلياً عبر عدة طبقات معمارية.',
      separationLabel: 'فصل المسؤوليات (مطلوب عند اختيار أكثر من نوع) *',
      separationPlaceholder: 'وضّح بدقة ما يملكه كل مكون معماري مختار وكيفية التكامل بينها...',
      justificationLabel: 'مبرر التصنيف الصريح *',
      justificationPlaceholder: 'وثّق سبب تأكيد الفريق لهذا التصنيف بناءً على أدلة الاستبيان...',
      execModelLabel: 'نموذج التنفيذ (مركزي مقابل موزع)',
      execModelPlaceholder: 'مثال: عنقود مركزي + حزمة SDK موزعة عند الحافة',
      dataOwnershipLabel: 'ملكية البيانات',
      dataOwnershipPlaceholder: 'مثال: يملك قاعدة السياسات؛ ذاكرة مؤقتة عديمة الحالة لدى العميل',
      deployModelLabel: 'نموذج النشر',
      deployModelPlaceholder: 'مثال: حاويات Kubernetes نشطة + حزم npm/NuGet',
      commMechLabel: 'آلية التواصل',
      commMechPlaceholder: 'مثال: واجهات HTTPS/gRPC متزامنة + أحداث AMQP غير متزامنة',
      availReqLabel: 'متطلبات التوافرية',
      availReqPlaceholder: 'مثال: 99.99% عبر مناطق متعددة مع مسار بديل محلي',
      perfReqLabel: 'متطلبات الأداء',
      perfReqPlaceholder: 'مثال: < 10 مللي ثانية عند p95، 2,000 طلب/ث',
      confirmClassificationBtn: 'تأكيد التصنيف النهائي',

      // Question Manager
      qmTitle: 'إدارة استبيان التقييم',
      qmSubtitle: 'إدارة الأسئلة في SQLite. الأسئلة الجديدة تُضاف تلقائياً للاهتمامات المطبقة، وتعديل الأسئلة يحفظ الإجابات التاريخية.',
      addQuestionBtn: '+ إضافة سؤال',
      allSectionsCount: 'جميع الأقسام ({count})',
      showDisabledQuestions: 'إظهار الأسئلة المعطّلة',
      colOrder: 'الترتيب',
      colCode: 'الرمز',
      colQuestion: 'السؤال',
      colInputType: 'نوع الإدخال',
      colRequired: 'الإلزامية',
      colCategories: 'الفئات',
      allCategoriesLabel: 'جميع الفئات',
      optionsPrefix: 'الخيارات:',
      enable: 'تفعيل',
      disable: 'تعطيل',
      noQuestionsMatch: 'لا توجد أسئلة مطابقة لهذا التصفية.',
      editQuestionTitle: 'تعديل السؤال {code}',
      addQuestionTitle: 'إضافة سؤال تقييم جديد',
      editQuestionInfo: 'الإجابات التاريخية المسجلة للاهتمامات الحالية محفوظة ولن يتم استبدالها.',
      addQuestionInfo: 'إضافة السؤال توزّعه تلقائياً على جميع الاهتمامات المطبقة حالياً.',
      codeLabel: 'الرمز',
      codePlaceholder: 'تلقائي (مثال: Q52)',
      sectionLabel: 'القسم *',
      questionTextLabel: 'نص السؤال *',
      questionTextPlaceholder: 'أدخل السؤال المعماري...',
      inputTypeLabel: 'نوع الإدخال *',
      requirementLabel: 'الإلزامية',
      selectionOptionsLabel: 'خيارات الاختيار (خيار في كل سطر)',
      helpDescriptionLabel: 'وصف توضيحي',
      helpDescriptionPlaceholder: 'إرشادات للمعماريين أثناء ورش العمل...',
      applicableCategoriesLabel: 'فئات الاهتمامات المعنية (اتركه فارغاً للتطبيق على الجميع)',
      saveQuestionBtn: 'حفظ السؤال',
      createQuestionBtn: 'إنشاء السؤال',

      // Dependency Map & Blueprint
      depMapTitle: 'خريطة اعتماديات المنظومة',
      depMapSubtitle: 'عرض مرئي للاعتماديات بين الاهتمامات وموارد البنية التحتية (انقر على أي عقدة لفتحها)',
      visualDiagramTitle: 'مخطط الاعتماديات المرئي',
      legendExternal: 'مورد خارجي',
      depsMatrixTitle: 'مصفوفة الاعتماديات ({count})',
      colSourceConcern: 'الاهتمام المصدر',
      blueprintTitle: 'المخطط المعماري للاهتمامات المشتركة',
      blueprintSubtitle: 'مولّد مباشرة من سجلات ورش العمل الفعلية مع فصل القرارات المعتمدة عن التوصيات والأسئلة المفتوحة',
      copyMarkdown: 'نسخ Markdown',
      copyJson: 'نسخ JSON',
      downloadMarkdown: 'تنزيل Markdown (.md)',
      downloadJson: 'تنزيل JSON (.json)',
      viewMarkdown: 'مستند Markdown',
      viewJson: 'بيانات JSON المهيكلة',
      generatedAt: 'تاريخ التوليد: {date}',
      confirmedClassificationsStat: 'تصنيفات مؤكدة',
      acceptedAdrsStat: 'قرارات معتمدة',
      pendingAdrsStat: 'قرارات معلقة',
      dependenciesStat: 'الاعتماديات',

      // Toasts
      toastCreatedConcern: 'تم إنشاء "{name}" وتجهيز الاستبيان النشط',
      toastConcernUpdated: 'تم تحديث بيانات الاهتمام',
      toastConcernDeleted: 'تم حذف "{name}"',
      toastDuplicated: 'تم النسخ باسم "{name}"',
      toastStatusUpdated: 'تم تحديث الحالة إلى {status}',
      toastNotesSaved: 'تم حفظ ملاحظات الورشة',
      toastSectionSaved: 'تم حفظ إجابات {section}',
      toastDepSaved: 'تم حفظ الاعتمادية',
      toastDepRemoved: 'تمت إزالة الاعتمادية',
      toastDecisionSaved: 'تم حفظ القرار المعماري',
      toastDecisionDeleted: 'تم حذف القرار المعماري',
      toastClassConfirmed: 'تم تأكيد التصنيف المعماري بنجاح!',
      toastQuestionSaved: 'تم حفظ السؤال',
      toastQuestionToggled: 'تم تحديث حالة السؤال',
      toastCopied: 'تم نسخ المخطط المعماري إلى الحافظة',
      toastCopyFailed: 'تعذر النسخ؛ استخدم زر التنزيل بدلاً من ذلك.',

      // EA Recommendations
      eaRecTitle: 'توصية كبير المعماريين المؤسسيين (EA)',
      eaRecUnconfirmedBadge: 'توصية معمارية (غير مؤكدة)',
      eaRecMatchesConfirmed: 'يطابق التصنيف المؤكد',
      eaRecRecommendedLabel: 'التصنيف الموصى به:',
      eaRecWhy: 'المبرر المعماري (لماذا):',
      eaRecSeparation: 'فصل المسؤوليات الموصى به:',
      eaRecKeyQuestions: 'الأسئلة المحورية للتحقق في الورشة:',
      eaRecPrefillBtn: 'تعبئة نموذج التأكيد بالتوصية المعمارية',
      eaRecPrefilledToast: 'تمت تعبئة النموذج بالتوصية المعمارية. راجعها ثم اضغط تأكيد التصنيف النهائي.',
      eaRecInventoryPrefix: 'توصية EA:'
    }
  }
};

// Apply initial html dir/lang immediately on script load
window.I18n.setLang(window.I18n.lang);
