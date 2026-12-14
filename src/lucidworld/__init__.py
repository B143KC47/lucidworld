"""LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding & Abstention."""

from __future__ import annotations

__version__ = "0.1.0"

from lucidworld.audit.bundles import TRACE_CF_BUNDLE_SPECS, validate_cf_bundles
from lucidworld.factory import (
    GVOLCertificate,
    SceneScaffold,
    certify_camera_left_right,
    certify_counterfactual_occlusion,
    certify_directed_anchor_left_right,
    certify_subject_left_right,
    certify_two_view_reconciliation,
    certify_visibility_tier,
    next_view_label,
)

__all__ = [
    "__version__",
    "GVOLCertificate",
    "SceneScaffold",
    "TRACE_CF_BUNDLE_SPECS",
    "certify_camera_left_right",
    "certify_counterfactual_occlusion",
    "certify_directed_anchor_left_right",
    "certify_subject_left_right",
    "certify_two_view_reconciliation",
    "certify_visibility_tier",
    "next_view_label",
    "validate_cf_bundles",
]
