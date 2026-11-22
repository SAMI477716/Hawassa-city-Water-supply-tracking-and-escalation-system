# Workflow matrix

Default success path: `submitted → under_review → assigned → in_progress → resolved → closed`.

| Current | Allowed actions / next state | Citizen-visible explanation |
| --- | --- | --- |
| Submitted | accept → Under review; reject → Rejected | Required for rejection |
| Under review | request information → Awaiting information; assign → Assigned; start/record milestone → In progress; resolve → Resolved; reject → Rejected | Required for rejection |
| Awaiting information | valid response → prior state (Under review or Assigned) | Response is visible in the linked thread |
| Assigned | request information → Awaiting information; start work → In progress | Published update recommended |
| In progress | request information → Awaiting information; resolve → Resolved | Resolution note required by review process |
| Resolved | close → Closed | Required for closure |
| Closed / Rejected | none | Reopening is disabled |

Every mutable action supplies the current case version. Conflicts return `version_conflict`; the client must refresh before retrying. One open information request and one open escalation per case are allowed in the demo.
