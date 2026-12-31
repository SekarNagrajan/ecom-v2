# Created by Sekar Nagarajan (2026-12-31)
"""Map Documentation / production module names → knowledge/ folder ids."""

from __future__ import annotations

# Documentation Modules/<Name> → knowledge module slug
DOC_MODULE_TO_KNOWLEDGE: dict[str, str] = {
    "Dashboard": "dashboard",
    "Schedules": "schedules",
    "Rates": "rates",
    "Booking": "booking",
    "CRO": "cro",
    "ShippingInstruction": "shipping-instruction",
    "BillOfLading": "bl",
    "BLBatchPrint": "bl-batch-print",
    "VGM": "vgm",
    "ArrivalNotice": "arrival-notice",
    "Invoice": "invoice",
    "Imports": "delivery-order",
    "CustomerStatement": "customer-statement",
    "Tracking": "tracking",
    "Notice": "notice",
    "StatsReport": "stats-report",
    "MCN": "mcn",
    "CargoProtect": "cargo-protect",
    "Login": "account",
    "PasswordReset": "account",
    "Registration": "account",
    "UserCreation": "account",
    "IAD": "account",
    "Agency": "agency",
    "Cpanel": "cpanel",
    "Payment": "payment",
    "Insurance": "insurance",
    "Carbon": "carbon",
    "BookAndAppointment": "portal",
    "ContactUs": "portal",
    "OtherDocroot": "portal",
}

# Functional training order after sys_architecture baseline
MODULE_TRAINING_ORDER: list[str] = [
    "booking",
    "cro",
    "shipping-instruction",
    "bl",
    "vgm",
    "schedules",
    "rates",
    "tracking",
    "arrival-notice",
    "delivery-order",
    "invoice",
    "customer-statement",
    "payment",
    "dashboard",
    "notice",
    "stats-report",
    "mcn",
    "cargo-protect",
    "insurance",
    "carbon",
    "account",
    "agency",
    "cpanel",
    "portal",
    "bl-batch-print",
]

# Menu code → knowledge module
MENU_CODE_TO_MODULE: dict[str, str] = {
    "DBD": "dashboard",
    "BPS": "schedules",
    "BVS": "schedules",
    "BLS": "schedules",
    "RTS": "rates",
    "RAQ": "rates",
    "CON": "rates",
    "TAR": "rates",
    "SUR": "rates",
    "BKG": "booking",
    "CRO": "cro",
    "SHI": "shipping-instruction",
    "BOL": "bl",
    "BBP": "bl-batch-print",
    "VGM": "vgm",
    "ARN": "arrival-notice",
    "INV": "invoice",
    "DEO": "delivery-order",
    "CUS": "customer-statement",
    "TRK": "tracking",
    "NTE": "notice",
    "STR": "stats-report",
    "MCN": "mcn",
    "LGN": "account",
    "PWD": "account",
    "REG": "account",
    "USC": "account",
    "AGY": "agency",
    "CPN": "cpanel",
    "PAY": "payment",
    "INS": "insurance",
    "CRB": "carbon",
    "BAP": "portal",
    "CTU": "portal",
    "ODR": "portal",
}

# EJB bean → primary knowledge module(s)
BEAN_TO_MODULE: dict[str, str] = {
    "EcomBookingBean": "booking",
    "EcomAmendmentBookingBean": "booking",
    "EcomAmendmentMailBean": "booking",
    "EcomV1BookingBean": "booking",
    "EcomShippingInstructionBean": "shipping-instruction",
    "EcomV1SIBean": "shipping-instruction",
    "EcomBLBean": "bl",
    "EcomV1BLBean": "bl",
    "EcomVGMBean": "vgm",
    "EcomV1VGMBean": "vgm",
    "EcomPhase2Bean": "cro",  # default; callers may override per method
    "EcomScheduleBean": "schedules",
    "EComCntrlBean": "portal",
    "EcomRegistrationBean": "account",
    "EcomOnlinePaymentBean": "payment",
    "EcomNoticeBean": "notice",
    "EcomAdminCntrlBean": "agency",
    "EcomAnalyticsBean": "agency",
    "EcomMaskBean": "tracking",
    "EcomV1DashboardBean": "dashboard",
    "EcomV1MasterBean": "portal",
    "RateContractBean": "rates",
}

V2_ROUTE_BY_MODULE: dict[str, str] = {
    "dashboard": "/app/dashboard",
    "schedules": "/app/schedules",
    "rates": "/app/rates",
    "booking": "/app/booking",
    "cro": "/app/cro",
    "shipping-instruction": "/app/shipping-instruction",
    "bl": "/app/bl",
    "vgm": "/app/vgm",
    "arrival-notice": "/app/arrival-notice",
    "delivery-order": "/app/delivery-order",
    "invoice": "/app/payments",
    "customer-statement": "/app/customer-statement",
    "tracking": "/app/tracking",
    "carbon": "/app/carbon-calculator",
    "account": "/app/registration",
    "payment": "/app/payments",
}


def doc_module_to_knowledge(name: str) -> str:
    return DOC_MODULE_TO_KNOWLEDGE.get(name, slug_fallback(name))


def slug_fallback(name: str) -> str:
    out = []
    for ch in name:
        if ch.isupper() and out:
            out.append("-")
        out.append(ch.lower())
    return "".join(out).replace("_", "-")
