"""Command-line interface for LucidWorld."""

from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import sys
from pathlib import Path
from typing import Any

from lucidworld import __version__
from lucidworld.audit.bundles import validate_cf_bundles
from lucidworld.factory.asset_catalog_v5 import build_synthetic_test_manifest
from lucidworld.factory.blender_scene import certify_and_export_bundle_cpu

_BUNDLE_ALIASES: dict[str, str] = {
    "A": "bundle_A_occ",
    "B": "bundle_B_frame",
    "C": "bundle_C_sliver",
    "D": "bundle_D_twoview",
    "bundle_A_occ": "bundle_A_occ",
    "bundle_B_frame": "bundle_B_frame",
    "bundle_C_sliver": "bundle_C_sliver",
    "bundle_D_twoview": "bundle_D_twoview",
}


def _record_to_dict(rec: Any) -> dict[str, Any]:
    if hasattr(rec, "to_dict"):
        return dict(rec.to_dict())
    if isinstance(rec, dict):
        return dict(rec)
    raise TypeError(f"Unsupported sample record type: {type(rec)!r}")


def _cmd_info(_args: argparse.Namespace) -> int:
    deps = {
        name: importlib.util.find_spec(name) is not None
        for name in ("numpy", "PIL", "huggingface_hub", "datasets", "modal", "tokenizers", "bpy")
    }
    blender_bin = shutil.which("blender")
    payload = {
        "package": "lucidworld",
        "version": __version__,
        "python": sys.version.split()[0],
        "blender_cli": blender_bin,
        "modules": {
            "engine_a_factory": "lucidworld.factory (Blender 4.2 Cycles + CPU proxy + G-V-O-L + Next-View)",
            "engine_b_bop": "lucidworld.bop (Real-world 6DoF BOP CAD projection importer)",
            "audit": "lucidworld.audit (Zero-leakage split firewall, shortcut auditor, CF bundle validator)",
        },
        "dependencies": deps,
    }
    print(json.dumps(payload, indent=2))
    return 0


def _cmd_demo(args: argparse.Namespace) -> int:
    out_dir = Path(args.output_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    raw_bundles = [tok.strip() for tok in args.bundles.split(",") if tok.strip()]
    bundle_types: list[str] = []
    for tok in raw_bundles:
        resolved = _BUNDLE_ALIASES.get(tok) or _BUNDLE_ALIASES.get(tok.upper())
        if resolved is None:
            raise SystemExit(
                f"Unknown bundle specifier {tok!r}; expected comma-separated A,B,C,D or full bundle names."
            )
        bundle_types.append(resolved)

    manifest = build_synthetic_test_manifest()
    all_rows: list[dict[str, Any]] = []
    per_bundle_summary: dict[str, dict[str, Any]] = {}

    for idx, btype in enumerate(bundle_types):
        b_dir = out_dir / btype
        drop_reason: dict[str, str] = {}
        recs = certify_and_export_bundle_cpu(
            family_index=idx,
            bundle_type=btype,  # type: ignore[arg-type]
            output_root=b_dir,
            seed=args.seed + idx,
            partition="val",
            manifest=manifest,
            proxy_size=(args.proxy_width, args.proxy_height),
            output_mode="inspect",
            drop_reason_out=drop_reason,
        )
        if not recs:
            raise SystemExit(f"CPU demo failed to certify {btype}: {drop_reason}")
        rows = [_record_to_dict(r) for r in recs]
        all_rows.extend(rows)
        per_bundle_summary[btype] = {
            "cells": len(rows),
            "roles": [r.get("cell_role") or r.get("cell_id") for r in rows],
            "answers": [
                f"{r.get('gold_evidence')}:{r.get('gold_answer')}" if r.get("mode") == "inspect" else r.get("semantic_answer")
                for r in rows
            ],
            "o_tiers": sorted(
                {
                    str((r.get("gvol_certificate") or {}).get("o_tier", "n/a"))
                    for r in rows
                    if isinstance(r.get("gvol_certificate"), dict)
                }
            ),
        }

    validated = validate_cf_bundles(all_rows)

    records_path = out_dir / "records.jsonl"
    records_path.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in all_rows) + "\n",
        encoding="utf-8",
    )

    summary = {
        "lucidworld_version": __version__,
        "seed": args.seed,
        "proxy_size": [args.proxy_width, args.proxy_height],
        "output_dir": str(out_dir),
        "records_jsonl": str(records_path),
        "total_certified_cells": len(all_rows),
        "validated_bundles": len(validated),
        "bundles": per_bundle_summary,
    }
    summary_path = out_dir / "summary.json"
    summary_path.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))
    return 0


def _cmd_validate_bundles(args: argparse.Namespace) -> int:
    path = Path(args.jsonl)
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    validated = validate_cf_bundles(rows)
    by_type: dict[str, int] = {}
    for btype, _bid in validated:
        by_type[btype] = by_type.get(btype, 0) + 1
    print(
        json.dumps(
            {
                "passed": True,
                "path": str(path),
                "total_rows": len(rows),
                "validated_bundles": len(validated),
                "by_type": dict(sorted(by_type.items())),
            },
            indent=2,
        )
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="lucidworld",
        description="LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding & Abstention.",
    )
    parser.add_argument("--version", action="version", version=f"lucidworld {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    p_info = sub.add_parser("info", help="Show version, module architecture, and installed runtime backends.")
    p_info.set_defaults(func=_cmd_info)

    p_demo = sub.add_parser(
        "demo",
        help="Generate & G-V-O-L certify counterfactual Bundles A-D on pure CPU (no Blender or GPU required).",
    )
    p_demo.add_argument("--output-dir", default="out/lucidworld_demo", help="Directory for rendered PNGs and JSONL.")
    p_demo.add_argument("--seed", type=int, default=42, help="Deterministic RNG seed.")
    p_demo.add_argument("--bundles", default="A,B,C,D", help="Comma-separated bundle subset (A,B,C,D).")
    p_demo.add_argument("--proxy-width", type=int, default=168, help="CPU proxy render width in pixels.")
    p_demo.add_argument("--proxy-height", type=int, default=120, help="CPU proxy render height in pixels.")
    p_demo.set_defaults(func=_cmd_demo)

    p_val = sub.add_parser("validate-bundles", help="Fail-closed pre-permutation counterfactual bundle validator.")
    p_val.add_argument("jsonl", help="Path to a records.jsonl file.")
    p_val.set_defaults(func=_cmd_validate_bundles)

    p_splits = sub.add_parser("audit-splits", help="Run the zero-leakage split & contamination firewall.")
    p_splits.add_argument("args", nargs=argparse.REMAINDER)

    p_nuis = sub.add_parser("audit-nuisance", help="Run the stratified nuisance & question-only shortcut auditor.")
    p_nuis.add_argument("args", nargs=argparse.REMAINDER)

    parsed = parser.parse_args(argv)
    if parsed.command == "audit-splits":
        from lucidworld.audit import verify_splits

        return int(verify_splits.main(parsed.args))
    if parsed.command == "audit-nuisance":
        from lucidworld.audit import nuisance_audit

        return int(nuisance_audit.main(parsed.args))
    return int(parsed.func(parsed))


if __name__ == "__main__":
    raise SystemExit(main())
