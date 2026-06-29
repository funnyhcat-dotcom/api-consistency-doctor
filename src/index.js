const CHECKS = [
  { id: 'naming-conventions', points: 8, message: 'Documents naming conventions.', test: t => /(naming convention|snake_case|camelCase|kebab-case|field names|resource names)/i.test(t) },
  { id: 'resource-id', points: 8, message: 'Documents consistent resource ID format.', test: t => /(id format|resource id|public id|opaque|prefix|UUID|ULID)/i.test(t) },
  { id: 'timestamp-format', points: 8, message: 'Documents consistent timestamp format.', test: t => /(timestamp|created_at|updated_at|ISO[- ]?8601|RFC\s*3339|UTC|timezone)/i.test(t) },
  { id: 'pagination', points: 9, message: 'Documents consistent pagination pattern.', test: t => /(pagination|cursor|next_cursor|has_more|limit|page token|next page)/i.test(t) },
  { id: 'errors', points: 10, message: 'Documents consistent error shape.', test: t => /(error format|error shape|problem\+json|code|message|request_id|trace_id|errors)/i.test(t) },
  { id: 'status-codes', points: 7, message: 'Documents HTTP status code conventions.', test: t => /(status code|200|201|202|204|400|401|403|404|409|422|429|500)/i.test(t) },
  { id: 'filter-sort', points: 8, message: 'Documents filter/sort conventions.', test: t => /(filter|sort|order_by|operators|eq|gte|lt|desc|asc)/i.test(t) },
  { id: 'money-amounts', points: 6, message: 'Documents money/amount conventions when relevant.', test: t => /(amount|currency|minor units|ISO\s*4217|decimal|cents)/i.test(t) },
  { id: 'auth', points: 7, message: 'Documents auth/security conventions.', test: t => /(Authorization|Bearer|OAuth|API key|scope|permission|security)/i.test(t) },
  { id: 'rate-limits', points: 6, message: 'Documents rate limit conventions.', test: t => /(rate limit|429|Retry-After|quota|throttle|requests per)/i.test(t) },
  { id: 'versioning', points: 7, message: 'Documents versioning and compatibility.', test: t => /(versioning|API version|compatibility|breaking change|deprecation|Sunset|migration)/i.test(t) },
  { id: 'examples', points: 8, message: 'Includes consistent examples.', test: t => /(example|curl|```json|```http|request|response)/i.test(t) && /(consistent|same|standard|convention|all endpoints)/i.test(t) },
  { id: 'webhooks-events', points: 4, message: 'Mentions webhook/event consistency.', test: t => /(webhook|event|payload|event schema|signature)/i.test(t) },
  { id: 'openapi-style', points: 4, message: 'Mentions OpenAPI/style guide governance.', test: t => /(OpenAPI|style guide|lint|spectral|schema|governance|review)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditApiConsistencyDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(camelCase|snake_case)/i.test(text) && /\b[A-Za-z]+_[A-Za-z]+\b/.test(text) && /\b[a-z]+[A-Z][a-z]+\b/.test(text)) warnings.push('Docs appear to mix snake_case and camelCase; explain whether this is intentional.');
  if (/(error|errors)/i.test(text) && !/(code|message|request_id|trace_id|problem\+json)/i.test(text)) warnings.push('Error docs should standardize machine-readable code and trace/request IDs.');
  if (/(date|time|created_at|updated_at)/i.test(text) && !/(UTC|ISO|RFC\s*3339|timezone)/i.test(text)) warnings.push('Timestamp docs should standardize timezone and format.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'naming-conventions': 'Define field/resource naming conventions such as snake_case or camelCase.',
    'resource-id': 'Standardize public ID format, prefixes, opacity, and examples.',
    'timestamp-format': 'Standardize timestamp format and timezone.',
    pagination: 'Standardize pagination fields like limit, cursor, next_cursor, and has_more.',
    errors: 'Standardize error shape with code/message/request_id or problem+json.',
    'status-codes': 'Publish HTTP status code conventions.',
    'filter-sort': 'Standardize filtering and sorting syntax.',
    'money-amounts': 'Standardize money/currency/amount representation.',
    auth: 'Document auth, scopes, and permission conventions.',
    'rate-limits': 'Document 429/Retry-After and quota conventions.',
    versioning: 'Document versioning, compatibility, deprecation, and migration policy.',
    examples: 'Add consistent request/response examples across endpoints.',
    'webhooks-events': 'Standardize webhook/event payload conventions.',
    'openapi-style': 'Mention OpenAPI style-guide linting/review governance.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-consistency-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
