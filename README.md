# api-consistency-doctor

A zero-dependency CLI that audits API documentation for cross-endpoint consistency.

It helps teams catch inconsistent conventions across docs: naming, IDs, timestamps, pagination, errors, status codes, filtering/sorting, money amounts, auth, rate limits, versioning, examples, webhooks/events, and OpenAPI style governance.

## Quickstart

```bash
npx api-consistency-doctor docs/api-guidelines.md
```

## Usage

```text
api-consistency-doctor <file.md|openapi.yaml> [--min-score 80] [--json] [--expect-fail]
```

## Checks

- naming conventions
- resource ID format
- timestamp format
- pagination pattern
- error shape
- HTTP status code conventions
- filtering and sorting
- money/amount conventions
- auth/security conventions
- rate limit conventions
- versioning/compatibility/deprecation
- consistent examples
- webhook/event consistency
- OpenAPI/style-guide governance

## CI usage

```yaml
- name: Audit API consistency docs
  run: npx api-consistency-doctor docs/api-guidelines.md --min-score 85
```

## Examples

```bash
node bin/api-consistency-doctor.js examples/good.md --min-score 90
node bin/api-consistency-doctor.js examples/bad.md --min-score 90 --expect-fail
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## Development

```bash
npm test
npm run check
```

## License

MIT
