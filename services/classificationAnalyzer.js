const CLASSIFICATION_TYPES = [
  'Shared Library / SDK',
  'Platform Service',
  'Infrastructure Service',
  'Application / Module-Level'
];

const CATEGORY_METADATA = {
  'Shared Library / SDK': {
    summary: 'Reusable technical code packaged as npm/NuGet libraries and executed inside host applications.',
    considerations: [
      'Requires versioning, backwards compatibility, and multi-language parity (e.g., Node.js & .NET).',
      'Zero network hop for execution, ideal for sub-millisecond hot-path logic.',
      'Upgrades depend on application teams updating package versions and redeploying.'
    ]
  },
  'Platform Service': {
    summary: 'An independently deployed, centrally governed software capability exposed over network APIs or events.',
    considerations: [
      'Enables independent deployment lifecycle, central policy enforcement, and authoritative state management.',
      'Introduces network latency, availability SLA requirements, and service-to-service auth.',
      'May be paired with a thin client SDK for caching, retries, or correlation.'
    ]
  },
  'Infrastructure Service': {
    summary: 'A foundational technical resource or runtime capability (e.g., broker, cache cluster, object storage, vault).',
    considerations: [
      'Operated by Infrastructure/Cloud Ops with HA clustering, backup/DR, and standard protocol endpoints.',
      'Should contain zero business logic; applications interact via standard drivers or platform wrappers.',
      'Requires capacity planning, network isolation, and shared-infrastructure governance.'
    ]
  },
  'Application / Module-Level': {
    summary: 'A capability owned and implemented locally inside individual applications or bounded-context modules.',
    considerations: [
      'Preserves domain autonomy and avoids coupling unrelated teams to a shared bottleneck.',
      'Appropriate when business rules, local transactions, or domain data vary significantly by application.',
      'Shared patterns can still be documented as architectural guidelines without central runtime ownership.'
    ]
  }
};

/**
 * Evaluates a concern's stored answers to produce supporting/contradicting evidence
 * for all four classification categories. Never inspects the concern name.
 */
