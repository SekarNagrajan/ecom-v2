# Container Release Order (CRO) how-to

## Prerequisites
- A booking that is eligible for empty container release.
- CRO menu access (`CRO`).
- Booking cancel/amend may be blocked while an active CRO exists.

## View CRO summary
1. Open [[cite:/app/cro|CRO]].
2. Search by date range, booking number, or release number (production: `croaction.do` → `CROSummary`).
3. Review the list of releases and eligibility / status messages.
4. Expand a row for release lines when the UI offers detail expand.

## View CRO details
1. Open a release to see booking-linked release details (`CRODetails` / Phase2 Ajax).
2. Check depot / pickup information from the CRO record — do not invent depot codes in chat.
3. Backend: `EcomPhase2Bean.getCRODetails` with VDS `getecomcrobkgdetails` / `getecomcroreleasedetails` (often `plotdomaster`).

## Print CRO
1. Use the on-screen print / batch print action when available.
2. Production path uses external **`CroServiceejb.printCROBatch`** plus Jasper (`CROMsg` / print servlet).
3. Corporate agency for print may come from `EComCntrlBean.getCorporteAgency`.

## Backend ownership
- Summary: **`EcomPhase2Bean.getCROSummaryDetails`** → VDS **`getecomcrodetails`**.
- Detail: **`EcomPhase2Bean.getCRODetails`**.
- Print: CroServiceejb + Jasper (outside Online EJB module).

## Tips
- If eligibility fails, fix the listed booking / payment / document issues on the portal first.
- CRO gates Booking cancel and amend — clear CRO constraints before those actions.
- Assistant explains how to open CRO and why it might be blocked; it does not print or create a CRO.
