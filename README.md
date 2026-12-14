<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/logo-light.svg">
  <img alt="LucidWorld" src="docs/assets/logo-light.svg" height="58">
</picture>

**Certified 3D counterfactual worlds for VLM spatial grounding and occlusion abstention.**

[Project Page](https://b143kc47.github.io/lucidworld/) ·
[Live 3-Family Lab](https://lucid-gemma.lovable.app) ·
[Models](https://huggingface.co/BlackCat1337) ·
[Datasets](https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-train) ·
[Apache-2.0](LICENSE)

**English** · [简体中文](docs/i18n/README.zh-CN.md) · [日本語](docs/i18n/README.ja.md)

</div>

<br>

VLMs hallucinate confident answers **96–100%** of the time when target objects sit behind occluders. **LucidWorld** builds paired 3D counterfactual scenes (headless **Blender 4.2 Cycles CUDA** + pure-CPU raycast proxy) and projects real **BOP 6DoF CAD** scenes—proving every label fail-closed through a 4-layer **G-V-O-L** pixel certifier.

<br>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/new_01000_sealed_walnut_crate.webp" alt="Sealed enclosure hidden O-Exact" width="100%"><br>
      <sub><b>Bundle A · Sealed</b> — <code>hidden</code> (Layer O-Exact: <code>max_u8 == 0</code>)</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/new_bundleA_open_top_crate.webp" alt="Open enclosure counterfactual" width="100%"><br>
      <sub><b>Bundle A · Open Counterfactual</b> — <code>visible</code> / <code>absent</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/new_01005_monitor_walnut_riser.webp" alt="Open-desk monitor occlusion" width="100%"><br>
      <sub><b>Bundle C · Monitor Occlusion</b> — <code>hidden</code> (Layer O-Approx)</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/new_bundleC_sliver_visible.webp" alt="Verified partial visibility sliver" width="100%"><br>
      <sub><b>Bundle C · Verified Sliver</b> — <code>&gt;=15%</code> &amp; <code>&gt;=28×28 px</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/new_bundleB_chair_yaw0.webp" alt="Chair reference frame yaw 0" width="100%"><br>
      <sub><b>Bundle B · Reference Frame (0°)</b> — subject &amp; camera frames</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/new_bundleB_chair_yaw180.webp" alt="Chair counterfactual yaw 180" width="100%"><br>
      <sub><b>Bundle B · Rotated (180°)</b> — subject flips, camera stays invariant</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/assets/old_vs_new_gallery.webp" alt="Procedural Blender 4.2 Cycles render pipeline" width="100%"><br>
  <sub>Headless Blender 4.2.3 LTS Cycles CUDA procedural scenes (GSO CC-BY-4.0 + Poly Haven CC0-1.0) · Zero LLM synthetic text.</sub>
</p>

---

## How It Works

```mermaid
flowchart LR
    A["Blender 4.2 Cycles CUDA<br/>or Pure-CPU Proxy"] --> B["4-Layer G-V-O-L<br/>Fail-Closed Certifier"]
    B --> C["Target-Free Next-View<br/>&amp; Counterfactual Bundles"]
    D["Real BOP 6DoF CAD<br/>HB · LM · T-LESS · YCB-V"] --> E["Zero-Leakage Firewall<br/>&amp; Shortcut Auditor"]
    C --> E
```

Every observation must clear four fail-closed gates (`lucidworld.factory.gvol_certifier`)—borderlines are dropped automatically:

- **G · Geometry** — yaw `>= 18°`, lateral margin `>= 0.15 m`, 1D x-IoU `<= 0.10`, `<= 25,000` tris, and synonym collision blocking (`desk_lamp` vs `lamp`, `mug` vs `cup`).
- **V · Visibility** — largest 4-connected component `>= 28×28 px` on the VLM grid (`visible_clear >= 45%`, `sliver [15%, 45%)` with RMS contrast `>= 0.14`, `hidden == 0 px`; `(0, 15%)` rejected).
- **O · Observability** — renders every hidden scene **twice** (target present vs. structurally deleted) and verifies pixel parity before and after JPEG encoding (`O-Exact: max_u8 == 0`; `O-Approx: mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8`).
- **L · Licensing** — strict permissive allowlist (`CC0-1.0`, `CC-BY-4.0`, `MIT`, `Apache-2.0`) with 64-hex SHA-256 verification.

Valid next camera moves (`lucidworld.factory.next_view`) are computed strictly on the **target-deleted** scaffold so visually identical hidden scenes never produce contradictory labels.

---

## Quickstart

Core CPU certification, bundle validation, split firewalls, and the raycast proxy require **only `numpy` and `Pillow`**—no GPU or Blender needed:

```bash
git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"

lucidworld demo --output-dir ./out/demo
lucidworld validate-bundles ./out/demo/records.jsonl
```

```python
from pathlib import Path
from lucidworld import validate_cf_bundles
from lucidworld.factory.asset_catalog_v5 import build_synthetic_test_manifest
from lucidworld.factory.blender_scene import certify_and_export_bundle_cpu

records = certify_and_export_bundle_cpu(
    family_index=0,
    bundle_type="bundle_A_occ",
    output_root=Path("./out/bundle_a"),
    seed=42,
    manifest=build_synthetic_test_manifest(),
)
validate_cf_bundles([r.to_dict() for r in records])
```

<details>
<summary><b>Cloud Blender 4.2 Cycles CUDA, BOP 6DoF Importer &amp; Leakage Audits</b></summary>

```bash
# Optional Hugging Face & Modal cloud extras
pip install -e ".[hf,modal]"

# Modal cloud asset ingestion & persistent L4 Cycles CUDA render farm
modal run src/lucidworld/factory/modal_asset_ingest.py
modal run src/lucidworld/factory/modal_render_farm.py --num-families 640 --num-workers 8 --partition train

# Real-world 6DoF BOP CAD ingestion (HomebrewedDB, LINEMOD, T-LESS, YCB-Video)
modal run src/lucidworld/bop/modal_bop_ingest.py --datasets hb_lm,tless,ycbv

# Zero-leakage split firewall, shortcut permutation audit, & 185+ CPU unit tests
lucidworld audit-splits --help
lucidworld audit-nuisance --help
pytest -q
```

</details>

---

## Results (Vision 100% Frozen)

Models post-trained on LucidWorld data using **LM-only LoRA + WiSE-FT** with every vision encoder and projector tensor verified bit-identically frozen:

| Model | Architecture | T-LESS (Real Val) | Held-Out YCB-V | CF-Synth | RoboSpatial-Home | General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | **+9.51 pp** (`U+` `-29.03 pp`) | **+6.04 pp** | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B GatedDeltaNet (`λ=1.00`) | `U+` `-22.58 pp` · `F+ 0.00%` | **+10.52 pp** | **+52.50 pp** | **+11.40 pp** | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | **+13.33 pp** item · `F+ 0.00%` | `+2.08 pp` | **+31.67 pp** | **+3.95 pp** | `99 → 108/150` |

*Open limitation:* structured 3D occlusion gains transferred across all three architectures, while free-form abstention on completely hidden objects (`hidden_abstain /24` under 3-judge blinded OpenRouter OCID grading) remained hard (`5→1` Gemma, `0→0` Qwen, `5→3` Ministral). Explore interactive cases in the **[Live 3-Family Lab](https://lucid-gemma.lovable.app)**.

---

## License & Citation

Code is licensed under **Apache-2.0** ([LICENSE](LICENSE)). External runtime & dataset boundaries (Blender 4.2 LTS CLI `GPL-3.0-or-later`, GSO `CC-BY-4.0`, Poly Haven `CC0-1.0`, BOP datasets) are documented in [NOTICE](NOTICE). Contributions welcome via [CONTRIBUTING.md](CONTRIBUTING.md).

```bibtex
@software{lucidworld2026,
  author = {B143KC47},
  title  = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year   = {2026},
  url    = {https://github.com/B143KC47/lucidworld}
}
```
