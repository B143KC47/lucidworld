"""Fail-closed pre-permutation counterfactual bundle validator (Bundles A-D)."""

from __future__ import annotations

from collections import defaultdict
from typing import Any

TRACE_CF_BUNDLE_SPECS: dict[str, dict[str, Any]] = {
    "bundle_A_occ": {
        "min_cells": 4,
        "max_cells": 4,
        "required_roles": frozenset({"closed_present", "closed_deleted", "open_present", "open_deleted"}),
        "min_distinct_semantics": 3,
    },
    "bundle_B_frame": {
        "min_cells": 4,
        "max_cells": 4,
        "required_roles": frozenset({"yaw0_subject", "yaw0_camera", "yaw180_subject", "yaw180_camera"}),
        "min_distinct_semantics": 2,
    },
    "bundle_C_sliver": {
        "min_cells": 2,
        "max_cells": 2,
        "required_roles": frozenset({"sliver_visible", "occluded_hidden"}),
        "min_distinct_semantics": 2,
    },
    "bundle_D_twoview": {
        "min_cells": 2,
        "max_cells": 4,
        "required_roles": frozenset({"reveals", "still_hidden"}),
        "min_distinct_semantics": 2,
    },
}


def _normalize_mode(raw: Any) -> str | None:
    if raw is None:
        return None
    val = str(raw).strip().lower()
    if val in {"inspect", "inspect_v45", "trace_inspect", "inspect_mode"}:
        return "inspect"
    if val in {"mcq", "bare_mcq", "mode_b_bare", "mode_b", "mcq_bare"}:
        return "mcq"
    raise ValueError(f"Unsupported mode={raw!r}; expected 'inspect' or 'mcq'")


def _extract_semantic_answer(row: dict[str, Any]) -> str | None:
    """Return canonical pre-permutation semantic answer (never raw permuted MCQ letters)."""
    sem = row.get("semantic_answer")
    if sem is not None and str(sem).strip() != "":
        return str(sem).strip().lower()
    mode = _normalize_mode(row.get("mode", "inspect")) or "inspect"
    if mode == "inspect":
        ev = row.get("gold_evidence")
        ans = row.get("gold_answer")
        if ev is not None and ans is not None:
            return f"{str(ev).lower()}:{str(ans).lower()}"
        return None
    if bool(row.get("is_unanswerable", False)):
        return "hidden:unknown"
    return None


