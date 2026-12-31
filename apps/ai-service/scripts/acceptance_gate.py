#!/usr/bin/env python3
# Created by Sekar Nagarajan (2026-12-31)
"""Module acceptance gate: retrieval precision, exact-symbol hit, groundedness.

    uv run python scripts/acceptance_gate.py --module booking
    uv run python scripts/acceptance_gate.py --architecture
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import yaml  # noqa: E402

from app.knowledge.graph import DependencyMap  # noqa: E402
from app.knowledge.index import GuideIndex  # noqa: E402
from app.knowledge.retriever import HybridRetriever  # noqa: E402

# Gold queries per module: (query, must_include_substring_in_any_hit)
MODULE_GOLD: dict[str, list[tuple[str, str]]] = {
    "booking": [
        ("create booking ebookingcrmnew", "booking"),
        ("usp_getecombookingsummary", "usp_getecombookingsummary"),
        ("EcomBookingBean", "EcomBookingBean"),
        ("NewBooking.do", "NewBooking"),
        ("amend booking EcomAmendmentBookingBean", "Amendment"),
        ("how to cancel a booking", "cancel"),
        ("booking haulage insurance Cargo Protect", "insurance"),
    ],
    "cro": [
        ("CRO summary getCROSummaryDetails", "CRO"),
        ("getecomcrodetails", "getecomcro"),
        ("print CRO CroServiceejb Jasper", "print"),
        ("CRODetails getecomcrobkgdetails", "cro"),
    ],
    "shipping-instruction": [
        ("shipping instruction usp_ecomSISummaryNew", "SI"),
        ("EcomShippingInstructionBean", "ShippingInstruction"),
        ("SubmitSI saveToSI", "SI"),
        ("how to create shipping instruction", "shipping"),
    ],
    "bl": [
        ("bill of lading getBLSummary", "BL"),
        ("getecomblsummarynew", "getecombl"),
        ("SubmitBL EcomBLBean saveToBL", "BL"),
        ("BL batch print BLbatchPrint", "print"),
    ],
    "vgm": [
        ("VGM verified gross mass", "VGM"),
        ("EcomVGMBean", "VGM"),
        ("EcomVGMVDSService submit VGM cut-off", "VGM"),
        ("how to submit VGM weighing method", "VGM"),
    ],
    "schedules": [
        ("schedules byport sailing", "schedule"),
        ("getecomroutinginformation", "routing"),
    ],
    "rates": [
        ("rates tariff surcharge", "rate"),
        ("usp_svcGlobalSurchargeMain", "usp_svcGlobalSurchargeMain"),
    ],
}


def _architecture_gold() -> list[tuple[str, list[str]]]:
    path = ROOT / "evals" / "architecture_cases.yaml"
    if not path.is_file():
        return [
            ("EJBLookUp JNDI AppTier", ["EJB", "EJBLookUp"]),
            ("Struts Action VDS SQL Server", ["Struts"]),
        ]
    cases = yaml.safe_load(path.read_text(encoding="utf-8"))["cases"]
    out: list[tuple[str, list[str]]] = []
    for case in cases:
        expect = case.get("expect_any") or []
        if expect:
            out.append((case["query"], list(expect)))
    return out


def _hit_blob(hits: list[dict]) -> str:
    return "\n".join(
        f"{h.get('heading', '')}\n{h.get('text', '')}\n{h.get('source', '')}"
        for h in hits
    ).lower()


def run_gate(module: str, *, k: int = 8) -> bool:
    guide = GuideIndex(ROOT / "knowledge")
    graph = DependencyMap(ROOT / "var" / "dependency-map.json")
    retriever = HybridRetriever(guide, None, graph if graph.ready else None)

    gold = (
        _architecture_gold()
        if module == "sys_architecture"
        else MODULE_GOLD.get(module)
    )
    if not gold:
        # Generic groundedness: module corpus must exist and retrieve itself
        hits = retriever.search(module, module=module, k=k)
        if not hits:
            print(f"FAIL {module}: no retrieval hits")
            return False
        blob = _hit_blob(hits)
        if module.replace("-", " ") not in blob and module not in blob:
            # soft pass if any hit belongs to module
            if not any(h.get("module") == module for h in hits):
                print(f"FAIL {module}: hits not grounded to module")
                return False
        print(f"PASS {module}: generic gate ({len(hits)} hits)")
        return True

    failures = 0
    for query, needles in gold:
        needle_list = needles if isinstance(needles, list) else [needles]
        search_module = None if module == "sys_architecture" else module
        hits = retriever.search(query, module=search_module, k=k)
        blob = _hit_blob(hits)
        ok = any(n.lower() in blob for n in needle_list)
        if not ok and graph.ready:
            for n in needle_list:
                if graph.lookup(
                    n, module=None if module == "sys_architecture" else module
                ):
                    ok = True
                    break
        status = "ok" if ok else "MISS"
        print(f"  [{status}] {query!r} → need {needle_list!r}")
        if not ok:
            failures += 1
    passed = failures == 0
    print(
        f"{'PASS' if passed else 'FAIL'} {module}: "
        f"{len(gold) - failures}/{len(gold)} gold queries"
    )
    return passed


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--module", default="")
    parser.add_argument("--architecture", action="store_true")
    args = parser.parse_args()
    module = "sys_architecture" if args.architecture else args.module
    if not module:
        raise SystemExit("pass --module NAME or --architecture")
    ok = run_gate(module)
    raise SystemExit(0 if ok else 1)


if __name__ == "__main__":
    main()
