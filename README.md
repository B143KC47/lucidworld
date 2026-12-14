<p align="center">
  <img src="docs/assets/lucidworld-banner.svg" alt="LucidWorld — Certified 3D Counterfactual World Engine" width="100%">
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="docs/i18n/README.zh-CN.md">简体中文</a> ·
  <a href="docs/i18n/README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="https://b143kc47.github.io/lucidworld/"><img src="https://img.shields.io/badge/Project%20Page-GitHub%20Pages-2563EB.svg" alt="Project Page"></a>
  <a href="https://lucid-gemma.lovable.app"><img src="https://img.shields.io/badge/Live%20Lab-3--Family%20Interactive%20Demo-10B981.svg" alt="Interactive 3-Family Lab"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-3B82F6.svg" alt="License: Apache-2.0"></a>
  <a href="pyproject.toml"><img src="https://img.shields.io/badge/Python-3.10%2B-3776AB.svg" alt="Python 3.10+"></a>
  <a href="#30-second-quickstart-pure-cpu--no-blender-or-gpu-needed"><img src="https://img.shields.io/badge/CPU%20Tests-185%20Passed-0D9488.svg" alt="185 CPU Tests Passed"></a>
  <a href="https://huggingface.co/BlackCat1337"><img src="https://img.shields.io/badge/Hugging%20Face-Models%20%26%20Datasets-F59E0B.svg" alt="Hugging Face Models and Datasets"></a>
</p>

> **Most Vision-Language Models hallucinate confident answers about objects that are physically hidden behind occluders—96% to 100% of the time on real-world tabletop scenes.**
>
> **LucidWorld** fixes this at the **3D geometry & pixel-proof level**: a deterministic, fail-closed counterfactual world engine that pairs headless **Blender 4.2 Cycles CUDA** (plus a fast pure-CPU raycast proxy) with real **BOP 6DoF CAD** projections and a **4-layer G-V-O-L certifier**—cutting occlusion hallucination across **Gemma 4**, **Qwen 3.5**, and **Ministral 3** while keeping every vision encoder weight **100% frozen**.

---

## Why LucidWorld?

Synthetic VLM spatial pipelines frequently fail silently due to LLM-guessed labels, faint shadow/reflection leaks around hidden targets, and template or mesh leakage across splits. LucidWorld replaces heuristic generation with fail-closed geometric verification:

| Failure Mode in Typical VLM Synthetic Data | How **LucidWorld** Prevents It |
| :--- | :--- |
| Ambiguous partial occlusions mislabeled as visible/hidden | **Layer V (Visibility):** Enforces `>= 28x28 px` largest 4-connected component on the resized VLM grid, RMS luminance contrast `>= 0.14` for slivers, and fail-closed rejection of `(0, 15%)` borderlines. |
| Hidden target leaks via shadows, caustics, or desk reflections | **Layer O (Dual-Stage Deletion Proof):** Renders every hidden scene twice (target present vs. **structurally deleted**) and bounds pixel diff on **both** pre-encode beauty RGB and decoded JPEG (`O-Exact: max_u8 == 0`; `O-Approx: mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8`). |
| Contradictory next-view labels across visually identical frames | **Target-Free Next-View Labeling:** Computes valid camera moves strictly from the target-deleted scaffold ("Zero Contradiction by Construction"). |
| Synonym ambiguity (`desk_lamp` vs `lamp`, `mug` vs `cup`) | **Layer G (Geometry & Referent Uniqueness):** Enforces yaw/lateral/x-IoU separation, `<= 25,000` tri budget, and semantic synonym collision checks. |
| Train/val/test contamination & question-only shortcuts | **Zero-Leakage Firewall & Nuisance Auditor:** Enforces disjoint meshes, HDRIs, image hashes, word 4-grams, and permutation-tested shortcut bounds (`ub95`). |
| Unaudited third-party mesh/image licenses | **Layer L (Licensing):** Fail-closed allowlist (`CC0-1.0`, `CC-BY-4.0`, `MIT`, `Apache-2.0`) + 64-hex SHA-256 checksums. |

---

## Photoreal Counterfactual Bundles (Blender 4.2 Cycles CUDA)

| Bundle A · Sealed Enclosure (`hidden`, Layer O-Exact) | Bundle A · Open Counterfactual (`visible` / `absent`) | Bundle C · Monitor Occlusion (`hidden`, Layer O-Approx) |
| :---: | :---: | :---: |
| ![Sealed Walnut Crate](docs/assets/new_01000_sealed_walnut_crate.webp) | ![Open Crate Counterfactual](docs/assets/new_bundleA_open_top_crate.webp) | ![Monitor Occlusion](docs/assets/new_01005_monitor_walnut_riser.webp) |

| Bundle C · Verified Sliver (`>=15%` & `>=28x28px`) | Bundle B · Reference Frame (`yaw = 0°`) | Bundle B · Rotated Counterfactual (`yaw = 180°`) |
| :---: | :---: | :---: |
| ![Verified Partial Sliver](docs/assets/new_bundleC_sliver_visible.webp) | ![Chair Orientation A](docs/assets/new_bundleB_chair_yaw0.webp) | ![Chair Orientation B](docs/assets/new_bundleB_chair_yaw180.webp) |

<p align="center">
  <img src="docs/assets/old_vs_new_gallery.webp" alt="LucidWorld Procedural Blender Cycles Pipeline" width="90%">
</p>

---

## Architecture

