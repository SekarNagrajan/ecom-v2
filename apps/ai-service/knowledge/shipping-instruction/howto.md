# Shipping Instruction (SI) how-to

## Prerequisites
- Confirmed / SI-eligible booking.
- Shipping Instruction menu access (`SHI`).
- Party and cargo details ready (shipper, consignee, notify, commodities).

## List and open SI
1. Open [[cite:/app/shipping-instruction|Shipping Instruction]].
2. Production summary uses **`usp_ecomSISummaryNew`** via `EcomShippingInstructionBean.getSISummary`.
3. Cancel of a submitted SI (when allowed) goes through the same bean / SIAjax flows.

## Create or edit SI
1. Start from an eligible booking (`EditSI.do` / SI booking details screens).
2. Complete parties, cargo lines, and required references.
3. Align cargo/equipment totals with the booking.
4. Preview, then Submit on the SI screen (`SubmitSI.do` → `EcomShippingInstructionBean.saveToSI`).
5. EDI temp paths (`setecomeditemp*` / reader master) may run on submit depending on tenant.

## View SI
1. Open View mode on an existing SI (`EditSI.do?type=View` style entry).
2. Use portal data for parties/cargo — assistant will not invent SI numbers.

## Backend ownership
- Primary: **`EcomShippingInstructionBean`** (+ `EcomV1SIBean` when V1 dual path is on).
- VDS: **`EcomSiVdsService`**.
- Key SP: **`usp_ecomSISummaryNew`**.

## Common checks
- Party roles must match business rules.
- Cargo totals should align with booking equipment.
- Submit only after preview validation passes.

## Assistant usage
Ask how to complete an SI or what a field means. The assistant explains steps and can navigate to SI; it **does not submit** the SI.
