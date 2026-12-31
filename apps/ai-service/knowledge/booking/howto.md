# Booking how-to

## Prerequisites
- Signed-in user with Booking menu access (`BKG`).
- Know origin (POL), destination (POD), cargo-ready date, and equipment — or pick a sailing from [[cite:/app/schedules|Schedules]] / [[cite:/app/rates|Rates]].
- Tenant flags may change behaviour: `V1DATAENABLESTATUS`, `Enable_ConfirmedBooking_Edit`, `ENABLE_INSURANCE`, `Enable_Cargo_Protect`.

## Create a booking
1. Open [[cite:/app/booking|Booking]] → New, or use Book-now from Schedules/Rates (`NewBooking.do` / `ebookingcrmnew` path in production Online).
2. Select or confirm routing (legs, vessel/voyage, ETD/ETA) via routing helpers (`geteBookRoutingInfo` / schedule VDS).
3. Complete master details: POL/POD, cargo-ready date, equipment type/count, rate/reference fields if shown.
4. Add parties (shipper/consignee/notify and roles) and cargo lines (commodity, weight, DG/OOG/reefer as needed).
5. Optional sections when enabled: haulage, ENS/TENS, insurance / Cargo Protect, file upload.
6. Open preview, then Submit on the booking screen (EDI temp writes + `EcomBookingBean.saveToBooking`).
7. The AI assistant can prefill the V2 wizard but **never submits**.

## View and list bookings
1. Open [[cite:/app/booking|Booking]] summary list.
2. Production Online loads the list via **`usp_getecombookingsummary`** through `EcomBookingBean`.
3. Open a row to view details (`viewEbookingNew` / View booking entry).

## Amend a booking
1. From a confirmed booking (when tenant allows edit), open Amend (`AmendmentBooking`).
2. `EcomAmendmentBookingBean` loads current e-com + LRP data, validates editable fields, then saves the amendment.
3. Comparison / detail mail may go through `EcomAmendmentMailBean`.
4. Assistant does not amend — use the Amend screen.

## Cancel a booking
1. Cancel from the booking summary/actions when the cancel option is enabled for the status.
2. CRO / SI / payment gates may block cancel until those issues are cleared.
3. Assistant will not cancel a booking.

## Common statuses
Draft, Submitted, Confirmed, Cancelled (exact labels follow the booking list / tenant).

## Backend ownership (for support / docs questions)
- Primary EJB: **`EcomBookingBean`** (create, summary, routing, cancel, print, haulage, insurance).
- Amend: **`EcomAmendmentBookingBean`**, mail: **`EcomAmendmentMailBean`**.
- V1 dual path when `V1DATAENABLESTATUS` is on: `EcomV1BookingBean` / `EcomV1AmendmentBookingBean`.
- Key SP: **`usp_getecombookingsummary`**; also `usp_getEcomLastestCustomerFromBooking`, `usp_getbookingHaulageTracking`.
- VDS: `EcomBKGVdsService` (routing, EDI temp, cancel/print ops).

## Validation tips
- Missing POL/POD or equipment blocks progress.
- Cargo-ready date must be realistic relative to ETD.
- Parties may be required before submit depending on tenant rules.
- DG / OOG / reefer fields must match cargo type.

## Downstream lifecycle
After confirm: [[cite:/app/cro|CRO]] (empty release) → [[cite:/app/shipping-instruction|Shipping Instruction]] → [[cite:/app/bl|Bill of Lading]] → [[cite:/app/vgm|VGM]] as required by the sailing.

## What the assistant will not do
Submit, amend, cancel, approve or pay for a booking. Use the booking screens for those actions.
