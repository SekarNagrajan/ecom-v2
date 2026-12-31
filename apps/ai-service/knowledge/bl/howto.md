# Bill of Lading (B/L) how-to

## Prerequisites
- Shipping Instruction far enough along for B/L issuance rules.
- Bill of Lading menu access (`BOL`); batch print may use `BBP`.
- Privileges for edit / print / accept / cancel as configured.

## Summary and open B/L
1. Open [[cite:/app/bl|Bill of Lading]].
2. Production Online often reaches OBL summary via booking print entry (`ViewBookingAll.do` with oblprint) plus `BLAjax` / `OblPrintAction`.
3. List/summary uses **`EcomBLBean.getBLSummary`** and VDS **`getecomblsummarynew`**.

## Edit / submit B/L
1. Open edit (`BLEditAction.do`) when the status allows.
2. Review parties, cargo, and charges (`BLCharge` / `getBlCgargeSummaryView` where shown).
3. Submit on the B/L screen (`SubmitBL.do` → `EcomBLBean.saveToBL`).
4. Tables typically involve `ecomSI*`, `bl_header` / `bl_cust` / `bl_cargo`, and lock tables such as `ecomsilock`.

## Print and batch print
1. Print / preview from B/L actions; Jasper / external BL print services handle documents.
2. Batch print uses BL Batch Print screens (`BLbatchPrint.do`) when entitled.

## MCN (related)
Manifest Correction Notice (`MCN`) is handled on dedicated screens but shares **`EcomBLBean`** MCN methods / VDS such as `getecommcnsummarynew`.

## Backend ownership
- Primary: **`EcomBLBean`** (+ `EcomV1BLBean` when V1 is on).
- VDS: **`EcomBlVdsService`**.
- Key ops: `getecomblsummarynew`, `getecomblheader` / cust / cargo, charge list VDS.

## Tips
- Draft vs final depends on carrier process — trust the status on screen.
- Corrections usually require SI or amendment flows, not chat.
- Assistant will not invent B/L numbers or print documents.
