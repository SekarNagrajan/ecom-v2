# Created by Sekar Nagarajan (2026-12-31)
"""Extract frontend cards from Struts actions, Ajax, JSP paths, MenuAccess."""

from __future__ import annotations

import re
from pathlib import Path

from app.knowledge.ingest.mapping import MENU_CODE_TO_MODULE, V2_ROUTE_BY_MODULE
from app.knowledge.ingest.sanitize import sanitize
from app.knowledge.ingest.schema import KnowledgeCard, card_id

_ACTION_MAPPING = re.compile(
    r'<action\s+[^>]*path\s*=\s*"([^"]+)"[^>]*(?:type\s*=\s*"([^"]+)")?',
    re.IGNORECASE,
)
_ACTION_MAPPING2 = re.compile(
    r'<action\s+[^>]*type\s*=\s*"([^"]+)"[^>]*path\s*=\s*"([^"]+)"',
    re.IGNORECASE,
)
_SERVLET = re.compile(
    r"<servlet-name>([^<]+)</servlet-name>.*?<url-pattern>([^<]+)</url-pattern>",
    re.DOTALL | re.IGNORECASE,
)
_MENU_CODE = re.compile(r'["\']([A-Z]{2,4})["\']')
_EJB_LOOKUP = re.compile(r"get(\w+Bean)\s*\(")


def extract_web_struts(
    web_root: Path,
    *,
    commit_sha: str = "",
    modules: set[str] | None = None,
    effective_date: str = "",
) -> list[KnowledgeCard]:
    cards: list[KnowledgeCard] = []
    webapp = web_root / "src" / "main" / "webapp"
    java_root = web_root / "src" / "main" / "java"
    if not webapp.is_dir():
        webapp = web_root

    # Struts config
    for cfg_name in ("struts-config.xml", "struts-config-*.xml"):
        for cfg in webapp.joinpath("WEB-INF").glob(cfg_name) if (webapp / "WEB-INF").is_dir() else []:
            text = sanitize(cfg.read_text(encoding="utf-8", errors="replace"))
            seen: set[str] = set()
            for m in _ACTION_MAPPING.finditer(text):
                path, typ = m.group(1), m.group(2) or ""
                key = path
                if key in seen:
                    continue
                seen.add(key)
                module = _guess_module(path, typ)
                if modules is not None and module not in modules:
                    continue
                cards.append(_action_card(path, typ, str(cfg.relative_to(web_root)), module, commit_sha, effective_date))
            for m in _ACTION_MAPPING2.finditer(text):
                typ, path = m.group(1), m.group(2)
                if path in seen:
                    continue
                seen.add(path)
                module = _guess_module(path, typ)
                if modules is not None and module not in modules:
                    continue
                cards.append(_action_card(path, typ, str(cfg.relative_to(web_root)), module, commit_sha, effective_date))

    # web.xml servlets
    web_xml = webapp / "WEB-INF" / "web.xml"
    if web_xml.is_file():
        text = sanitize(web_xml.read_text(encoding="utf-8", errors="replace"))
        for name, pattern in _SERVLET.findall(text):
            module = _guess_module(pattern, name)
            if modules is not None and module not in modules:
                continue
            cards.append(
                KnowledgeCard(
                    id=card_id(module, "frontend", f"servlet-{name}"),
                    namespace="frontend_modules",
                    module=module,
                    artifact_type="servlet",
                    repo="e-comOnlineWeb_New",
                    path="WEB-INF/web.xml",
                    symbol=name.strip(),
                    child_text=(
                        f"Servlet `{name.strip()}` mapped to `{pattern.strip()}`.\n"
                        f"Module: {module}"
                    ),
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="reference",
                    heading=f"Servlet {name.strip()}",
                    edges=[pattern.strip()],
                )
            )

    # JSP inventory under WEB-INF/jsp
    jsp_root = webapp / "WEB-INF" / "jsp"
    if jsp_root.is_dir():
        for jsp in sorted(jsp_root.rglob("*.jsp")):
            folder = jsp.relative_to(jsp_root).parts[0] if jsp.relative_to(jsp_root).parts else ""
            module = _jsp_folder_module(folder)
            if modules is not None and module not in modules:
                continue
            rel = str(jsp.relative_to(web_root)) if web_root in jsp.parents else str(jsp)
            route = V2_ROUTE_BY_MODULE.get(module, "")
            cite = f" [[cite:{route}|{module}]]" if route else ""
            cards.append(
                KnowledgeCard(
                    id=card_id(module, "frontend", f"jsp-{jsp.stem}"),
                    namespace="frontend_modules",
                    module=module,
                    artifact_type="jsp_screen",
                    repo="e-comOnlineWeb_New",
                    path=rel,
                    symbol=jsp.name,
                    child_text=(
                        f"JSP screen `{jsp.name}` under `{folder}`{cite}.\n"
                        f"Production path: `{rel}`\n"
                        f"Module: {module}"
                    ),
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="howto",
                    heading=f"Screen {jsp.stem}",
                )
            )

    # MenuAccess codes
    if java_root.is_dir():
        for java in java_root.rglob("MenuAccess.java"):
            text = sanitize(java.read_text(encoding="utf-8", errors="replace"))
            for code in sorted(set(_MENU_CODE.findall(text))):
                module = MENU_CODE_TO_MODULE.get(code)
                if not module:
                    continue
                if modules is not None and module not in modules:
                    continue
                cards.append(
                    KnowledgeCard(
                        id=card_id(module, "contracts", f"menu-{code}"),
                        namespace="contracts",
                        module=module,
                        artifact_type="menu_code",
                        repo="e-comOnlineWeb_New",
                        path=str(java.relative_to(web_root)),
                        symbol=code,
                        child_text=(
                            f"Menu access code `{code}` maps to module `{module}`.\n"
                            "Enforced by `MenuAccess.validateAccess` against user menu entitlements."
                        ),
                        commit_sha=commit_sha,
                        effective_date=effective_date,
                        kind="reference",
                        heading=f"Menu code {code}",
                    )
                )
    return cards


