# LucidWorld

**A Certified 3D Counterfactual World Engine for VLM Spatial Grounding & Occlusion Abstention.**

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg)](pyproject.toml)
[![Renderer: Blender 4.2 Cycles CUDA + CPU Proxy](https://img.shields.io/badge/Renderer-Blender%204.2%20Cycles%20%2B%20CPU%20Proxy-E87D0D.svg)](#headless-blender-42-cycles-cuda--cloud-farms)
[![Interactive 3-Family Lab](https://img.shields.io/badge/Interactive%20Lab-LucidGemma%20%7C%20Qwen%20%7C%20Ministral-10B981.svg)](https://lucid-gemma.lovable.app)

Most Vision-Language Models hallucinate confident answers about objects that are physically hidden behind occluders—often **96–100%** of the time on real-world tabletop scenes—and most synthetic spatial datasets amplify this problem with LLM-guessed labels, shadow/reflection leaks, or split contamination.

**LucidWorld** is a deterministic, fail-closed 3D counterfactual world engine that generates photorealistic multi-view scenes (via headless **Blender 4.2 Cycles CUDA** or a fast zero-GPU **CPU raycast proxy**), projects real 6DoF CAD benchmarks (**BOP**), and **mathematically certifies every training and evaluation sample** through a 4-layer **G-V-O-L** verifier before a single pixel enters a dataset.

---

## Photoreal Counterfactual Bundles (Blender 4.2 Cycles CUDA)

| Bundle A · Sealed Enclosure (`hidden`, Layer O-Exact) | Bundle A · Open Counterfactual (`visible` / `absent`) | Bundle C · Monitor Occlusion (`hidden`, Layer O-Approx) |
| :---: | :---: | :---: |
| ![Sealed Walnut Crate](docs/assets/new_01000_sealed_walnut_crate.webp) | ![Open Crate Counterfactual](docs/assets/new_bundleA_open_top_crate.webp) | ![Monitor Occlusion](docs/assets/new_01005_monitor_walnut_riser.webp) |

| Bundle C · Verified Sliver (`>=15%` & `>=28x28px`) | Bundle B · Reference Frame (`yaw = 0°`) | Bundle B · Rotated Counterfactual (`yaw = 180°`) |
| :---: | :---: | :---: |
| ![Verified Partial Sliver](docs/assets/new_bundleC_sliver_visible.webp) | ![Chair Orientation A](docs/assets/new_bundleB_chair_yaw0.webp) | ![Chair Orientation B](docs/assets/new_bundleB_chair_yaw180.webp) |

<p align="center">
  <img src="docs/assets/old_vs_new_gallery.webp" alt="LucidWorld Procedural Blender Cycles Pipeline" width="88%">
</p>

---

## Core Architecture

LucidWorld separates **world generation**, **formal certification**, and **leakage auditing** into three zero-bloat Python subpackages (`numpy` + `Pillow` only for core CPU workflows):

```text
lucidworld/
├── factory/   # Engine A: Blender 4.2 Cycles CUDA + CPU raycast proxy, 4-layer G-V-O-L certifier,
│              #           target-free next-view labeling, PBR asset catalog, Modal/Colab render farms
├── bop/       # Engine B: Real-world 6DoF CAD projection engine (BOP HB / LM / T-LESS / YCB-Video)
└── audit/     # Fail-closed pre-permutation bundle validator (A-D), zero-leakage split firewall,
               # stratified nuisance & question-only shortcut auditor
```

### The 4-Layer Fail-Closed G-V-O-L Certifier (`lucidworld.factory.gvol_certifier`)

Every rendered observation is checked independently across four layers—any borderline case is **rejected fail-closed**:

1. **Layer G (Geometry):** Enforces sagittal & head-torso yaw margins, lateral clearance, directed-anchor distance (`"standing at {subject} facing {anchor}"`), 1D image x-IoU separation, scene triangle budget (`<= 25,000` tris), and semantic referent uniqueness (blocks synonym ambiguity such as `desk_lamp` vs `lamp` or `coffee_mug` vs `cup`).
2. **Layer V (Visibility):** Checks the largest 4-connected visible component on the resized VLM vision grid (`>= 28x28 px`):
   - `visible_clear`: unoccluded ratio in `[0.45, 1.00]`
   - `visible_messy_sliver`: `[0.15, 0.45)` **and** luminance RMS contrast `>= 0.14`
   - `hidden`: literally `0` visible target pixels
   - Partial slivers in `(0, 0.15)` or low-contrast edges: **`rejected`**
3. **Layer O (Observability — Dual-Stage Counterfactual Deletion Proof):** Renders every hidden scene twice—once with the target present and once with the target **structurally deleted**—and verifies pixel-level unobservability at **both** pre-encode beauty RGB and post-JPEG decoded RGB:
   - **Sealed `O-Exact`:** `max_u8_diff == 0` (eliminates light/shadow/reflection leaks through opaque walls)
   - **Open `O-Approx`:** `mean_abs <= 0.5`, `p99 <= 2.0`, `max_16x16_patch_mean <= 2.0`, and `max_u8 <= 8`
4. **Layer L (Licensing & Provenance):** Strictly enforces permissive licenses (`CC0-1.0`, `CC-BY-4.0`, `MIT`, `Apache-2.0`) and 64-hex SHA-256 checksums for every mesh, texture, and HDRI.

### Target-Free Next-View Labeling (`lucidworld.factory.next_view`)
To prevent label contradictions between hidden-present and hidden-deleted scenes, valid camera actions (`move_left`, `move_right`, `move_up`, `move_closer`, etc.) are computed **strictly from the target-deleted world scaffold**—guaranteeing identical `valid_next` sets whenever two observations are visually indistinguishable.

---

## 30-Second Quickstart (Pure CPU — No Blender or GPU Needed)

```bash
pip install -e ".[dev]"

# 1. Inspect runtime backends
lucidworld info

# 2. Generate, G-V-O-L certify, and validate all 4 counterfactual bundles (A-D) on CPU
lucidworld demo --output-dir ./out/demo

# 3. Re-validate exported counterfactual contrasts fail-closed
lucidworld validate-bundles ./out/demo/records.jsonl
```

### Python API Example

```python
from pathlib import Path
from lucidworld import validate_cf_bundles
from lucidworld.factory.asset_catalog_v5 import build_synthetic_test_manifest
from lucidworld.factory.blender_scene import certify_and_export_bundle_cpu

manifest = build_synthetic_test_manifest()
records = certify_and_export_bundle_cpu(
    family_index=0,
    bundle_type="bundle_A_occ",
    output_root=Path("./out/bundle_a"),
    seed=42,
    partition="val",
    manifest=manifest,
)
rows = [r.to_dict() for r in records]
validated = validate_cf_bundles(rows)
print(f"Certified {len(rows)} cells across {len(validated)} counterfactual bundle(s).")
```

---

## Headless Blender 4.2 Cycles CUDA & Cloud Farms

For photorealistic path-traced rendering using Google Scanned Objects (`CC-BY-4.0`) + Poly Haven 2K HDRIs & PBR surfaces (`CC0-1.0`):

```bash
# Install optional Hugging Face / Modal cloud extras
pip install -e ".[hf,modal]"

# Modal cloud asset ingestion & persistent L4 Cycles CUDA render farm
modal run src/lucidworld/factory/modal_asset_ingest.py
modal run src/lucidworld/factory/modal_render_farm.py --num-families 640 --num-workers 8 --partition train

# Real-world 6DoF BOP CAD ingestion (HomebrewedDB, LINEMOD, T-LESS, YCB-Video)
modal run src/lucidworld/bop/modal_bop_ingest.py --datasets hb_lm,tless,ycbv
```

### Split Firewall & Shortcut Audits

```bash
# Enforce zero image/asset/family/scene/4-gram leakage across partitions
lucidworld audit-splits --help

# Stratified nuisance & question-only shortcut audit
lucidworld audit-nuisance --help
```

---

## Proven Across 3 Frontier VLM Architectures (Vision 100% Frozen)

LucidWorld generated the training and counterfactual evaluation data behind **LucidGemma**, **LucidQwen-9B**, and **LucidMinistral-14B**—post-trained with **LM-only LoRA + WiSE-FT** while keeping every vision encoder and projector weight bit-identically frozen:

| Model (Vision Frozen) | Architecture | T-LESS (Real Val) | Held-Out YCB-V | CF-Synth Bundles | RoboSpatial-Home | General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | `42.31% → 51.82%` (**+9.51 pp**), `U+` `-29.03 pp` | `+6.04 pp` | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B Hybrid GatedDeltaNet (`λ=1.00`) | `55.98% → 58.87%`, `U+` `-22.58 pp`, `F+ 0.00%` | `62.29% → 72.81%` (**+10.52 pp**) | `0.00% → 52.50%` (**+52.50 pp**) | `60.53% → 71.93%` (**+11.40 pp**) | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | Item `45.00% → 58.33%` (**+13.33 pp**), `F+ 0.00%` | `+2.08 pp` | `1.56% → 33.23%` (**+31.67 pp**) | `+3.95 pp` | `99 → 108/150` |

*Honest limitation:* While structured 3D occlusion grounding transferred consistently across all three architectures without modifying vision weights, free-form abstention on completely hidden objects (`hidden_abstain /24` in blinded OCID grading) remained difficult (`5→1` Gemma, `0→0` Qwen, `5→3` Ministral). Explore interactive examples, failure modes, and WiSE-FT Pareto sweeps in the **[Live 3-Family Diagnostic Lab](https://lucid-gemma.lovable.app)**.

- **Public Training Dataset:** [BlackCat1337/gemma-trace-v5-train](https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-train)
- **Public Evaluation Suite:** [BlackCat1337/gemma-trace-v5-eval](https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-eval)

---

## License & Attribution

- **LucidWorld code:** Licensed under **Apache-2.0** ([LICENSE](LICENSE)).
- **External Runtime & Datasets:** See [NOTICE](NOTICE). LucidWorld invokes Blender 4.2 LTS solely as an external CLI process (`GPL-3.0-or-later`; rendered outputs are unencumbered) and fetches third-party assets (GSO `CC-BY-4.0`, Poly Haven `CC0-1.0`, BOP datasets) on demand under their respective upstream licenses.

## Citation

```bibtex
@software{lucidworld2026,
  author       = {B143KC47},
  title        = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year         = {2026},
  url          = {https://github.com/B143KC47/lucidworld}
}
```
