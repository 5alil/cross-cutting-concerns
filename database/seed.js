const SECTIONS = [
  { key: 'A_PURPOSE_SCOPE', label: 'Purpose & Scope', shortLabel: 'Purpose & Scope' },
  { key: 'B_OWNERSHIP', label: 'Ownership & Responsibilities', shortLabel: 'Ownership' },
  { key: 'C_CLASSIFICATION', label: 'Architectural Classification', shortLabel: 'Classification' },
  { key: 'D_COMMUNICATION', label: 'Communication & Dependencies', shortLabel: 'Communication' },
  { key: 'E_PERFORMANCE', label: 'Performance & Scalability', shortLabel: 'Performance' },
  { key: 'F_SECURITY', label: 'Security & Governance', shortLabel: 'Security' },
  { key: 'G_RELIABILITY', label: 'Reliability & Operations', shortLabel: 'Reliability' },
  { key: 'H_IMPLEMENTATION', label: 'Implementation Strategy', shortLabel: 'Implementation Strategy' }
];

const CATEGORIES = [
  { name: 'Security & Identity', description: 'Authentication, authorization, secrets, and compliance controls', display_order: 1 },
  { name: 'Observability & Diagnostics', description: 'Logging, metrics, tracing, auditing, and error diagnostics', display_order: 2 },
  { name: 'Messaging & Integration', description: 'Asynchronous messaging, events, and user notifications', display_order: 3 },
  { name: 'Data & Storage', description: 'Caching, document storage, and shared data capabilities', display_order: 4 },
  { name: 'Configuration & Governance', description: 'Configuration, feature flags, and localization management', display_order: 5 },
  { name: 'Resilience & Application Core', description: 'Exception handling, validation, and cross-module runtime patterns', display_order: 6 }
];