```mermaid
flowchart LR
    subgraph A["Engine A · lucidworld.factory"]
        A1["PBR Catalog<br/>GSO + Poly Haven"] --> A2["Scene Builder<br/>Blender 4.2 Cycles CUDA<br/>or Pure-CPU Proxy"]
        A2 --> A3["4-Layer G-V-O-L Certifier<br/>Geometry · Visibility<br/>Deletion Pixel Proof · License"]
        A3 --> A4["Target-Free Next-View<br/>& Counterfactual Phrasing"]
    end

    subgraph B["Engine B · lucidworld.bop"]
        B1["Real 6DoF CAD<br/>HB · LM · T-LESS · YCB-V"] --> B2["Multi-View Occlusion<br/>& Directed-Anchor T3"]
    end

    subgraph C["Audit Firewall · lucidworld.audit"]
        C1["validate_cf_bundles<br/>Pre-Permutation A-D"]
        C2["verify_splits<br/>Hash · Asset · 4-Gram"]
        C3["nuisance_audit<br/>Shortcut Permutation Test"]
    end

    A4 --> C1
    B2 --> C2
    C1 --> C2 --> C3 --> D["Certified VLM Datasets<br/>& Frozen-Vision Post-Training"]
```

Core CPU workflows require **only `numpy` and `Pillow`**—zero PyTorch, zero GPU, and zero Blender installation needed to run certification, split audits, bundle validation, and the CPU proxy demo.

```text
src/lucidworld/
├── cli.py          # Unified CLI: `info`, `demo`, `validate-bundles`, `audit-splits`, `audit-nuisance`
├── factory/        # Engine A: Blender 4.2 Cycles + CPU raycast proxy, G-V-O-L, next-view, Modal/Colab farms
├── bop/            # Engine B: Real-world 6DoF BOP CAD projection importer (HB, LM, T-LESS, YCB-V)
└── audit/          # Pre-permutation CF bundle validator (A-D), zero-leakage split firewall, nuisance auditor
```

---

## 30-Second Quickstart (Pure CPU — No Blender or GPU Needed)

```bash
git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"

# 1. Inspect runtime backends & optional dependencies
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
# Zero image/asset/family/scene/4-gram leakage firewall across partitions
lucidworld audit-splits --help

# Stratified nuisance & question-only shortcut auditor
lucidworld audit-nuisance --help
```

---

## Proven Across 3 Frontier VLM Architectures (Vision 100% Frozen)

LucidWorld generated the certified 3D counterfactual training and evaluation data behind **LucidGemma**, **LucidQwen-9B**, and **LucidMinistral-14B**—post-trained with **LM-only LoRA + WiSE-FT** while keeping every vision encoder and projector weight bit-identically frozen:

| Model (Vision Frozen) | Architecture | T-LESS (Real Val) | Held-Out YCB-V | CF-Synth Bundles | RoboSpatial-Home | General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | `42.31% → 51.82%` (**+9.51 pp**), `U+` `-29.03 pp` | `+6.04 pp` | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B Hybrid GatedDeltaNet (`λ=1.00`) | `55.98% → 58.87%`, `U+` `-22.58 pp`, `F+ 0.00%` | `62.29% → 72.81%` (**+10.52 pp**) | `0.00% → 52.50%` (**+52.50 pp**) | `60.53% → 71.93%` (**+11.40 pp**) | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | Item `45.00% → 58.33%` (**+13.33 pp**), `F+ 0.00%` | `+2.08 pp` | `1.56% → 33.23%` (**+31.67 pp**) | `+3.95 pp` | `99 → 108/150` |

> **Honest open limitation:** While structured 3D occlusion grounding transferred consistently across all three architectures with zero vision-weight edits, free-form abstention on completely hidden objects (`hidden_abstain /24` in 3-judge blinded OpenRouter OCID grading) remained difficult (`5→1` Gemma, `0→0` Qwen, `5→3` Ministral). Explore interactive cases, failure modes, and WiSE-FT Pareto sweeps in the **[Live 3-Family Diagnostic Lab](https://lucid-gemma.lovable.app)**.

---

## Ecosystem & Companion Resources

| Resource | Link |
| :--- | :--- |
| **Project Website (GitHub Pages)** | https://b143kc47.github.io/lucidworld/ |
| **Live 3-Family Interactive Diagnostic Lab** | https://lucid-gemma.lovable.app |
| **Certified Training Dataset (HF)** | https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-train |
| **Counterfactual Evaluation Suite (HF)** | https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-eval |
| **Post-Training Recipes & Repro Repo** | https://github.com/B143KC47/halo |

---

## Roadmap

- [x] Standalone `lucidworld` Python package (`numpy` + `Pillow` core, 185 passing CPU unit tests)
- [x] Zero-GPU CPU counterfactual proxy + `lucidworld demo` CLI for Bundles A–D
- [x] 4-layer G-V-O-L certifier, target-free next-view labeling, BOP 6DoF CAD importer, & split/shortcut firewall
- [ ] Local Docker recipe for reproducible headless Blender 4.2.3 LTS CUDA workers
- [ ] Multi-step active-perception episode generator (3+ camera moves & interactive gym wrapper)
- [ ] Free-form natural-language occlusion-abstention data templates (addressing `hidden_abstain` transfer)

---

## Contributing, License & Citation

Contributions are welcome—see [CONTRIBUTING.md](CONTRIBUTING.md).

- **LucidWorld code:** Apache-2.0 ([LICENSE](LICENSE)).
- **External Runtime & Datasets:** See [NOTICE](NOTICE). Blender 4.2 LTS (`GPL-3.0-or-later`) is invoked solely as an external CLI process (rendered outputs are unencumbered); third-party assets (GSO `CC-BY-4.0`, Poly Haven `CC0-1.0`, BOP datasets) are fetched on demand under their upstream licenses.

```bibtex
@software{lucidworld2026,
  author       = {B143KC47},
  title        = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year         = {2026},
  url          = {https://github.com/B143KC47/lucidworld}
}
```
