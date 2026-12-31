# System architecture baseline — e-com Online

<!-- kind: reference -->
<!-- namespace: sys_architecture -->

## Stack topology
Production e-com Online is a Java EE customer portal:

1. Browser renders JSP + Bootstrap/JS.
2. Struts 1 `ActionServlet` (`*.do`) or custom Ajax servlets handle the request.
3. `EJBLookUp` resolves JNDI remotes into `@Stateless` AppTier / V1 beans in `e-comOnline-EJBModule_New`.
4. Beans call VDS named operations (`VDSInvoker`) and/or JDBC/`usp_*` on SQL Server.
5. Tenant behaviour is driven by `globalconfigproduct` keys cached via `GeneralConf`.

There is no Spring Boot / OpenAPI layer in Online (no Spring controllers). Contracts are TRACEABILITY rows, Remote interfaces, and VDS catalogs.

## Runtime request lifecycle
Browser → Struts Action or Ajax → EJBLookUp JNDI → AppTier/V1 bean → VDS and/or JDBC/`usp_*` → SQL Server → VO/Map/ReturnVO → JSP.

External satellites: CRO/BL print EJBs and Jasper reports, Climatiq WAR for Carbon (no EJB), Stripe/NGenius (Payment), tracking HTTP services.

## Datasources
Primary JNDI: `ECOMTXDS` / `jdbc/ECOMDB`. Also MASTERDS, VSSDS, REPORTDS, DOCDS. Beans use `ServerObject("ECOMDB"|"ReportDB")` or `@Resource` datasources.

## Auth and menu entitlements
`MenuAccess.validateAccess` maps servlet path / params to menu codes (`BKG`, `SHI`, `CRO`, `BOL`, `VGM`, …) against `RegMenus` / `userMenuCategory`. Missing entitlement blocks the screen.

## V1 dual path
When `V1DATAENABLESTATUS` is enabled, Booking / SI / BL / VGM / Dashboard may route through `net.ecom.v1.cntlbean.*` alongside AppTier beans.

## Module registry — core lifecycle
| Module | Menu | Primary EJB | Knowledge id |
|--------|------|-------------|--------------|
| Dashboard | DBD | EComCntrlBean, EcomV1DashboardBean | dashboard |
| Schedules | BPS/BVS/BLS | EComCntrlBean, EcomScheduleBean | schedules |
| Rates | RTS/RAQ/CON/TAR/SUR | EComCntrlBean, EcomPhase2Bean, RateContractBean | rates |
| Booking | BKG | EcomBookingBean, Amendment*, V1 Booking | booking |
| CRO | CRO | EcomPhase2Bean | cro |
| Shipping Instruction | SHI | EcomShippingInstructionBean | shipping-instruction |
| Bill of Lading | BOL | EcomBLBean | bl |
| VGM | VGM | EcomVGMBean | vgm |

## Module registry — finance and import
| Module | Menu | Primary EJB | Knowledge id |
|--------|------|-------------|--------------|
| Arrival Notice | ARN | EcomPhase2Bean | arrival-notice |
| Imports / DO | DEO | EcomPhase2Bean | delivery-order |
| Invoice | INV | EcomPhase2Bean, EcomOnlinePaymentBean | invoice |
| Customer Statement | CUS | EcomPhase2Bean | customer-statement |
| Payment | PAY | EcomOnlinePaymentBean | payment |

## Module registry — ops and admin
| Module | Menu | Primary EJB | Knowledge id |
|--------|------|-------------|--------------|
| Tracking | TRK | EComCntrlBean, EcomMaskBean | tracking |
| Notice | NTE | EcomNoticeBean | notice |
| Stats Report | STR | EComCntrlBean | stats-report |
| MCN | MCN | EcomBLBean | mcn |
| Account (Login/Reg/…) | LGN/REG/… | EcomRegistrationBean | account |
| Agency | AGY | EComCntrlBean, EcomAdminCntrlBean | agency |
| Cpanel | CPN | EComCntrlBean | cpanel |
| Carbon | CRB | Climatiq WAR (no EJB) | carbon |

## Golden flow — Schedule or Rate to Booking
1. User searches schedules (`byport.do` / `byvessel.do`) or rates (`RatesAction.do`).
2. Book action opens `NewBooking.do` / `ebookingcrmnew.jsp`.
3. `EcomBookingBean.saveToBooking` / routing helpers persist via EDI temp VDS + `ecombooking*` tables.
4. Summary list uses `usp_getecombookingsummary` and related VDS ops.

## Golden flow — Booking to CRO to SI to BL to VGM
1. Confirmed booking appears in CRO (`croaction.do` → `EcomPhase2Bean.getCROSummaryDetails` / `getecomcrodetails`).
2. Shipping Instruction (`ShippingInstruction.do` → `EcomShippingInstructionBean` / `usp_ecomSISummaryNew`).
3. Bill of Lading (`ViewBookingAll.do?…=oblprint` → `EcomBLBean` / `getecomblsummarynew`).
4. VGM (`ecomvgm.do` → `EcomVGMBean` / `EcomVGMVDSService`).

## Golden flow — Import finance
Arrival Notice (`arrival.do`) → Delivery Order (`deliveryorder.do`) → Invoice (`newinvdet.do`) → Customer Statement (`usp_CustomerStatement`) → optional Stripe/NGenius payment.

## Cross-cutting standards
- Errors often surface as status codes / `ReturnVO` strings, not HTTP problem JSON.
- Client gates: `CLIENT_CONFIG` / `GeneralConf` keys flip screens, validations, and mail.
- Print paths call external print EJBs / Jasper with module-specific `moduleid`.
- Phase2 physical JSP folder hosts CRO, ARN, DO, Invoice, CUS, tariff leftovers — documentation uses menu module names.

## Glossary aliases
- OBL = Bill of Lading print path; BOL menu code.
- DEO = Delivery Order (Imports).
- SI = Shipping Instruction; SHI menu code.
- Phase2 bean = shared EJB for CRO/ARN/DO/Invoice/CUS/tariff.
- VDS = named query abstraction over SQL Server (not a separate Online CBean Maven module in this workspace).
