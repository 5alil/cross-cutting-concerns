const EA_RECOMMENDATIONS = {
  'Identity Management': {
    types: ['Platform Service'],
    rationale: 'Owns authoritative user/service identities, SSO/OIDC token issuance, MFA, and federation; requires centralized security governance and an independent deployment lifecycle.',
    rationaleAr: 'تمتلك هويات المستخدمين والخدمات المرجعية، وإصدار رموز OIDC/SSO، والمصادقة متعددة العوامل، والربط الفيدرالي؛ وتتطلب حوكمة أمنية مركزية ودورة حياة نشر مستقلة.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q07', 'Q09', 'Q13', 'Q14', 'Q17', 'Q33']
  },
  Authorization: {
    types: ['Platform Service', 'Shared Library / SDK'],
    rationale: 'Centralized RBAC/ABAC policy administration and governance require a Platform Service, while per-request permission checks on the critical path must run in-process via an SDK with cached policies/claims to avoid network bottlenecks.',
    rationaleAr: 'إدارة سياسات RBAC/ABAC وحوكمتها مركزياً تتطلب خدمة منصة، بينما فحص الصلاحيات لكل طلب في المسار الحرج يجب أن يعمل داخل التطبيق عبر حزمة SDK بسياسات مخبأة لتجنب اختناق الشبكة.',
    separation: 'Platform Service owns policy definitions, role assignments, and auditability; Shared Library / SDK enforces policy evaluation locally inside services using signed tokens and cached policy bundles.',
    separationAr: 'خدمة المنصة تملك تعريف السياسات وتعيين الأدوار والحوكمة؛ وحزمة SDK تنفذ تقييم السياسات محلياً داخل الخدمات باستخدام الرموز الموقعة وحزم السياسات المخبأة.',
    keyQuestions: ['Q06', 'Q13', 'Q14', 'Q26', 'Q28', 'Q30']
  },
  'Secrets Management': {
    types: ['Infrastructure Service', 'Shared Library / SDK'],
    rationale: 'Encrypted storage, HSM backing, automated rotation, and access policies belong in a dedicated Infrastructure secret store (Vault/KMS), paired with an SDK for runtime retrieval, memory caching, and zero-downtime refresh.',
    rationaleAr: 'التخزين المشفر والربط مع HSM والتدوير التلقائي وسياسات الوصول تخص خدمة بنية تحتية مستقلة (Vault/KMS)، مقترنة بحزمة SDK للجلب وقت التشغيل والتخزين المؤقت بالذاكرة والتحديث دون انقطاع.',
    separation: 'Infrastructure Service stores, encrypts, audits, and rotates secrets; Shared Library / SDK injects and refreshes secrets safely inside consuming runtimes without persisting them to disk.',
    separationAr: 'خدمة البنية التحتية تخزن وتشفر وتدقق وتدور الأسرار؛ وحزمة SDK تحقن الأسرار وتحدثها بأمان في الذاكرة دون حفظها على القرص.',
    keyQuestions: ['Q09', 'Q16', 'Q24', 'Q33', 'Q37']
  },
  'Cryptography, Digital Signatures & PKI': {
    types: ['Platform Service', 'Infrastructure Service'],
    rationale: 'Private signing keys must remain isolated inside HSM/KMS Infrastructure, while centralized XML/JSON/PDF signing, signature verification, timestamping, and certificate lifecycle workflows are exposed safely via a Platform Service.',
    rationaleAr: 'يجب عزل مفاتيح التوقيع الخاصة داخل بنية HSM/KMS التحتية، بينما تُقدّم عمليات التوقيع الرقمي لـ XML/JSON/PDF والتحقق والختم الزمني وإدارة الشهادات مركزياً عبر خدمة منصة.',
    separation: 'Infrastructure Service (HSM/CA) safeguards root/signing keys and performs raw cryptographic operations; Platform Service exposes standardized signing/verification APIs and manages certificate policies.',
    separationAr: 'خدمة البنية التحتية (HSM/CA) تحمي المفاتيح وتنفذ العمليات التشفيرية الخام؛ وخدمة المنصة توفر واجهات التوقيع والتحقق المعيارية وتدير سياسات الشهادات.',
    keyQuestions: ['Q07', 'Q09', 'Q14', 'Q17', 'Q33', 'Q37']
  },
  Auditing: {
    types: ['Platform Service', 'Shared Library / SDK'],
    rationale: 'Regulatory compliance requires tamper-evident central audit storage and query APIs (Platform Service), while applications must emit standardized audit envelopes asynchronously without blocking transactions (SDK).',
    rationaleAr: 'الامتثال التنظيمي يتطلب مخزن تدقيق مركزي غير قابل للتلاعب وواجهات استعلام (خدمة منصة)، بينما ترسل التطبيقات مغلفات التدقيق القياسية بشكل غير متزامن دون تعطيل المعاملات (SDK).',
    separation: 'Shared Library / SDK constructs validated audit events with user/correlation context and ships them asynchronously; Platform Service ingests, signs/persists immutably, and serves compliance queries.',
    separationAr: 'حزمة SDK تبني أحداث التدقيق بسياق المستخدم والترابط وترسلها غير متزامن؛ وخدمة المنصة تستقبلها وتحفظها بشكل غير قابل للتغيير وتخدم استعلامات الامتثال.',
    keyQuestions: ['Q09', 'Q15', 'Q22', 'Q23', 'Q36', 'Q38']
  },
  Logging: {
    types: ['Shared Library / SDK'],
    rationale: 'Structured formatting, PII scrubbing, and correlation-ID propagation must execute in-process at sub-millisecond cost and never introduce a synchronous network dependency.',
    rationaleAr: 'التنسيق الهيكلي وإخفاء البيانات الحساسة وتمرير معرف الترابط يجب أن تعمل داخل التطبيق بزمن أقل من ميلي ثانية ودون أي اعتمادية شبكية متزامنة.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q09', 'Q13', 'Q18', 'Q28', 'Q41']
  },
  Observability: {
    types: ['Infrastructure Service', 'Shared Library / SDK'],
    rationale: 'Distributed tracing, metrics, and context propagation must be instrumented inside every process via OpenTelemetry SDKs, feeding an independently operated Infrastructure telemetry backend (collectors, trace/metrics stores).',
    rationaleAr: 'التتبع الموزع والمقاييس وتمرير السياق تتطلب تضمين حزم OpenTelemetry SDK داخل كل عملية، لتغذية بنية تحتية مستقلة لتجميع وتخزين وعرض القياسات.',
    separation: 'Shared Library / SDK instruments spans, metrics, and W3C trace context in-process; Infrastructure Service collects, aggregates, stores, and alerts on telemetry independently.',
    separationAr: 'حزمة SDK تقيس المسارات والمقاييس وسياق التتبع داخل العملية؛ وخدمة البنية التحتية تجمع وتخزن وتعرض وتُطلق التنبيهات بشكل مستقل.',
    keyQuestions: ['Q13', 'Q16', 'Q24', 'Q28', 'Q45']
  },
  'Health Checks & Service Discovery': {
    types: ['Infrastructure Service', 'Shared Library / SDK'],
    rationale: 'Every service needs standardized in-process liveness/readiness probe endpoints (SDK), while Kubernetes/Service Mesh/DNS Infrastructure performs automated probing, traffic draining, and service discovery.',
    rationaleAr: 'تحتاج كل خدمة إلى نقاط فحص جاهزية وحياة قياسية داخل العملية (SDK)، بينما تتولى بنية Kubernetes أو Service Mesh الفحص الآلي وتوجيه الحركة واكتشاف الخدمات.',
    separation: 'Shared Library / SDK exposes uniform /health/live and /health/ready contracts; Infrastructure Service executes health polling, load-balancer registration, and failover.',
    separationAr: 'حزمة SDK توفر واجهات /health/live و/health/ready الموحدة؛ وخدمة البنية التحتية تنفذ الفحص الدوري والتسجيل وتوجيه التجاوز عند الأعطال.',
    keyQuestions: ['Q13', 'Q16', 'Q24', 'Q42', 'Q45']
  },
  Messaging: {
    types: ['Infrastructure Service', 'Shared Library / SDK'],
    rationale: 'Durable pub/sub and queue routing require a clustered message broker (Infrastructure), paired with thin client SDK wrappers enforcing standard message envelopes, correlation IDs, and DLQ/retry conventions.',
    rationaleAr: 'توجيه الطوابير والنشر/الاشتراك الدائم يتطلب وسيط رسائل عنقودي (بنية تحتية)، مقترناً بحزم SDK توحد مغلفات الرسائل ومعرف الترابط وآليات إعادة المحاولة وDLQ.',
    separation: 'Infrastructure Service operates the clustered broker (topics, queues, persistence); Shared Library / SDK standardizes serialization, headers, idempotency metadata, and retry/DLQ handlers.',
    separationAr: 'خدمة البنية التحتية تشغّل الوسيط العنقودي والطوابير؛ وحزمة SDK توحد التسلسل والترويسات وبيانات عدم التكرار ومعالجة الفشل.',
    keyQuestions: ['Q13', 'Q16', 'Q23', 'Q24', 'Q42']
  },
  Notifications: {
    types: ['Platform Service'],
    rationale: 'Consolidates SMS/Email/Push provider integrations, template management, user preferences, rate throttling, and delivery tracking behind an independently deployable enterprise capability.',
    rationaleAr: 'توحد تكاملات مزودي الرسائل النصية والبريد والإشعارات، وإدارة القوالب، وتفضيلات المستخدمين، وتتبع التسليم في خدمة منصة مستقلة النشر.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q07', 'Q09', 'Q13', 'Q14', 'Q15', 'Q17']
  },
  'API Management & Gateway': {
    types: ['Infrastructure Service'],
    rationale: 'Ingress routing, TLS termination, protocol enforcement, API versioning, and edge traffic policies operate at the network boundary as an independently managed Infrastructure component.',
    rationaleAr: 'توجيه الدخول، وإنهاء TLS، وإنفاذ السياسات عند الحافة، وإدارة إصدارات API تعمل على حدود الشبكة كمكون بنية تحتية يُدار وينشر بشكل مستقل.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q06', 'Q13', 'Q14', 'Q16', 'Q17', 'Q29']
  },
  'Integration & External Mediation': {
    types: ['Platform Service'],
    rationale: 'Isolates external G2G/B2B partner adapters, legacy protocol translations, canonical schema mapping, and partner SLA/circuit policies from core business applications.',
    rationaleAr: 'تعزل موائمات الشركاء والجهات الحكومية الخارجية، وتحويل البروتوكولات الإرثية، ومواءمة المخططات عن تطبيقات الأعمال الأساسية.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q06', 'Q07', 'Q13', 'Q14', 'Q17', 'Q25']
  },
  'Workflow & Process Orchestration': {
    types: ['Platform Service', 'Application / Module-Level'],
    rationale: 'Long-running cross-application government approvals, human tasks, and SLA escalations justify a central Platform Service engine, while simple intra-application entity state transitions belong inside the owning application.',
    rationaleAr: 'مسارات الموافقات الحكومية الممتدة عبر عدة أنظمة والمهام البشرية ومؤقتات SLA تبرر خدمة منصة مركزية، بينما حالات الكيانات البسيطة داخل تطبيق واحد تبقى ضمن التطبيق المالك.',
    separation: 'Platform Service orchestrates cross-application processes, human task lists, and SLA timers; Application / Module-Level owns local domain state machines and business transactions.',
    separationAr: 'خدمة المنصة تنسق العمليات العابرة للتطبيقات وقوائم المهام ومؤقتات SLA؛ ومستوى التطبيق يملك آلات الحالة المحلية والمعاملات النطاقية.',
    keyQuestions: ['Q05', 'Q06', 'Q09', 'Q10', 'Q13', 'Q17']
  },
  Caching: {
    types: ['Infrastructure Service', 'Shared Library / SDK'],
    rationale: 'Shared distributed caching requires a managed Redis/cache cluster (Infrastructure), paired with an in-process SDK providing L1+L2 caching, consistent key namespacing, serialization, and stampede protection.',
    rationaleAr: 'التخزين المؤقت الموزع يتطلب عنقود Redis مداراً (بنية تحتية)، مقترناً بحزمة SDK داخل التطبيق توفر مستويات L1+L2 وتوحيد المفاتيح والتسلسل والحماية من التدافع.',
    separation: 'Infrastructure Service operates the distributed cache cluster and memory/eviction policies; Shared Library / SDK implements cache-aside patterns, local L1 caching, and fallback on cache outage.',
    separationAr: 'خدمة البنية التحتية تشغّل عنقود التخزين المؤقت الموزع؛ وحزمة SDK تنفذ أنماط القراءة/الكتابة والتخزين المحلي L1 والمسار البديل عند التعطل.',
    keyQuestions: ['Q13', 'Q16', 'Q24', 'Q28', 'Q30']
  },
  'Document Management': {
    types: ['Platform Service', 'Infrastructure Service'],
    rationale: 'Document metadata, ACLs, versioning, retention rules, and virus-scan workflows contain enterprise/business policy (Platform Service), whereas raw binary files belong in scalable Object Storage (Infrastructure).',
    rationaleAr: 'البيانات الوصفية للوثائق وصلاحيات الوصول والإصدارات وسياسات الاحتفاظ وفحص الفيروسات تمثل قدرة خدمة منصة، بينما الملفات الثنائية الضخمة تُحفظ في مخزن كائنات (بنية تحتية).',
    separation: 'Platform Service manages document metadata, permissions, lifecycle, and pre-signed access workflows; Infrastructure Service (Object Storage) persists encrypted binary blobs.',
    separationAr: 'خدمة المنصة تدير البيانات الوصفية والصلاحيات ودورة الحياة والروابط الموقعة؛ وخدمة البنية التحتية (Object Storage) تخزن الكائنات الثنائية المشفرة.',
    keyQuestions: ['Q09', 'Q10', 'Q13', 'Q14', 'Q17', 'Q33']
  },
  'Data Privacy, PII Masking & Retention': {
    types: ['Shared Library / SDK', 'Application / Module-Level'],
    rationale: 'Consistent PII redaction/masking utilities belong in a Shared Library / SDK, while actual archival, anonymization, and retention purging must execute inside each owning application against its authoritative data store.',
    rationaleAr: 'أدوات إخفاء وتنقيح البيانات الشخصية القياسية توضع في حزمة SDK مشتركة، بينما تنفيذ الأرشفة وإخفاء الهوية وحذف البيانات المنتهية يتم داخل كل تطبيق مالك لقاعدة بياناته.',
    separation: 'Shared Library / SDK provides standard PII masking, tagging, and field-encryption helpers; Application / Module-Level executes scheduled retention and erasure jobs over domain tables.',
    separationAr: 'حزمة SDK توفر أدوات الإخفاء والتشفير الحقلي القياسية؛ ومستوى التطبيق ينفذ عمليات الاحتفاظ والحذف المجدولة على جداول النطاق.',
    keyQuestions: ['Q09', 'Q10', 'Q11', 'Q33', 'Q38']
  },
  'Configuration Management': {
    types: ['Platform Service', 'Shared Library / SDK'],
    rationale: 'Versioned, audited, environment-scoped configuration governance benefits from a central Platform Service/store, paired with an SDK that caches and hot-reloads settings locally so apps remain resilient if the config server is unreachable.',
    rationaleAr: 'حوكمة الإعدادات المرقّمة والمدققة حسب البيئات تتطلب خدمة منصة مركزية، مقترنة بحزمة SDK تخزن الإعدادات محلياً وتحدثها حياً لضمان استمرارية التطبيقات عند انقطاع الخادم.',
    separation: 'Platform Service stores versioned configs, enforces RBAC/audit on changes, and pushes updates; Shared Library / SDK binds, caches, and serves configuration in-memory.',
    separationAr: 'خدمة المنصة تحفظ الإعدادات المرقّمة وتدقق التغييرات؛ وحزمة SDK تقرأ وتخزن الإعدادات في الذاكرة محلياً.',
    keyQuestions: ['Q07', 'Q09', 'Q13', 'Q25', 'Q41']
  },
  Localization: {
    types: ['Shared Library / SDK', 'Application / Module-Level'],
    rationale: 'Arabic/English formatting, RTL/LTR helpers, and resource resolution belong in a Shared Library / SDK, while domain-specific UI labels and error messages are best owned by each Application/Module team.',
    rationaleAr: 'أدوات تنسيق العربية/الإنجليزية ودعم RTL/LTR وتحميل الموارد توضع في حزمة SDK، بينما نصوص الواجهات ورسائل الأعمال تبقى مملوكة لكل فريق تطبيق.',
    separation: 'Shared Library / SDK provides culture resolution, date/number formatting, and resource provider conventions; Application / Module-Level owns domain translation bundles.',
    separationAr: 'حزمة SDK توفر تحديد الثقافة وتنسيق التواريخ والأرقام؛ ومستوى التطبيق يملك حزم الترجمة الخاصة بنطاقه.',
    keyQuestions: ['Q06', 'Q11', 'Q12', 'Q13', 'Q18']
  },
  'Feature Management': {
    types: ['Platform Service', 'Shared Library / SDK'],
    rationale: 'Centralized flag governance, rollout percentages, and audit trails require a Platform Service, while runtime flag evaluation on every request must happen in-process via a cached SDK with sub-millisecond latency.',
    rationaleAr: 'حوكمة أعلام الميزات ونسب الإطلاق وسجل التدقيق تتطلب خدمة منصة، بينما تقييم العلم وقت الطلب يجب أن يتم داخل التطبيق عبر SDK مخبأ بزمن أقل من ميلي ثانية.',
    separation: 'Platform Service manages flag definitions, targeting rules, and rollout approvals; Shared Library / SDK evaluates flags locally using streamed/cached rule snapshots.',
    separationAr: 'خدمة المنصة تدير تعريف الأعلام وقواعد الاستهداف والاعتماد؛ وحزمة SDK تقيّم الأعلام محلياً من لقطات قواعد مخبأة.',
    keyQuestions: ['Q07', 'Q13', 'Q26', 'Q28', 'Q30']
  },
  'Multi-Tenancy & Context Propagation': {
    types: ['Shared Library / SDK'],
    rationale: 'Propagating correlation IDs, tenant/entity IDs, user delegation claims, and locale across HTTP, gRPC, and async messages is purely stateless in-process middleware with zero independent runtime.',
    rationaleAr: 'تمرير معرف الترابط ومعرف المستأجر وسياق التفويض واللغة عبر HTTP وgRPC والرسائل غير المتزامنة هو وسيط برمجي عديم الحالة داخل التطبيق دون أي خدمة مستقلة.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q09', 'Q13', 'Q16', 'Q18', 'Q28']
  },
  'Exception Handling': {
    types: ['Shared Library / SDK'],
    rationale: 'Consistent RFC 7807 ProblemDetails formatting, safe error sanitization, and exception-to-HTTP mapping must run inside each application pipeline without external runtime calls.',
    rationaleAr: 'توحيد صيغة RFC 7807 ProblemDetails وتعقيم الأخطاء وربطها برموز HTTP يجب أن ينفذ داخل خط معالجة كل تطبيق دون أي نداء شبكي خارجي.',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q06', 'Q09', 'Q13', 'Q17', 'Q18']
  },
  'Rate Limiting & Throttling': {
    types: ['Infrastructure Service', 'Shared Library / SDK'],
    rationale: 'Edge/partner quotas belong at the API Gateway Infrastructure backed by Redis, while fine-grained internal service or tenant-fairness throttling uses an in-process SDK backed by shared Redis counters.',
    rationaleAr: 'الحصص على الحافة وبوابات الشركاء تخص البنية التحتية (API Gateway + Redis)، بينما التقييد الدقيق داخل الخدمات أو حسب المستأجر يستخدم حزمة SDK مدعومة بعدّادات Redis.',
    separation: 'Infrastructure Service enforces global edge/IP/API-key quotas; Shared Library / SDK enforces internal service-level or tenant-level throttling policies using distributed cache.',
    separationAr: 'خدمة البنية التحتية تفرض حصص الحافة والمفاتيح؛ وحزمة SDK تطبق سياسات التقييد الداخلية على مستوى الخدمة أو المستأجر.',
    keyQuestions: ['Q13', 'Q24', 'Q26', 'Q27', 'Q32']
  },
  'Resilience & Fault Tolerance': {
    types: ['Shared Library / SDK'],
    rationale: 'Timeouts, jittered retries, circuit breakers, and bulkheads must wrap outbound calls directly at the caller boundary inside host applications (optionally complemented by service-mesh L4/L7 policies).',
    rationaleAr: 'المهلات الزمنية وإعادة المحاولة وقواطع الدائرة وعزل الموارد يجب أن تحيط بالنداءات الصادرة مباشرة عند المستدعي داخل التطبيق (مع إمكانية تكاملها مع سياسات Service Mesh).',
    separation: '',
    separationAr: '',
    keyQuestions: ['Q13', 'Q18', 'Q25', 'Q28', 'Q44']
  },
  'Validation & Input Sanitization': {
    types: ['Shared Library / SDK', 'Application / Module-Level'],
    rationale: 'Structural/format validators (national ID, IBAN, XSS/schema sanitization, standard validation error contracts) are reusable via SDK, whereas domain/business-rule validation depends on local entity state and belongs in each Application/Module.',
    rationaleAr: 'أدوات التحقق الهيكلي والشكلي (الهوية، الآيبان، تعقيم المدخلات، عقود الأخطاء الموحدة) يعاد استخدامها عبر SDK، بينما قواعد التحقق النطاقية المرتبطة بكيانات الأعمال تبقى داخل التطبيق.',
    separation: 'Shared Library / SDK provides reusable format validators, sanitizers, and unified error response schemas; Application / Module-Level enforces domain invariants and cross-entity business rules.',
    separationAr: 'حزمة SDK توفر المدققات الشكلية والتعقيم وعقود الأخطاء الموحدة؛ ومستوى التطبيق ينفذ قواعد الأعمال والاتساق النطاقي.',
    keyQuestions: ['Q06', 'Q10', 'Q11', 'Q13', 'Q18']
  },
  'Idempotency & Distributed Locking': {
    types: ['Shared Library / SDK', 'Infrastructure Service'],
    rationale: 'Idempotency-key middleware and lock acquisition patterns execute in-process inside APIs/consumers (SDK), backed by an atomic distributed store such as Redis or the service database (Infrastructure).',
    rationaleAr: 'برمجيات مفاتيح عدم التكرار واكتساب الأقفال تعمل داخل واجهات API والمستهلكين (SDK)، معتمدة على مخزن ذري موزع مثل Redis أو قاعدة البيانات (بنية تحتية).',
    separation: 'Shared Library / SDK intercepts idempotency headers, hashes requests, and manages lock leases; Infrastructure Service (Redis/DB) provides atomic compare-and-set persistence.',
    separationAr: 'حزمة SDK تعترض ترويسات عدم التكرار وتدير مهل الأقفال؛ وخدمة البنية التحتية توفر التخزين الذري الموزع.',
    keyQuestions: ['Q09', 'Q13', 'Q16', 'Q24', 'Q44']
  },
  'Background Jobs & Scheduling': {
    types: ['Application / Module-Level', 'Shared Library / SDK'],
    rationale: 'Business batch jobs and reconciliations operate on domain data owned by individual applications (Application-Level), using a standardized job/distributed-lock SDK rather than a central monolith scheduler coupled to every database.',
    rationaleAr: 'المهام الخلفية والمطابقات الدورية تعمل على بيانات النطاق الخاصة بكل تطبيق (مستوى التطبيق)، باستخدام حزمة SDK موحدة للجدولة والأقفال بدلاً من خادم جدولة مركزي مرتبط بجميع القواعد.',
    separation: 'Shared Library / SDK provides standardized job scheduling, retry/DLQ, and distributed leader-election wrappers; Application / Module-Level implements and deploys domain job handlers.',
    separationAr: 'حزمة SDK توفر أغلفة الجدولة وإعادة المحاولة والأقفال الموزعة؛ ومستوى التطبيق ينفذ ويشغّل معالجات المهام النطاقية.',
    keyQuestions: ['Q06', 'Q09', 'Q10', 'Q17', 'Q31']
  }
};

function getEaRecommendation(concernName) {
  return EA_RECOMMENDATIONS[concernName] || null;
}

module.exports = {
  EA_RECOMMENDATIONS,
  getEaRecommendation
};
