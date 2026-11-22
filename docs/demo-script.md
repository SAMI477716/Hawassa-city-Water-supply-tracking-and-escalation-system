# Dato Odahe review script

All names, phone numbers, addresses, customer numbers, files, and transactions in this script are synthetic.

1. Open the citizen site, switch English → አማርኛ → Sidama, and return to English.
2. Sign in as `hana.demo@example.test`; confirm Primary home and Family shop both appear.
3. Submit a New water connection for Family shop. Copy the new `HWS-…` reference and show that it appears once after a retry.
4. Submit a stand-alone Payment discrepancy complaint for Primary home.
5. Open `HWS-2026-0248` and review its citizen-visible progress timeline.
6. Open overdue `CMP-DO-0032` and attempt a follow-up. Note that the seeded case already has an open escalation and duplicate follow-up is rejected.
7. Open staff web as the Customer Service Head. Review the queue, accept a Submitted case, assign it, publish progress, resolve, and close it. Refresh between concurrent edits to demonstrate version protection.
8. Record a walk-in case and confirm the staff source/actor is retained.
9. Review synthetic property claim `CLM-DO-0014`; reject first during one reset and approve after reset. Confirm the decision is explicit.
10. Review escalation `ESC-DO-0007`, refer or resolve it, and confirm the parent case remains unchanged.
11. In Reports, filter by status, compare the visible count, export CSV, and open it with UTF-8 text. Confirm private description/address/contact/evidence fields are absent.
12. Capture comments with reviewer, date, workflow, reference, proposed change, and disposition.

## Access-negative checks

- A second household cannot retrieve Hana's references or evidence; the API responds as not found.
- A staff member granted Hawela Tula cannot retrieve or mutate Dato Odahe cases.
- A citizen cannot call staff actions or export routes.
- Reusing an idempotency key with another payload returns a conflict.