def _action_card(
    path: str,
    typ: str,
    cfg_rel: str,
    module: str,
    commit_sha: str,
    effective_date: str,
) -> KnowledgeCard:
    do_path = path if path.endswith(".do") or path.startswith("/") else f"{path}.do"
    return KnowledgeCard(
        id=card_id(module, "frontend", f"action-{path}"),
        namespace="frontend_modules",
        module=module,
        artifact_type="struts_action",
        repo="e-comOnlineWeb_New",
        path=cfg_rel,
        symbol=do_path,
        child_text=(
            f"Struts action path `{path}`"
            + (f" → `{typ}`" if typ else "")
            + f"\nModule: {module}\n"
            f"Legacy entry typically `*.do`."
        ),
        edges=[typ] if typ else [],
        commit_sha=commit_sha,
        effective_date=effective_date,
        kind="reference",
        heading=f"Action {path}",
    )


def _guess_module(path: str, typ: str) -> str:
    blob = f"{path} {typ}".lower()
    checks = [
        ("book", "booking"),
        ("amend", "booking"),
        ("ship", "shipping-instruction"),
        ("si", "shipping-instruction"),
        ("obl", "bl"),
        ("bl", "bl"),
        ("vgm", "vgm"),
        ("cro", "cro"),
        ("arrival", "arrival-notice"),
        ("delivery", "delivery-order"),
        ("invoice", "invoice"),
        ("custstmt", "customer-statement"),
        ("statement", "customer-statement"),
        ("track", "tracking"),
        ("schedule", "schedules"),
        ("rate", "rates"),
        ("tariff", "rates"),
        ("surcharge", "rates"),
        ("dashboard", "dashboard"),
        ("notice", "notice"),
        ("mcn", "mcn"),
        ("payment", "payment"),
        ("stripe", "payment"),
        ("ngenius", "payment"),
        ("carbon", "carbon"),
        ("agency", "agency"),
        ("cpanel", "cpanel"),
        ("globalconfig", "cpanel"),
        ("login", "account"),
        ("regist", "account"),
        ("password", "account"),
    ]
    for needle, module in checks:
        if needle in blob:
            return module
    return "portal"


def _jsp_folder_module(folder: str) -> str:
    mapping = {
        "Booking": "booking",
        "SI": "shipping-instruction",
        "BL": "bl",
        "VGM": "vgm",
        "Phase2": "cro",
        "Schedules": "schedules",
        "Rates": "rates",
        "Tracking": "tracking",
        "Agency": "agency",
        "Cpanel": "cpanel",
        "Payment": "payment",
        "Notice": "notice",
        "MCN": "mcn",
        "Carbon": "carbon",
        "Registration": "account",
        "PasswordReset": "account",
        "UserCreation": "account",
        "IAD": "account",
        "StatsReport": "stats-report",
        "Common": "cargo-protect",
    }
    return mapping.get(folder, "portal")
