# Created by Sekar Nagarajan (2026-12-31)
"""Query routing: detect module / SP / path / namespace filters from the query."""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.knowledge.ingest.mapping import MENU_CODE_TO_MODULE

_USP = re.compile(r"\b(usp_[A-Za-z0-9_]+)\b", re.IGNORECASE)
_DO = re.compile(r"\b([A-Za-z][\w]*\.do)\b")
_VDS = re.compile(r"\b(getecom[a-z0-9_]+|setecom[a-z0-9_]+)\b", re.IGNORECASE)
_MENU = re.compile(r"\b(BKG|SHI|BOL|CRO|VGM|ARN|DEO|INV|CUS|TRK|RTS|DBD|MCN|PAY)\b")

_MODULE_ALIASES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\b(booking|ebooking|amendment booking)\b", re.I), "booking"),
    (re.compile(r"\b(shipping instruction|\bsi\b)\b", re.I), "shipping-instruction"),
    (re.compile(r"\b(bill of lading|\bbl\b|obl)\b", re.I), "bl"),
    (re.compile(r"\b(container release|\bcro\b)\b", re.I), "cro"),
    (re.compile(r"\b(vgm|verified gross)\b", re.I), "vgm"),
    (re.compile(r"\b(arrival notice|\barn\b)\b", re.I), "arrival-notice"),
    (re.compile(r"\b(delivery order|\bdo\b)\b", re.I), "delivery-order"),
    (re.compile(r"\b(invoice|outstanding)\b", re.I), "invoice"),
    (re.compile(r"\b(customer statement|account statement)\b", re.I), "customer-statement"),
    (re.compile(r"\b(schedule|sailing|voyage)\b", re.I), "schedules"),
    (re.compile(r"\b(rate|tariff|surcharge|quotation)\b", re.I), "rates"),
    (re.compile(r"\b(track(ing)?|container status)\b", re.I), "tracking"),
    (re.compile(r"\b(dashboard)\b", re.I), "dashboard"),
    (re.compile(r"\b(architecture|topology|ejb lookup|vds|struts|sys_architecture)\b", re.I), "sys_architecture"),
    (re.compile(r"\b(agency|cpanel|globalconfig)\b", re.I), "agency"),
    (re.compile(r"\b(payment|stripe|ngenius)\b", re.I), "payment"),
]

_NAMESPACE_HINTS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\b(architecture|topology|ownership|stack)\b", re.I), "sys_architecture"),
    (re.compile(r"\b(stored procedure|usp_|table|vds op|schema)\b", re.I), "db_procedures"),
    (re.compile(r"\b(ejb|session bean|remote method|AppTier)\b", re.I), "backend_services"),
    (re.compile(r"\b(jsp|struts|servlet|\.do\b|screen|menu code)\b", re.I), "frontend_modules"),
    (re.compile(r"\b(how do i|howto|runbook|use case|workflow)\b", re.I), "runbooks"),
    (re.compile(r"\b(contract|traceability|openapi|remote)\b", re.I), "contracts"),
]


@dataclass
class RouteDecision:
    module: str | None = None
    namespace: str | None = None
    symbols: list[str] | None = None
    boost_exact: bool = False


def route_query(query: str, explicit_module: str | None = None) -> RouteDecision:
    """Infer metadata filters from free-text query + optional explicit module."""
    symbols: list[str] = []
    symbols.extend(_USP.findall(query))
    symbols.extend(_DO.findall(query))
    symbols.extend(_VDS.findall(query))

    module = explicit_module
    if module is None:
        for m in _MENU.findall(query):
            module = MENU_CODE_TO_MODULE.get(m.upper())
            if module:
                break
    if module is None:
        for pattern, mod in _MODULE_ALIASES:
            if pattern.search(query):
                module = mod
                break

    namespace = None
    for pattern, ns in _NAMESPACE_HINTS:
        if pattern.search(query):
            namespace = ns
            break
    if symbols and namespace is None:
        if any(s.lower().startswith("usp_") for s in symbols):
            namespace = "db_procedures"
        elif any(s.endswith(".do") for s in symbols):
            namespace = "frontend_modules"

    return RouteDecision(
        module=module,
        namespace=namespace,
        symbols=symbols or None,
        boost_exact=bool(symbols),
    )
