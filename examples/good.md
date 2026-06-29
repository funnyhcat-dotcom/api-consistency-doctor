# API consistency guide

All endpoints follow the same API style guide and OpenAPI governance review. The Spectral lint rules enforce these conventions before release.

## Naming conventions

Field names use `snake_case` in JSON. Resource names use plural nouns in paths. All endpoints follow the same naming convention.

## Resource IDs

Public resource IDs are opaque and prefixed, for example `cus_123`, `ord_123`, and `evt_123`. IDs are not parsed by clients.

## Timestamps

Timestamps such as `created_at` and `updated_at` use RFC 3339 / ISO-8601 in UTC with a `Z` suffix.

## Pagination

List endpoints use cursor pagination with `limit`, `next_cursor`, and `has_more`.

## Filtering and sorting

Filtering uses `filter[field][operator]` with operators such as `eq`, `gte`, and `lt`. Sorting uses `sort=-created_at` for descending and `sort=created_at` for ascending.

## Errors and status codes

All endpoints use the same error shape with `code`, `message`, and `request_id`; problem+json is used for public API errors. Standard status codes: `200`, `201`, `202`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, and `500`.

Consistent error example:

```json
{
  "error": {
    "code": "invalid_request",
    "message": "email is required",
    "request_id": "req_123"
  }
}
```

## Money and amounts

Amount fields use integer minor units and ISO 4217 currency codes, for example `amount: 1099`, `currency: "USD"`.

## Auth and rate limits

All endpoints use `Authorization: Bearer <token>`. Scopes and permissions are documented per endpoint. Rate limits return `429` with `Retry-After`.

## Versioning and compatibility

API versioning is header-based. Backward compatibility, deprecation, Sunset, migration windows, and breaking changes are documented in the changelog.

## Webhooks and events

Webhook event payloads follow the same ID, timestamp, and error conventions and include a signature header.
