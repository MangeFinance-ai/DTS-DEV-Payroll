# Story index — DTS-DEV-Payroll

10 stories · 42 points (≈ 252 hours) · 41 tasks. Sorted by execution order. Packets are in `tasks/S<sprint>/<KEY>.md`.

Start with the lowest order number whose dependencies are Done. ↗ marks a dependency owned by another squad: build against its contract and mock, never its code.

| Order | Key | Sprint | Pts | Title | Service | Depends on |
|---|---|---|---|---|---|---|
| 6 | `STRY0010018` | S1 | 3 | US tax profile field discovery | payroll | `STRY0010021` ↗ |
| 11 | `STRY0010023` | S1 | 3 | US payroll gap and statutory rule discovery | payroll | `STRY0010018` |
| 18 | `STRY0010033` | S1 | 3 | Payroll code structure and dependency plan | payroll | `STRY0010023` |
| 35 | `STRY0020071` | S1 | 3 | Payroll home, run stages and first-run configuration | payroll | `STRY0010023`, `STRY0020068` ↗ |
| 64 | `STRY0020071-S2` | S2 | 6 | Payroll home, run stages and first-run configuration — Sprint 2 integration & evidence | payroll | `STRY0020071`, `STRY0020072-S2` ↗, `N-SEED` ↗ |
| 77 | `N-PAYRULE` | S3 | 5 | US and India payroll rule packs | payroll | `STRY0010018`, `STRY0010023`, `STRY0010033`, `STRY0010038` ↗, `STRY0010039` ↗, `N-SEED` ↗, `N-TAX` ↗, `STRY0020071-S2` |
| 80 | `STRY0010034` | S3 | 3 | US payroll golden test pack | payroll | `N-PAYRULE` |
| 81 | `STRY0010035` | S3 | 3 | India payroll golden test pack | payroll | `N-PAYRULE` |
| 83 | `N-PAY` | S3 | 8 | Gross-to-net, payroll approval and ledger posting | payroll | `N-GL` ↗, `STRY0020071-S2`, `N-TIME` ↗, `N-PAYRULE`, `STRY0010030` ↗, `STRY0010034`, `STRY0010035`, `N-OUTBOX` ↗ |
| 84 | `N-TAXDOC` | S3 | 5 | Payslips, statutory documents and filing readiness | payroll | `N-DOC` ↗, `STRY0010031` ↗, `N-PAY` |
