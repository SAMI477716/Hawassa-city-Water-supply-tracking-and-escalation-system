# Demo retention policy

Default proposal: purge closed/rejected demo cases 90 days after resolution/closure. The value is configurable; it is not approved enterprise policy.

## Purge inventory and order

1. Select eligible case IDs using an injected UTC clock and stable boundary (`cutoff <= now`).
2. Mark a job run and claim a bounded batch so retries are safe.
3. Delete private evidence objects; a missing object is treated as already deleted.
4. Delete notifications, escalation records, information threads, assignment/history rows, staged exports, and the case.
5. Commit database removal and write a run summary containing counts and failure categories, not citizen data.

Temporary uploads and abandoned drafts use a separate short cleanup rule. Account/profile, audit, provider, backup, and already-downloaded export retention await ICT policy. Restored backups must rerun expiry before returning service. Tests should use a controlled clock and cover just-before, exact-boundary, just-after, partial file deletion, and retry.

The current review code models retention and configuration contracts but does not schedule destructive purge execution until ICT confirms the unresolved policy scope.