function analyzeClassification(answers) {
  const byCode = {};
  for (const a of answers) {
    if (a.code) {
      byCode[a.code] = a;
    }
  }

  const evidence = {};
  for (const type of CLASSIFICATION_TYPES) {
    evidence[type] = {
      type,
      score: 0,
      summary: CATEGORY_METADATA[type].summary,
      considerations: [...CATEGORY_METADATA[type].considerations],
      supportingAnswers: [],
      contradictingAnswers: []
    };
  }

  const addSupport = (type, q, reason) => {
    evidence[type].score += 2;
    evidence[type].supportingAnswers.push({
      code: q.code,
      question: q.question_text,
      answer: q.answer_value,
      reason
    });
  };

  const addContra = (type, q, reason) => {
    evidence[type].score -= 2;
    evidence[type].contradictingAnswers.push({
      code: q.code,
      question: q.question_text,
      answer: q.answer_value,
      reason
    });
  };

  const answered = (code) => {
    const item = byCode[code];
    return item && item.answer_status === 'Answered' && item.answer_value && item.answer_value !== 'Not Decided';
  };

  // Q06: Technical vs Business
  if (answered('Q06')) {
    const q = byCode.Q06;
    if (q.answer_value === 'Purely technical capability') {
      addSupport('Shared Library / SDK', q, 'Purely technical capabilities are strong candidates for reusable SDKs.');
      addSupport('Infrastructure Service', q, 'Purely technical capabilities can be provided as shared runtime infrastructure.');
      addContra('Application / Module-Level', q, 'Purely technical capabilities usually benefit from cross-ecosystem reuse.');
    } else if (q.answer_value === 'Contains business functionality') {
      addSupport('Application / Module-Level', q, 'Contains domain/business logic suited for module-level ownership.');
      addSupport('Platform Service', q, 'Shared business-policy capabilities can be encapsulated as Platform Services.');
      addContra('Infrastructure Service', q, 'Infrastructure services should not encapsulate business functionality.');
      addContra('Shared Library / SDK', q, 'Embedding shared business rules in SDKs causes tight coupling and version drift.');
    } else if (q.answer_value.startsWith('Hybrid')) {
      addSupport('Platform Service', q, 'Hybrid technical + configurable policy capabilities fit centralized Platform Services.');
    }
  }

  // Q07: Centralized ownership
  if (answered('Q07')) {
    const q = byCode.Q07;
    if (q.answer_value === 'Yes') {
      addSupport('Platform Service', q, 'Centralized ownership aligns with a dedicated Platform Service team.');
      addSupport('Infrastructure Service', q, 'Centralized ownership aligns with shared infrastructure operations.');
      addSupport('Shared Library / SDK', q, 'Centrally maintained SDK packages ensure uniform standards.');
      addContra('Application / Module-Level', q, 'Centralized ownership conflicts with independent app-level implementations.');
    } else if (q.answer_value === 'No') {
      addSupport('Application / Module-Level', q, 'Decentralized ownership favors application/module-level implementation.');
      addContra('Platform Service', q, 'Platform services typically require centralized ownership.');
    }
  }

  // Q09: Owns data
  if (answered('Q09')) {
    const q = byCode.Q09;
    if (q.answer_value === 'Yes') {
      addSupport('Platform Service', q, 'Owning authoritative data requires a stateful service boundary.');
      addSupport('Infrastructure Service', q, 'Stateful persistence is often backed by or provided as an Infrastructure Service.');
      addContra('Shared Library / SDK', q, 'Libraries/SDKs should be stateless and not own authoritative data stores.');
    } else if (q.answer_value === 'No') {
      addSupport('Shared Library / SDK', q, 'Stateless execution with no owned data fits an in-process SDK cleanly.');
    }
  }

  // Q11: Can apps implement independently
  if (answered('Q11')) {
    const q = byCode.Q11;
    if (q.answer_value === 'Yes') {
      addSupport('Application / Module-Level', q, 'Applications can implement the capability independently without central coordination.');
    } else if (q.answer_value === 'No') {
      addSupport('Platform Service', q, 'Disallowing independent reimplementation favors a centralized Platform Service.');
      addSupport('Shared Library / SDK', q, 'Standardized SDK prevents divergent per-application implementations.');
    }
  }

  // Q12: Customization
  if (answered('Q12')) {
    const q = byCode.Q12;
    if (q.answer_value === 'Full application autonomy') {
      addSupport('Application / Module-Level', q, 'Full autonomy is best achieved at the application/module level.');
      addContra('Platform Service', q, 'Highly divergent per-app behavior complicates a shared platform service.');
    } else if (q.answer_value === 'No customization (strict standard)') {
      addSupport('Platform Service', q, 'Strict standardization is strongly enforced by a central Platform Service.');
      addSupport('Infrastructure Service', q, 'Standardized technical resource with uniform contracts.');
    } else if (q.answer_value === 'Extensible via code hooks / plugins') {
      addSupport('Shared Library / SDK', q, 'In-process code hooks and plugins are naturally supported by an SDK.');
    }
  }

  // Q13: In-process vs Independent execution
  if (answered('Q13')) {
    const q = byCode.Q13;
    if (q.answer_value === 'Inside applications (in-process)') {
      addSupport('Shared Library / SDK', q, 'Executes directly inside host application processes.');
      addSupport('Application / Module-Level', q, 'Executes inside the application process boundary.');
      addContra('Platform Service', q, 'In-process execution contradicts an independent network service.');
      addContra('Infrastructure Service', q, 'In-process execution contradicts a separate infrastructure runtime.');
    } else if (q.answer_value === 'Independently (separate runtime/process)') {
      addSupport('Platform Service', q, 'Requires its own independent runtime process.');
      addSupport('Infrastructure Service', q, 'Operates as an independent infrastructure runtime.');
      addContra('Shared Library / SDK', q, 'Independent process execution cannot be satisfied by a library alone.');
      addContra('Application / Module-Level', q, 'Independent runtime contradicts module-level execution inside apps.');
    } else if (q.answer_value.startsWith('Both')) {
      addSupport('Platform Service', q, 'Core capability runs independently while client SDK runs in-process.');
      addSupport('Shared Library / SDK', q, 'Requires an in-process client SDK paired with an independent service.');
    }
  }

  // Q14: Expose APIs
  if (answered('Q14')) {
    const q = byCode.Q14;
    if (q.answer_value.startsWith('Yes - Network APIs')) {
      addSupport('Platform Service', q, 'Exposes network APIs (REST/gRPC/GraphQL) for ecosystem consumption.');
      addContra('Shared Library / SDK', q, 'Network APIs cannot be exposed solely by an embedded library.');
    } else if (q.answer_value.startsWith('Yes - In-process SDK')) {
      addSupport('Shared Library / SDK', q, 'Exposes language-level in-process APIs only.');
      addContra('Platform Service', q, 'Does not require network APIs.');
    } else if (q.answer_value === 'Infrastructure protocol endpoint') {
      addSupport('Infrastructure Service', q, 'Consumed via standard infrastructure protocol endpoints.');
    } else if (q.answer_value === 'No external APIs') {
      addSupport('Application / Module-Level', q, 'Internal capability with no shared external API contract.');
    }
  }

  // Q16: Reusable code vs software capability vs technical resource
  if (answered('Q16')) {
    const q = byCode.Q16;
    if (q.answer_value === 'Reusable code / package') {
      addSupport('Shared Library / SDK', q, 'Identified directly as reusable code / developer package.');
    } else if (q.answer_value.startsWith('Software capability')) {
      addSupport('Platform Service', q, 'Identified as an independently consumable software capability.');
    } else if (q.answer_value.startsWith('Technical resource')) {
      addSupport('Infrastructure Service', q, 'Identified as a technical resource / runtime infrastructure component.');
    } else if (q.answer_value.startsWith('Application / module-specific')) {
      addSupport('Application / Module-Level', q, 'Identified as application/module-specific logic.');
    }
  }

  // Q17: Independent deployment lifecycle
  if (answered('Q17')) {
    const q = byCode.Q17;
    if (q.answer_value === 'Yes') {
      addSupport('Platform Service', q, 'Independent deployment lifecycle requires an out-of-process service.');
      addSupport('Infrastructure Service', q, 'Infrastructure components deploy and upgrade independently of apps.');
      addContra('Shared Library / SDK', q, 'Libraries deploy coupled to host application releases.');
      addContra('Application / Module-Level', q, 'Module-level code shares the host application deployment lifecycle.');
    } else if (q.answer_value === 'No') {
      addSupport('Shared Library / SDK', q, 'Can follow host application release cycles.');
      addSupport('Application / Module-Level', q, 'Lives within the host application deployment lifecycle.');
    }
  }

  // Q18: Can it be implemented as a library or SDK
  if (answered('Q18')) {
    const q = byCode.Q18;
    if (q.answer_value === 'Yes') {
      addSupport('Shared Library / SDK', q, 'Confirmed feasible to implement as a library or SDK.');
    } else if (q.answer_value === 'No') {
      addContra('Shared Library / SDK', q, 'Assessed as not feasible to implement purely as a library/SDK.');
    }
  }

  // Q28: Latency
  if (answered('Q28')) {
    const q = byCode.Q28;
    if (q.answer_value.startsWith('Sub-millisecond')) {
      addSupport('Shared Library / SDK', q, 'Sub-millisecond latency strongly favors in-process execution.');
      addSupport('Application / Module-Level', q, 'In-process module avoids serialization and network hops.');
    }
  }

  // Q29: Horizontal scaling
  if (answered('Q29')) {
    const q = byCode.Q29;
    if (q.answer_value === 'Yes') {
      addSupport('Platform Service', q, 'Independent horizontal scaling is straightforward for stateless/partitioned services.');
      addSupport('Infrastructure Service', q, 'Clustered infrastructure scales independently of consumer apps.');
    }
  }

  // Q39: Centralized governance
  if (answered('Q39')) {
    const q = byCode.Q39;
    if (q.answer_value === 'Yes') {
      addSupport('Platform Service', q, 'Centralized governance is easiest to enforce at a central service boundary.');
    }
  }

  const categories = CLASSIFICATION_TYPES.map((t) => evidence[t]);
  const ranked = [...categories].sort((a, b) => b.score - a.score);
  const answeredClassificationCount = ['Q06', 'Q07', 'Q09', 'Q13', 'Q14', 'Q16', 'Q17', 'Q18'].filter(answered).length;

  let suggested = [];
  let isHybridRecommended = false;
  let suggestionNote = '';

  if (answeredClassificationCount < 3) {
    suggestionNote = 'Insufficient classification answers recorded yet (complete Section B & Section C questions for an evidence-based suggestion).';
  } else {
    const top = ranked[0];
    const second = ranked[1];
    if (top.score > 0) {
      suggested.push(top.type);
      // Suggest secondary if Q13 was "Both" or second score is close and positive
      if (
        (answered('Q13') && byCode.Q13.answer_value.startsWith('Both')) ||
        (second.score > 0 && top.score - second.score <= 2 && second.supportingAnswers.length >= 2)
      ) {
        suggested.push(second.type);
        isHybridRecommended = true;
      }
      suggestionNote = isHybridRecommended
        ? `Evidence suggests a hybrid classification (${suggested.join(' + ')}) because answers indicate both in-process and independent runtime responsibilities.`
        : `Evidence most strongly aligns with "${top.type}" based on ${top.supportingAnswers.length} supporting answer(s). Team confirmation is still required.`;
    } else {
      suggestionNote = 'Answers do not yet indicate a clear single implementation type; review trade-offs and confirm in workshop.';
    }
  }

  return {
    categories,
    suggested,
    isHybridRecommended,
    suggestionNote,
    evaluatedQuestionCount: answeredClassificationCount
  };
}

module.exports = {
  CLASSIFICATION_TYPES,
  analyzeClassification
};