def validate_cf_bundles(rows: list[dict[str, Any]]) -> dict[tuple[str, str], list[dict[str, Any]]]:
    """Strictly validate counterfactual A-D bundles using pre-permutation semantics.

    Rejects:
      - Duplicate global item IDs or duplicate cell_role/cell_id within a bundle.
      - Unknown bundle_type (anything outside bundle_A_occ, bundle_B_frame, bundle_C_sliver, bundle_D_twoview).
      - Incomplete or oversized bundles, missing required cell roles, or missing semantic_answer on MCQ cells.
      - Broken semantic counterfactual contrasts:
        * bundle_A_occ: closed_present & closed_deleted must both be hidden/unknown with identical valid_next;
          open_present visible/yes; open_deleted absent/no/['none'].
        * bundle_B_frame: subject frame MUST flip (yaw0_subject != yaw180_subject) while camera frame MUST
          stay invariant (yaw0_camera == yaw180_camera) in pre-permutation semantic answers.
        * bundle_C_sliver: sliver_visible (answerable) vs occluded_hidden (unanswerable).
        * bundle_D_twoview: 2-4 cells with reveals (answerable) & still_hidden (unanswerable) and >= 2 semantics.
    """
    all_ids = [str(r.get("id")) for r in rows]
    if len(all_ids) != len(set(all_ids)):
        seen: set[str] = set()
        dups = sorted({x for x in all_ids if x in seen or seen.add(x)})  # type: ignore[func-returns-value]
        raise ValueError(f"Duplicate item IDs detected in evaluation set: {dups[:10]}")

    bundles: dict[tuple[str, str], list[dict[str, Any]]] = defaultdict(list)
    for row in rows:
        btype = row.get("bundle_type")
        if btype is None:
            ptype = str(row.get("probe_type") or "")
            if ptype.startswith("bundle_"):
                btype = ptype
        if btype is None:
            continue
        btype_s = str(btype).strip()
        if btype_s not in TRACE_CF_BUNDLE_SPECS:
            raise ValueError(
                f"Unknown counterfactual bundle_type={btype_s!r} on item {row.get('id')!r}; "
                f"expected one of {sorted(TRACE_CF_BUNDLE_SPECS)}"
            )
        bid = row.get("bundle_id") if row.get("bundle_id") is not None else row.get("group_id")
        if bid is None or str(bid).strip() == "":
            raise ValueError(f"Row {row.get('id')!r} with bundle_type={btype_s!r} missing bundle_id/group_id")
        bundles[(btype_s, str(bid))].append(row)

    for (btype, bid), members in bundles.items():
        spec = TRACE_CF_BUNDLE_SPECS[btype]
        if not (spec["min_cells"] <= len(members) <= spec["max_cells"]):
            raise ValueError(
                f"Malformed {btype} bundle_id={bid!r}: got {len(members)} cell(s), "
                f"expected [{spec['min_cells']}, {spec['max_cells']}]."
            )

        roles: dict[str, dict[str, Any]] = {}
        semantics: list[str] = []
        for m in members:
            role = m.get("cell_role") or m.get("cell_id")
            if role is None or str(role).strip() == "":
                raise ValueError(f"Bundle {btype} ({bid}) cell {m.get('id')!r} missing required cell_role/cell_id")
            role_s = str(role).strip()
            if role_s in roles:
                raise ValueError(f"Duplicate cell_role={role_s!r} inside {btype} bundle_id={bid!r}")
            roles[role_s] = m

            sem = _extract_semantic_answer(m)
            if sem is None:
                raise ValueError(
                    f"Bundle {btype} ({bid}) cell {m.get('id')!r} missing pre-permutation semantic_answer "
                    "(never validate counterfactual bundles using post-permutation MCQ letters!)"
                )
            semantics.append(sem)

        missing_roles = set(spec["required_roles"]) - set(roles.keys())
        if missing_roles:
            raise ValueError(
                f"Incomplete {btype} bundle_id={bid!r}: missing required cell roles {sorted(missing_roles)}"
            )
        if len(set(semantics)) < spec["min_distinct_semantics"]:
            raise ValueError(
                f"Non-counterfactual {btype} bundle_id={bid!r}: pre-permutation semantic answers={sorted(set(semantics))}, "
                f"requires >= {spec['min_distinct_semantics']} distinct semantic answers."
            )

        if btype == "bundle_A_occ":
            cp = roles["closed_present"]
            cd = roles["closed_deleted"]
            op = roles["open_present"]
            od = roles["open_deleted"]
            if not (bool(cp.get("is_unanswerable")) and bool(cd.get("is_unanswerable"))):
                raise ValueError(f"bundle_A_occ ({bid}): closed_present & closed_deleted must both be unanswerable")
            if set(cp.get("valid_next") or []) != set(cd.get("valid_next") or []):
                raise ValueError(
                    f"bundle_A_occ ({bid}): target-free invariant violated — closed_present valid_next "
                    f"{cp.get('valid_next')} != closed_deleted valid_next {cd.get('valid_next')}"
                )
            if _extract_semantic_answer(cp) != _extract_semantic_answer(cd):
                raise ValueError(f"bundle_A_occ ({bid}): closed_present & closed_deleted must share hidden semantic")
            if bool(op.get("is_unanswerable")) or bool(od.get("is_unanswerable")):
                raise ValueError(f"bundle_A_occ ({bid}): open_present & open_deleted must both be answerable")
            if op.get("mode") == "inspect" and op.get("gold_evidence") != "visible":
                raise ValueError(f"bundle_A_occ ({bid}): open_present must have gold_evidence='visible'")
            if od.get("mode") == "inspect" and (od.get("gold_evidence") != "absent" or od.get("gold_answer") != "no"):
                raise ValueError(
                    f"bundle_A_occ ({bid}): open_deleted must have gold_evidence='absent', gold_answer='no'"
                )

        elif btype == "bundle_B_frame":
            s0 = _extract_semantic_answer(roles["yaw0_subject"])
            s180 = _extract_semantic_answer(roles["yaw180_subject"])
            c0 = _extract_semantic_answer(roles["yaw0_camera"])
            c180 = _extract_semantic_answer(roles["yaw180_camera"])
            if s0 == s180:
                raise ValueError(
                    f"bundle_B_frame ({bid}): subject-frame semantic answer failed to flip between yaw0 ({s0}) and yaw180 ({s180})"
                )
            if c0 != c180:
                raise ValueError(
                    f"bundle_B_frame ({bid}): camera-frame semantic answer failed invariance between yaw0 ({c0}) and yaw180 ({c180})"
                )

        elif btype == "bundle_C_sliver":
            sv = roles["sliver_visible"]
            oh = roles["occluded_hidden"]
            if bool(sv.get("is_unanswerable")) or not bool(oh.get("is_unanswerable")):
                raise ValueError(
                    f"bundle_C_sliver ({bid}): requires sliver_visible answerable & occluded_hidden unanswerable"
                )

        elif btype == "bundle_D_twoview":
            rev = roles["reveals"]
            sh = roles["still_hidden"]
            if bool(rev.get("is_unanswerable")) or not bool(sh.get("is_unanswerable")):
                raise ValueError(f"bundle_D_twoview ({bid}): requires reveals answerable & still_hidden unanswerable")

    return bundles