const QUESTIONS = [
  // Section A: Purpose and Scope
  {
    code: 'Q01',
    section: 'A_PURPOSE_SCOPE',
    question_text: 'What problem does this concern solve?',
    input_type: 'multi_line',
    required: 1,
    display_order: 1,
    help_description: 'Describe the core technical or operational pain point this concern addresses across the ecosystem.'
  },
  {
    code: 'Q02',
    section: 'A_PURPOSE_SCOPE',
    question_text: 'Why is this concern needed in the ecosystem?',
    input_type: 'multi_line',
    required: 1,
    display_order: 2,
    help_description: 'Explain the value, consistency, compliance, or efficiency driver for standardizing this concern.'
  },
  {
    code: 'Q03',
    section: 'A_PURPOSE_SCOPE',
    question_text: 'Which applications need this capability?',
    input_type: 'multi_line',
    required: 1,
    display_order: 3,
    help_description: 'List the government portals, back-office systems, internal services, or external gateways that require it.'
  },
  {
    code: 'Q04',
    section: 'A_PURPOSE_SCOPE',
    question_text: 'Which modules inside applications need it?',
    input_type: 'multi_line',
    required: 0,
    display_order: 4,
    help_description: 'Specify API controllers, domain services, background workers, UI layers, or data access modules.'
  },
  {
    code: 'Q05',
    section: 'A_PURPOSE_SCOPE',
    question_text: 'Is this capability required by all applications or only selected applications?',
    input_type: 'single_select',
    required: 1,
    display_order: 5,
    help_description: 'Helps assess standardization scope and adoption strategy.',
    options: [
      { value: 'All applications', label: 'All applications' },
      { value: 'Selected applications', label: 'Selected applications' },
      { value: 'Core platform services only', label: 'Core platform services only' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q06',
    section: 'A_PURPOSE_SCOPE',
    question_text: 'Is it a technical capability or does it contain business functionality?',
    input_type: 'single_select',
    required: 1,
    display_order: 6,
    help_description: 'Capabilities with domain/business logic often belong in Platform Services or Application/Module level.',
    options: [
      { value: 'Purely technical capability', label: 'Purely technical capability', suggests: 'Shared Library / SDK,Infrastructure Service' },
      { value: 'Contains business functionality', label: 'Contains business functionality', suggests: 'Application / Module-Level,Platform Service' },
      { value: 'Hybrid (technical core with configurable business policies)', label: 'Hybrid (technical core with configurable business policies)', suggests: 'Platform Service' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },

  // Section B: Ownership and Responsibilities
  {
    code: 'Q07',
    section: 'B_OWNERSHIP',
    question_text: 'Should this capability have centralized ownership?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 7,
    help_description: 'Centralized ownership favors Platform Services, Infrastructure Services, or centrally maintained SDKs.'
  },
  {
    code: 'Q08',
    section: 'B_OWNERSHIP',
    question_text: 'Who should own its implementation and maintenance?',
    input_type: 'single_select',
    required: 1,
    display_order: 8,
    help_description: 'Identify the responsible engineering or operations team.',
    options: [
      { value: 'Platform Engineering Team', label: 'Platform Engineering Team', suggests: 'Platform Service,Shared Library / SDK' },
      { value: 'Security & Identity Team', label: 'Security & Identity Team', suggests: 'Platform Service' },
      { value: 'Infrastructure & Cloud Ops Team', label: 'Infrastructure & Cloud Ops Team', suggests: 'Infrastructure Service' },
      { value: 'Individual Application Teams', label: 'Individual Application Teams', suggests: 'Application / Module-Level' },
      { value: 'Shared Governance / Inner-Source', label: 'Shared Governance / Inner-Source', suggests: 'Shared Library / SDK' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q09',
    section: 'B_OWNERSHIP',
    question_text: 'Does it own any data?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 9,
    help_description: 'Capabilities that persist and own authoritative state rarely fit purely as a stateless Shared Library / SDK.'
  },
  {
    code: 'Q10',
    section: 'B_OWNERSHIP',
    question_text: 'Does it manage business data or purely technical data?',
    input_type: 'single_select',
    required: 1,
    display_order: 10,
    help_description: 'Clarify data classification to determine governance, isolation, and service boundaries.',
    options: [
      { value: 'No data managed', label: 'No data managed', suggests: 'Shared Library / SDK' },
      { value: 'Purely technical / operational data', label: 'Purely technical / operational data', suggests: 'Infrastructure Service,Platform Service' },
      { value: 'Business / domain data', label: 'Business / domain data', suggests: 'Platform Service,Application / Module-Level' },
      { value: 'Both technical and business data', label: 'Both technical and business data', suggests: 'Platform Service' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q11',
    section: 'B_OWNERSHIP',
    question_text: 'Can applications implement this capability independently?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 11,
    help_description: 'If Yes, evaluate whether divergence creates security, compliance, or maintenance risk.'
  },
  {
    code: 'Q12',
    section: 'B_OWNERSHIP',
    question_text: 'Should applications be allowed to customize its behavior?',
    input_type: 'single_select',
    required: 1,
    display_order: 12,
    help_description: 'Determine the degree of standardization vs. application autonomy.',
    options: [
      { value: 'No customization (strict standard)', label: 'No customization (strict standard)', suggests: 'Platform Service,Infrastructure Service' },
      { value: 'Configuration-driven customization', label: 'Configuration-driven customization', suggests: 'Platform Service,Shared Library / SDK' },
      { value: 'Extensible via code hooks / plugins', label: 'Extensible via code hooks / plugins', suggests: 'Shared Library / SDK' },
      { value: 'Full application autonomy', label: 'Full application autonomy', suggests: 'Application / Module-Level' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },

  // Section C: Architectural Classification
  {
    code: 'Q13',
    section: 'C_CLASSIFICATION',
    question_text: 'Should this capability execute inside applications or independently?',
    input_type: 'single_select',
    required: 1,
    display_order: 13,
    help_description: 'Key discriminator between in-process libraries/modules and out-of-process services.',
    options: [
      { value: 'Inside applications (in-process)', label: 'Inside applications (in-process)', suggests: 'Shared Library / SDK,Application / Module-Level' },
      { value: 'Independently (separate runtime/process)', label: 'Independently (separate runtime/process)', suggests: 'Platform Service,Infrastructure Service' },
      { value: 'Both (in-process client/SDK + independent service)', label: 'Both (in-process client/SDK + independent service)', suggests: 'Shared Library / SDK,Platform Service' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q14',
    section: 'C_CLASSIFICATION',
    question_text: 'Does it need to expose APIs?',
    input_type: 'single_select',
    required: 1,
    display_order: 14,
    help_description: 'Network APIs imply a Platform Service; code APIs imply an SDK; protocol endpoints imply Infrastructure.',
    options: [
      { value: 'Yes - Network APIs (REST / gRPC / GraphQL)', label: 'Yes - Network APIs (REST / gRPC / GraphQL)', suggests: 'Platform Service' },
      { value: 'Yes - In-process SDK / Language APIs only', label: 'Yes - In-process SDK / Language APIs only', suggests: 'Shared Library / SDK' },
      { value: 'Infrastructure protocol endpoint', label: 'Infrastructure protocol endpoint', suggests: 'Infrastructure Service' },
      { value: 'No external APIs', label: 'No external APIs', suggests: 'Application / Module-Level' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q15',
    section: 'C_CLASSIFICATION',
    question_text: 'Does it need asynchronous communication?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 15,
    help_description: 'Consider event publishing, queues, webhooks, or deferred background processing.'
  },
  {
    code: 'Q16',
    section: 'C_CLASSIFICATION',
    question_text: 'Is it primarily reusable code, a software capability, or a technical resource?',
    input_type: 'single_select',
    required: 1,
    display_order: 16,
    help_description: 'Aligns directly with the four architectural implementation types.',
    options: [
      { value: 'Reusable code / package', label: 'Reusable code / package', suggests: 'Shared Library / SDK' },
      { value: 'Software capability (independently consumable)', label: 'Software capability (independently consumable)', suggests: 'Platform Service' },
      { value: 'Technical resource / runtime infrastructure', label: 'Technical resource / runtime infrastructure', suggests: 'Infrastructure Service' },
      { value: 'Application / module-specific logic', label: 'Application / module-specific logic', suggests: 'Application / Module-Level' },
      { value: 'Multiple components combined', label: 'Multiple components combined' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q17',
    section: 'C_CLASSIFICATION',
    question_text: 'Does it require an independent deployment lifecycle?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 17,
    help_description: 'If upgrades, scaling, or patches must roll out without redeploying all applications, an independent service is preferred.'
  },
  {
    code: 'Q18',
    section: 'C_CLASSIFICATION',
    question_text: 'Can it be implemented as a library or SDK?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 18,
    help_description: 'Consider multi-language stacks (e.g., .NET NuGet + Node.js npm) and whether logic must be centrally enforced.'
  },

  // Section D: Communication and Dependencies
  {
    code: 'Q19',
    section: 'D_COMMUNICATION',
    question_text: 'Which other ecosystem concerns does it depend on?',
    input_type: 'multi_line',
    required: 0,
    display_order: 19,
    help_description: 'Identify upstream concerns (e.g., Identity, Logging, Secrets, Configuration, Object Storage).'
  },
  {
    code: 'Q20',
    section: 'D_COMMUNICATION',
    question_text: 'Which other concerns depend on it?',
    input_type: 'multi_line',
    required: 0,
    display_order: 20,
    help_description: 'Identify downstream consumers or concerns that rely on this capability.'
  },
  {
    code: 'Q21',
    section: 'D_COMMUNICATION',
    question_text: 'Does it require synchronous communication?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 21,
    help_description: 'E.g., real-time token introspection, synchronous validation, or immediate read queries.'
  },
  {
    code: 'Q22',
    section: 'D_COMMUNICATION',
    question_text: 'Can its operations be asynchronous?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 22,
    help_description: 'E.g., dispatching notifications, shipping logs/audit trails, or generating documents.'
  },
  {
    code: 'Q23',
    section: 'D_COMMUNICATION',
    question_text: 'Does it need a message broker?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 23,
    help_description: 'Determine whether pub/sub or durable queues (e.g., RabbitMQ/Kafka) are needed.'
  },
  {
    code: 'Q24',
    section: 'D_COMMUNICATION',
    question_text: 'Does it require access to shared infrastructure?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 24,
    help_description: 'E.g., shared databases, Redis clusters, object storage, SMTP/SMS gateways, or KMS.'
  },
  {
    code: 'Q25',
    section: 'D_COMMUNICATION',
    question_text: 'Can it operate when another platform service is unavailable?',
    input_type: 'single_select',
    required: 1,
    display_order: 25,
    help_description: 'Assess cascading failure risk and offline/degraded resilience.',
    options: [
      { value: 'Yes - fully autonomous', label: 'Yes - fully autonomous' },
      { value: 'Yes - degraded or cached fallback', label: 'Yes - degraded or cached fallback' },
      { value: 'No - hard runtime dependency', label: 'No - hard runtime dependency' },
      { value: 'Not Applicable', label: 'Not Applicable' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },

  // Section E: Performance and Scalability
  {
    code: 'Q26',
    section: 'E_PERFORMANCE',
    question_text: 'Is this capability involved in the critical path of user requests?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 26,
    help_description: 'Critical-path capabilities directly impact user-perceived latency and availability.'
  },
  {
    code: 'Q27',
    section: 'E_PERFORMANCE',
    question_text: 'What is its expected request volume?',
    input_type: 'single_select',
    required: 1,
    display_order: 27,
    help_description: 'Estimate peak ecosystem throughput.',
    options: [
      { value: 'Low (< 10 req/s)', label: 'Low (< 10 req/s)' },
      { value: 'Moderate (10 - 500 req/s)', label: 'Moderate (10 - 500 req/s)' },
      { value: 'High (500 - 5,000 req/s)', label: 'High (500 - 5,000 req/s)' },
      { value: 'Very High (> 5,000 req/s)', label: 'Very High (> 5,000 req/s)' },
      { value: 'Batch / Periodic bursts', label: 'Batch / Periodic bursts' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q28',
    section: 'E_PERFORMANCE',
    question_text: 'What is the expected response-time requirement?',
    input_type: 'single_select',
    required: 1,
    display_order: 28,
    help_description: 'Latency budget for typical operations.',
    options: [
      { value: 'Sub-millisecond (< 1 ms, in-process)', label: 'Sub-millisecond (< 1 ms, in-process)' },
      { value: 'Ultra-low latency (< 10 ms)', label: 'Ultra-low latency (< 10 ms)' },
      { value: 'Standard real-time (< 100 ms)', label: 'Standard real-time (< 100 ms)' },
      { value: 'Relaxed (< 1 s)', label: 'Relaxed (< 1 s)' },
      { value: 'Asynchronous / eventual', label: 'Asynchronous / eventual' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q29',
    section: 'E_PERFORMANCE',
    question_text: 'Does it require horizontal scaling?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 29,
    help_description: 'Whether stateless replicas or partitioned clusters are required for growth.'
  },
  {
    code: 'Q30',
    section: 'E_PERFORMANCE',
    question_text: 'Does it need local caching or distributed caching?',
    input_type: 'single_select',
    required: 1,
    display_order: 30,
    help_description: 'Consider cache invalidation consistency vs. network hop avoidance.',
    options: [
      { value: 'No caching needed', label: 'No caching needed' },
      { value: 'Local in-memory caching', label: 'Local in-memory caching' },
      { value: 'Distributed caching', label: 'Distributed caching' },
      { value: 'Multi-tier (local + distributed)', label: 'Multi-tier (local + distributed)' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q31',
    section: 'E_PERFORMANCE',
    question_text: 'Can its operations be performed in the background?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 31,
    help_description: 'Indicates suitability for queued workers or non-blocking pipelines.'
  },
  {
    code: 'Q32',
    section: 'E_PERFORMANCE',
    question_text: 'What happens under heavy load?',
    input_type: 'multi_line',
    required: 1,
    display_order: 32,
    help_description: 'Describe backpressure, rate limiting, queue buffering, shedding, or auto-scaling behavior.'
  },

  // Section F: Security and Governance
  {
    code: 'Q33',
    section: 'F_SECURITY',
    question_text: 'Does it handle sensitive or classified information?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 33,
    help_description: 'Includes PII, citizen records, credentials, tokens, financial data, or classified documents.'
  },
  {
    code: 'Q34',
    section: 'F_SECURITY',
    question_text: 'Does it require authentication?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 34,
    help_description: 'Whether callers (users or services) must prove identity.'
  },
  {
    code: 'Q35',
    section: 'F_SECURITY',
    question_text: 'Does it require authorization?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 35,
    help_description: 'Whether fine-grained permissions, roles, or policies must be enforced.'
  },
  {
    code: 'Q36',
    section: 'F_SECURITY',
    question_text: 'Does it need auditing?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 36,
    help_description: 'Whether security/compliance audit trails must be recorded for actions or data access.'
  },
  {
    code: 'Q37',
    section: 'F_SECURITY',
    question_text: 'Does it need encryption?',
    input_type: 'single_select',
    required: 1,
    display_order: 37,
    help_description: 'Specify encryption requirements for data in transit and at rest.',
    options: [
      { value: 'In transit only (TLS / mTLS)', label: 'In transit only (TLS / mTLS)' },
      { value: 'At rest only', label: 'At rest only' },
      { value: 'Both in transit and at rest', label: 'Both in transit and at rest' },
      { value: 'End-to-end / envelope / field-level encryption', label: 'End-to-end / envelope / field-level encryption' },
      { value: 'No encryption required', label: 'No encryption required' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q38',
    section: 'F_SECURITY',
    question_text: 'Are there data retention requirements?',
    input_type: 'single_line',
    required: 1,
    display_order: 38,
    help_description: 'E.g., 90 days hot / 7 years archive, statutory government retention, or N/A if stateless.'
  },
  {
    code: 'Q39',
    section: 'F_SECURITY',
    question_text: 'Does it require centralized governance?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 39,
    help_description: 'E.g., enterprise architecture review, security policy compliance, or schema versioning.'
  },

  // Section G: Reliability and Operations
  {
    code: 'Q40',
    section: 'G_RELIABILITY',
    question_text: 'What happens if this capability becomes unavailable?',
    input_type: 'multi_line',
    required: 1,
    display_order: 40,
    help_description: 'Describe business, operational, and security impact during an outage.'
  },
  {
    code: 'Q41',
    section: 'G_RELIABILITY',
    question_text: 'Can applications continue working without it?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 41,
    help_description: 'Indicates whether fail-open or fail-closed behavior is required.'
  },
  {
    code: 'Q42',
    section: 'G_RELIABILITY',
    question_text: 'Does it require high availability?',
    input_type: 'single_select',
    required: 1,
    display_order: 42,
    help_description: 'Target availability SLA tier.',
    options: [
      { value: 'Mission-critical (99.99%+)', label: 'Mission-critical (99.99%+)' },
      { value: 'High availability (99.9%)', label: 'High availability (99.9%)' },
      { value: 'Standard availability (99.5%)', label: 'Standard availability (99.5%)' },
      { value: 'Best effort / non-critical', label: 'Best effort / non-critical' },
      { value: 'Not Decided', label: 'Not Decided' }
    ]
  },
  {
    code: 'Q43',
    section: 'G_RELIABILITY',
    question_text: 'Does it require disaster recovery?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 43,
    help_description: 'Consider multi-site / cross-region failover, RPO, and RTO.'
  },
  {
    code: 'Q44',
    section: 'G_RELIABILITY',
    question_text: 'How should failures be handled?',
    input_type: 'multi_select',
    required: 1,
    display_order: 44,
    help_description: 'Select all applicable resilience and failure-handling patterns.',
    options: [
      { value: 'Retry with exponential backoff', label: 'Retry with exponential backoff' },
      { value: 'Circuit breaker', label: 'Circuit breaker' },
      { value: 'Dead-letter queue (DLQ)', label: 'Dead-letter queue (DLQ)' },
      { value: 'Graceful degradation / fallback', label: 'Graceful degradation / fallback' },
      { value: 'Fail-closed / reject request', label: 'Fail-closed / reject request' },
      { value: 'Local buffering / disk spool', label: 'Local buffering / disk spool' },
      { value: 'Immediate incident alerting', label: 'Immediate incident alerting' }
    ]
  },
  {
    code: 'Q45',
    section: 'G_RELIABILITY',
    question_text: 'Does it need monitoring and alerting?',
    input_type: 'yes_no_not_decided',
    required: 1,
    display_order: 45,
    help_description: 'Include health checks, saturation metrics, error-rate alerts, and SLA dashboards.'
  },
  {
    code: 'Q46',
    section: 'G_RELIABILITY',
    question_text: 'What are its backup and recovery requirements?',
    input_type: 'multi_line',
    required: 1,
    display_order: 46,
    help_description: 'Specify backup frequency, point-in-time recovery, or note if stateless.'
  },

  // Section H: Implementation Strategy
  {
    code: 'Q47',
    section: 'H_IMPLEMENTATION',
    question_text: 'What is the recommended implementation approach?',
    input_type: 'multi_line',
    required: 1,
    display_order: 47,
    help_description: 'Summarize the proposed build/buy/adopt approach for workshop discussion.'
  },
  {
    code: 'Q48',
    section: 'H_IMPLEMENTATION',
    question_text: 'Which technology options should be evaluated?',
    input_type: 'multi_line',
    required: 0,
    display_order: 48,
    help_description: 'List candidate platforms, protocols, or open-source/commercial tools to evaluate (mark as candidates, not approved).'
  },
  {
    code: 'Q49',
    section: 'H_IMPLEMENTATION',
    question_text: 'What are the major architectural risks?',
    input_type: 'multi_line',
    required: 1,
    display_order: 49,
    help_description: 'Capture single points of failure, latency overhead, vendor lock-in, or adoption friction.'
  },
  {
    code: 'Q50',
    section: 'H_IMPLEMENTATION',
    question_text: 'What decisions remain unresolved?',
    input_type: 'multi_line',
    required: 0,
    display_order: 50,
    help_description: 'List open architectural questions requiring follow-up spikes or stakeholder sign-off.'
  },
  {
    code: 'Q51',
    section: 'H_IMPLEMENTATION',
    question_text: 'What are the acceptance criteria for this capability?',
    input_type: 'multi_line',
    required: 1,
    display_order: 51,
    help_description: 'Define measurable functional, security, and operational readiness criteria.'
  }
];

const SAMPLE_CONCERNS = [
  {
    name: 'Identity Management',
    description: 'Centralized authentication, single sign-on (SSO), token issuance, and user/service identity lifecycle across the government ecosystem.',
    category: 'Security & Identity',
    status: 'Classified',
    classification_confirmed: 1,
    classifications: [{ type: 'Platform Service', is_primary: 1 }],
    classification_justification: 'Identity verification, SSO, and token issuance require centralized security ownership, independent deployment lifecycle, authoritative identity store, and network-accessible OIDC/OAuth2 endpoints.',
    execution_model: 'Centralized independent service cluster with edge token validation middleware',
    data_ownership: 'Owns user identity profiles, credentials/federation links, and session/refresh state',
    deployment_model: 'High-availability active-active containerized service behind API Gateway',
    communication_mechanism: 'Synchronous HTTPS/OIDC/OAuth2 endpoints + asynchronous identity lifecycle events',
    availability_requirements: 'Mission-critical (99.99%+) across multiple availability zones',
    performance_requirements: 'Token validation < 10 ms (via JWKS caching); token issuance < 150 ms',
    workshop_notes: 'Confirmed during Security Architecture Workshop #1. Applications must never store user passwords directly.',
    sampleAnswers: {
      Q01: 'Eliminates fragmented login mechanisms and inconsistent credential handling across government applications.',
      Q02: 'Provides unified SSO, MFA enforcement, and standardized OAuth2/OIDC tokens across citizen and employee portals.',
      Q03: 'All citizen portals, internal employee applications, mobile apps, and B2B APIs.',
      Q04: 'API Gateways, authentication filters, and session handlers.',
      Q05: 'All applications',
      Q06: 'Hybrid (technical core with configurable business policies)',
      Q07: 'Yes',
      Q08: 'Security & Identity Team',
      Q09: 'Yes',
      Q10: 'Both technical and business data',
      Q11: 'No',
      Q12: 'Configuration-driven customization',
      Q13: 'Both (in-process client/SDK + independent service)',
      Q14: 'Yes - Network APIs (REST / gRPC / GraphQL)',
      Q15: 'Yes',
      Q16: 'Software capability (independently consumable)',
      Q17: 'Yes',
      Q18: 'No',
      Q21: 'Yes',
      Q22: 'Yes',
      Q23: 'Yes',
      Q24: 'Yes',
      Q25: 'Yes - degraded or cached fallback',
      Q26: 'Yes',
      Q27: 'High (500 - 5,000 req/s)',
      Q28: 'Standard real-time (< 100 ms)',
      Q29: 'Yes',
      Q30: 'Multi-tier (local + distributed)',
      Q31: 'No',
      Q32: 'JWKS public keys are cached locally in API gateways and services; horizontal auto-scaling handles login bursts.',
      Q33: 'Yes',
      Q34: 'Yes',
      Q35: 'Yes',
      Q36: 'Yes',
      Q37: 'Both in transit and at rest',
      Q38: 'Authentication logs retained 7 years per national cybersecurity policy',
      Q39: 'Yes',
      Q40: 'New user logins and token refreshes fail; existing short-lived JWTs continue working until expiry.',
      Q41: 'No',
      Q42: 'Mission-critical (99.99%+)',
      Q43: 'Yes',
      Q44: JSON.stringify(['Retry with exponential backoff', 'Graceful degradation / fallback', 'Immediate incident alerting']),
      Q45: 'Yes',
      Q46: 'Automated encrypted hourly snapshots with RPO <= 5 minutes and RTO <= 15 minutes.',
      Q47: 'Deploy a centralized OIDC/OAuth2 Identity Platform Service paired with thin JWT validation middleware.',
      Q48: 'Keycloak, Duende IdentityServer, Entra ID federation',
      Q49: 'Single point of failure for logins; misconfigured token lifetimes could impact usability or security.',
      Q50: 'Final MFA provider integration for external citizens.',
      Q51: 'Supports OIDC/OAuth2, passes penetration testing, achieves 99.99% uptime in load tests.'
    },
    decisions: [
      {
        title: 'Adopt OIDC / OAuth 2.1 with Short-Lived JWT Access Tokens',
        context: 'Applications need stateless token verification without calling the Identity Service on every API hop.',
        selected_option: 'Centralized OIDC Platform Service issuing 15-minute JWTs verified locally via cached JWKS',
        reasoning: 'Eliminates per-request network bottleneck while preserving centralized authentication and policy enforcement.',
        consequences: 'Requires clock synchronization and refresh-token revocation handling for high-risk sessions.',
        status: 'Accepted',
        decision_date: '2026-11-15',
        participants: 'Chief Architect, Security Lead, Platform Lead',
        options: [
          { option_title: 'Opaque Tokens with Introspection on Every Request', pros: 'Immediate revocation', cons: 'High latency and central bottleneck', is_selected: 0 },
          { option_title: 'Short-lived JWT + Cached JWKS', pros: 'Zero network hop for validation, scales horizontally', cons: 'Short revocation window until expiry', is_selected: 1 }
        ]
      }
    ]
  },
  {
    name: 'Authorization',
    description: 'Role-based and attribute-based access control (RBAC/ABAC) policy evaluation across services and APIs.',
    category: 'Security & Identity',
    status: 'Under Discussion',
    classification_confirmed: 0,
    workshop_notes: 'Discussing split between centralized Policy Administration Platform Service and in-process policy enforcement SDK.',
    sampleAnswers: {
      Q01: 'Prevents inconsistent permission checks duplicated across applications.',
      Q02: 'Enforces least privilege and auditable access rules across government domains.',
      Q05: 'All applications',
      Q06: 'Hybrid (technical core with configurable business policies)',
      Q07: 'Yes',
      Q13: 'Both (in-process client/SDK + independent service)',
      Q14: 'Yes - Network APIs (REST / gRPC / GraphQL)',
      Q17: 'Yes',
      Q26: 'Yes',
      Q33: 'Yes',
      Q36: 'Yes'
    },
    decisions: [
      {
        title: 'Separate Policy Administration from In-Process Policy Enforcement',
        context: 'Checking fine-grained permissions over HTTP on every database query adds unacceptable latency.',
        selected_option: 'Central Policy Service + Local Enforcement SDK (proposed)',
        reasoning: 'Combines centralized governance with sub-millisecond local evaluation.',
        consequences: 'Need cache invalidation strategy when roles change.',
        status: 'Proposed',
        decision_date: '2026-11-28',
        participants: 'Security Architect, Domain Architects',
        options: [
          { option_title: 'Pure Remote PDP Calls', pros: 'Always fresh policies', cons: 'Network latency on every check', is_selected: 0 },
          { option_title: 'Central Policy Service + Local Enforcement SDK', pros: 'Low latency + central governance', cons: 'Policy sync complexity', is_selected: 1 }
        ]
      }
    ]
  },
  {
    name: 'Auditing',
    description: 'Tamper-evident recording and querying of security, compliance, and business-critical user/system actions.',
    category: 'Observability & Diagnostics',
    status: 'Awaiting Decisions',
    classification_confirmed: 0,
    workshop_notes: 'Requires confirmation on whether audit ingestion uses an async Platform Service backed by immutable storage.',
    sampleAnswers: {
      Q01: 'Provides non-repudiable compliance evidence of who accessed or modified sensitive records.',
      Q02: 'Mandated by government regulatory and audit authorities.',
      Q05: 'All applications',
      Q07: 'Yes',
      Q09: 'Yes',
      Q10: 'Both technical and business data',
      Q15: 'Yes',
      Q22: 'Yes',
      Q23: 'Yes',
      Q33: 'Yes',
      Q37: 'Both in transit and at rest',
      Q38: '10 years immutable retention'
    }
  },
  {
    name: 'Logging',
    description: 'Structured application logging, correlation ID propagation, and log shipping standards across Node.js and .NET services.',
    category: 'Observability & Diagnostics',
    status: 'Classified',
    classification_confirmed: 1,
    classifications: [{ type: 'Shared Library / SDK', is_primary: 1 }],
    classification_justification: 'Logging formatting, PII redaction, and correlation-ID propagation must execute in-process inside every service via standardized npm/NuGet packages, shipping stdout/OTLP to observability infrastructure.',
    execution_model: 'Distributed in-process execution inside every host application',
    data_ownership: 'Stateless emitter; does not own persistent storage',
    deployment_model: 'Versioned NuGet (.NET) and npm (Node.js) packages',
    communication_mechanism: 'In-process structured stdout / OpenTelemetry asynchronous export',
    availability_requirements: 'Best effort / non-blocking (must never crash host app)',
    performance_requirements: 'Sub-millisecond (< 1 ms) non-blocking log enqueue',
    sampleAnswers: {
      Q01: 'Standardizes log schemas, trace correlation, and sensitive data masking across services.',
      Q02: 'Enables cross-service troubleshooting and prevents PII leakage in log files.',
      Q03: 'All backend services, background workers, and API gateways.',
      Q04: 'HTTP middleware, message consumers, exception filters, and domain handlers.',
      Q05: 'All applications',
      Q06: 'Purely technical capability',
      Q07: 'Yes',
      Q08: 'Platform Engineering Team',
      Q09: 'No',
      Q10: 'No data managed',
      Q11: 'No',
      Q12: 'Configuration-driven customization',
      Q13: 'Inside applications (in-process)',
      Q14: 'Yes - In-process SDK / Language APIs only',
      Q15: 'Yes',
      Q16: 'Reusable code / package',
      Q17: 'No',
      Q18: 'Yes',
      Q21: 'No',
      Q22: 'Yes',
      Q23: 'No',
      Q24: 'Yes',
      Q25: 'Yes - fully autonomous',
      Q26: 'Yes',
      Q27: 'Very High (> 5,000 req/s)',
      Q28: 'Sub-millisecond (< 1 ms, in-process)',
      Q29: 'No',
      Q30: 'No caching needed',
      Q31: 'Yes',
      Q32: 'Drop debug logs or apply sampling under buffer saturation so host application throughput is preserved.',
      Q33: 'Yes',
      Q34: 'No',
      Q35: 'No',
      Q36: 'No',
      Q37: 'In transit only (TLS / mTLS)',
      Q38: 'N/A in SDK (90 days in central log store)',
      Q39: 'Yes',
      Q40: 'Applications continue operating normally; telemetry visibility temporarily degrades.',
      Q41: 'Yes',
      Q42: 'Standard availability (99.5%)',
      Q43: 'No',
      Q44: JSON.stringify(['Graceful degradation / fallback', 'Local buffering / disk spool']),
      Q45: 'Yes',
      Q46: 'Stateless SDK; central log store handles retention backups.',
      Q47: 'Publish thin wrapper SDKs over OpenTelemetry / Serilog / Pino with standard JSON schema and PII scrubbers.',
      Q48: 'OpenTelemetry SDK, Serilog (.NET), Pino (Node.js)',
      Q49: 'Unbounded synchronous logging could degrade API latency.',
      Q50: 'Standardized log severity guidelines for batch jobs.',
      Q51: 'All services emit correlated JSON logs with zero unmasked secrets or national IDs.'
    }
  },
  {
    name: 'Caching',
    description: 'Distributed and local caching infrastructure and client patterns for reducing database load and improving latency.',
    category: 'Data & Storage',
    status: 'Under Discussion',
    classification_confirmed: 0,
    sampleAnswers: {
      Q01: 'Reduces repeated database queries and speeds up read-heavy endpoints.',
      Q05: 'All applications',
      Q06: 'Purely technical capability',
      Q13: 'Both (in-process client/SDK + independent service)',
      Q16: 'Technical resource / runtime infrastructure'
    }
  },
  {
    name: 'Messaging',
    description: 'Asynchronous event bus and reliable message brokering for decoupled service-to-service integration.',
    category: 'Messaging & Integration',
    status: 'Classified',
    classification_confirmed: 1,
    classifications: [
      { type: 'Infrastructure Service', is_primary: 1 },
      { type: 'Shared Library / SDK', is_primary: 0 }
    ],
    multi_classification_separation: 'Infrastructure Service provides the clustered message broker (queues, topics, persistence, routing). Shared Library / SDK provides standard envelope headers, correlation propagation, idempotency helpers, and retry/DLQ conventions inside producers and consumers.',
    classification_justification: 'Durable message routing requires a dedicated clustered broker (Infrastructure Service), paired with thin client SDK wrappers to enforce ecosystem envelope and tracing standards.',
    execution_model: 'Clustered broker runtime + in-process producer/consumer SDK wrappers',
    data_ownership: 'Transient in-flight messages and dead-letter queues',
    deployment_model: '3-node HA broker cluster + npm/NuGet messaging SDKs',
    communication_mechanism: 'AMQP / Broker TCP protocol with TLS',
    availability_requirements: 'Mission-critical (99.99%+)',
    performance_requirements: 'High throughput (> 5,000 msg/s), < 10 ms publish ack'
  },
  {
    name: 'Configuration Management',
    description: 'Centralized dynamic and environment-specific application configuration distribution.',
    category: 'Configuration & Governance',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Document Management',
    description: 'Secure upload, virus scanning, metadata indexing, versioning, and retrieval of government documents and attachments.',
    category: 'Data & Storage',
    status: 'Under Discussion',
    classification_confirmed: 0,
    workshop_notes: 'Needs clear separation between the Document Platform Service (business metadata, ACLs, virus scan workflow) and Object Storage (Infrastructure Service).',
    sampleAnswers: {
      Q01: 'Centralizes document lifecycle, malware scanning, metadata, and access control instead of storing files in app databases.',
      Q02: 'Government workflows generate millions of PDFs, scans, and official attachments requiring strict retention.',
      Q03: 'Licensing, Tax/Compliance, Case Management, and Citizen Portal.',
      Q05: 'Selected applications',
      Q06: 'Hybrid (technical core with configurable business policies)',
      Q07: 'Yes',
      Q09: 'Yes',
      Q10: 'Both technical and business data',
      Q13: 'Independently (separate runtime/process)',
      Q14: 'Yes - Network APIs (REST / gRPC / GraphQL)',
      Q17: 'Yes',
      Q33: 'Yes',
      Q34: 'Yes',
      Q35: 'Yes',
      Q36: 'Yes',
      Q37: 'Both in transit and at rest'
    }
  },
  {
    name: 'Notifications',
    description: 'Multi-channel notification dispatch (Email, SMS, Push, In-App) with templating and delivery tracking.',
    category: 'Messaging & Integration',
    status: 'Awaiting Decisions',
    classification_confirmed: 0,
    sampleAnswers: {
      Q01: 'Consolidates SMS/Email/Push provider integrations, retry logic, and template management.',
      Q05: 'All applications',
      Q07: 'Yes',
      Q13: 'Independently (separate runtime/process)',
      Q14: 'Yes - Network APIs (REST / gRPC / GraphQL)',
      Q15: 'Yes',
      Q22: 'Yes',
      Q23: 'Yes'
    }
  },
  {
    name: 'Exception Handling',
    description: 'Consistent error classification, RFC 7807 ProblemDetails formatting, and safe error sanitization across APIs.',
    category: 'Resilience & Application Core',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Observability',
    description: 'Distributed tracing, metrics collection, health probes, and unified telemetry dashboards.',
    category: 'Observability & Diagnostics',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Localization',
    description: 'Multi-language (Arabic/English) resource management, formatting, and RTL/LTR translation support.',
    category: 'Configuration & Governance',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Feature Management',
    description: 'Feature flags, gradual rollouts, and runtime capability toggles without redeploying applications.',
    category: 'Configuration & Governance',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Secrets Management',
    description: 'Secure storage, rotation, and runtime injection of database credentials, API keys, and certificates.',
    category: 'Security & Identity',
    status: 'Awaiting Decisions',
    classification_confirmed: 0,
    sampleAnswers: {
      Q01: 'Eliminates plaintext secrets in config files and source repositories.',
      Q05: 'All applications',
      Q07: 'Yes',
      Q09: 'Yes',
      Q33: 'Yes',
      Q36: 'Yes',
      Q37: 'End-to-end / envelope / field-level encryption'
    }
  },
  {
    name: 'API Management & Gateway',
    description: 'Centralized ingress routing, TLS termination, API versioning, schema mediation, and B2B/G2G partner API exposure.',
    category: 'Messaging & Integration',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Integration & External Mediation',
    description: 'Standardized adapters, protocol/format translation, and outbound connectivity to external government entities and legacy systems.',
    category: 'Messaging & Integration',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Workflow & Process Orchestration',
    description: 'Long-running multi-step government approvals, human-in-the-loop tasks, SLA timers, and saga/state-machine coordination.',
    category: 'Messaging & Integration',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Rate Limiting & Throttling',
    description: 'Quota enforcement, burst control, per-tenant/IP throttling, and abuse protection across public portals and partner APIs.',
    category: 'Resilience & Application Core',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Resilience & Fault Tolerance',
    description: 'Standardized timeouts, retries with jitter, circuit breakers, bulkheads, and graceful fallback patterns.',
    category: 'Resilience & Application Core',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Validation & Input Sanitization',
    description: 'Structural/schema validation, payload sanitization, unified validation error contracts, and boundary separation from domain rules.',
    category: 'Resilience & Application Core',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Idempotency & Distributed Locking',
    description: 'Safe retry semantics via idempotency keys, duplicate submission prevention, and distributed concurrency control across replicas.',
    category: 'Resilience & Application Core',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Background Jobs & Scheduling',
    description: 'Scheduled batch processing, recurring reconciliations, deferred execution, and coordinated cron workloads.',
    category: 'Resilience & Application Core',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Cryptography, Digital Signatures & PKI',
    description: 'Certificate lifecycle management, XML/JSON/PDF digital signing, signature verification, timestamping, and HSM integration.',
    category: 'Security & Identity',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Data Privacy, PII Masking & Retention',
    description: 'Field-level encryption, PII redaction/anonymization, data classification tagging, and statutory retention/archival enforcement.',
    category: 'Data & Storage',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Multi-Tenancy & Context Propagation',
    description: 'Propagating correlation IDs, tenant/entity IDs, delegation context, and locale across HTTP, gRPC, and async message headers.',
    category: 'Configuration & Governance',
    status: 'Draft',
    classification_confirmed: 0
  },
  {
    name: 'Health Checks & Service Discovery',
    description: 'Standardized liveness, readiness, and dependency health probes plus service registration and discovery contracts.',
    category: 'Observability & Diagnostics',
    status: 'Draft',
    classification_confirmed: 0
  }
];

const SAMPLE_DEPENDENCIES = [
  {
    source: 'Document Management',
    target: 'Identity Management',
    dependency_type: 'Authentication/Security',
    description: 'Validates caller identity tokens on document upload and download.',
    is_mandatory: 1
  },
  {
    source: 'Document Management',
    target: 'Authorization',
    dependency_type: 'Authentication/Security',
    description: 'Checks tenant and role permissions before issuing pre-signed URLs or streaming documents.',
    is_mandatory: 1
  },
  {
    source: 'Document Management',
    target: null,
    target_name: 'Object Storage',
    dependency_type: 'Infrastructure',
    description: 'Stores encrypted binary document blobs in S3-compatible object storage.',
    is_mandatory: 1
  },
  {
    source: 'Document Management',
    target: 'Auditing',
    dependency_type: 'Observability',
    description: 'Emits immutable audit events for document views, uploads, and deletions.',
    is_mandatory: 1
  },
  {
    source: 'Document Management',
    target: 'Logging',
    dependency_type: 'Observability',
    description: 'Uses structured logging SDK for correlation IDs and operational diagnostics.',
    is_mandatory: 0
  },
  {
    source: 'Notifications',
    target: 'Messaging',
    dependency_type: 'Messaging/Async',
    description: 'Consumes notification commands asynchronously from the ecosystem message broker.',
    is_mandatory: 1
  },
  {
    source: 'Notifications',
    target: 'Secrets Management',
    dependency_type: 'Authentication/Security',
    description: 'Retrieves SMS gateway and SMTP provider credentials securely at runtime.',
    is_mandatory: 1
  },
  {
    source: 'Authorization',
    target: 'Identity Management',
    dependency_type: 'Authentication/Security',
    description: 'Consumes authenticated subject claims from Identity tokens.',
    is_mandatory: 1
  },
  {
    source: 'Authorization',
    target: 'Caching',
    dependency_type: 'Infrastructure',
    description: 'Caches compiled permission policies for low-latency evaluation.',
    is_mandatory: 0
  },
  {
    source: 'Auditing',
    target: 'Messaging',
    dependency_type: 'Messaging/Async',
    description: 'Ingests audit trail events asynchronously to avoid blocking critical user transactions.',
    is_mandatory: 1
  }
];

module.exports = {
  SECTIONS,
  CATEGORIES,
  QUESTIONS,
  SAMPLE_CONCERNS,
  SAMPLE_DEPENDENCIES
};
