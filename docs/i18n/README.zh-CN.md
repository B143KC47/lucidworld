<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/logo-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/logo-light.svg">
  <img alt="LucidWorld" src="../assets/logo-light.svg" height="58">
</picture>

**面向 VLM 空间接地与遮挡拒答的可验证 3D 反事实世界引擎。**

[项目主页](https://b143kc47.github.io/lucidworld/) ·
[在线三家族实验台](https://lucid-gemma.lovable.app) ·
[开源模型](https://huggingface.co/BlackCat1337) ·
[数据集](https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-train) ·
[Apache-2.0](../../LICENSE)

[English](../../README.md) · **简体中文** · [日本語](README.ja.md)

</div>

<br>

当目标物体物理上被遮挡时，主流 VLM 有 **96%–100%** 的概率瞎猜作答。**LucidWorld** 结合无头 **Blender 4.2 Cycles CUDA**（附纯 CPU 光线代理）与真实 **BOP 6DoF CAD** 投影，通过四层 Fail-Closed **G-V-O-L** 像素认证器对每个反事实样本做形式化证明。

<br>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/new_01000_sealed_walnut_crate.webp" alt="封闭木箱隐藏 O-Exact" width="100%"><br>
      <sub><b>Bundle A · 封闭容器</b> — <code>hidden</code>（Layer O-Exact: <code>max_u8 == 0</code>）</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/new_bundleA_open_top_crate.webp" alt="开口木箱反事实" width="100%"><br>
      <sub><b>Bundle A · 开口反事实</b> — <code>visible</code> / <code>absent</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/new_01005_monitor_walnut_riser.webp" alt="显示器开放桌面遮挡" width="100%"><br>
      <sub><b>Bundle C · 显示器遮挡</b> — <code>hidden</code>（Layer O-Approx）</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/new_bundleC_sliver_visible.webp" alt="认证局部露边" width="100%"><br>
      <sub><b>Bundle C · 认证局部露边</b> — <code>&gt;=15%</code> 且 <code>&gt;=28×28 px</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/new_bundleB_chair_yaw0.webp" alt="椅子参考系 0 度" width="100%"><br>
      <sub><b>Bundle B · 参考系原位（0°）</b> — 主体视角与相机视角对照</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/new_bundleB_chair_yaw180.webp" alt="椅子反事实 180 度" width="100%"><br>
      <sub><b>Bundle B · 旋转反事实（180°）</b> — 主体视角翻转、相机视角不变</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="../assets/old_vs_new_gallery.webp" alt="程序化 Blender 4.2 Cycles 渲染管线" width="100%"><br>
  <sub>无头 Blender 4.2.3 LTS Cycles CUDA 写实管线（GSO CC-BY-4.0 + Poly Haven CC0-1.0）· 零 LLM 合成文本。</sub>
</p>

---

## 核心机制

```mermaid
flowchart LR
    A["Blender 4.2 Cycles CUDA<br/>或纯 CPU 光线代理"] --> B["四层 G-V-O-L<br/>Fail-Closed 认证器"]
    B --> C["目标无关 Next-View<br/>与反事实 Bundle"]
    D["真实 BOP 6DoF CAD<br/>HB · LM · T-LESS · YCB-V"] --> E["零泄露划分防火墙<br/>与快捷方式审计器"]
    C --> E
```

每个观测样本必须通过四层 Fail-Closed 门槛（`lucidworld.factory.gvol_certifier`），边界模糊样本自动丢弃：

- **G · 几何与唯一性** — 偏航角 `>= 18°`、横向净空 `>= 0.15 m`、1D x-IoU `<= 0.10`、三角面 `<= 25,000`，拦截同义指代冲突（如 `desk_lamp` vs `lamp`、`mug` vs `cup`）。
- **V · 可见性** — 校验缩放至 VLM 视觉网格后的最大四连通块 `>= 28×28 px`（`visible_clear >= 45%`，局部露边 `[15%, 45%)` 且 RMS 对比度 `>= 0.14`，`hidden == 0 px`；`(0, 15%)` 一律拒绝）。
- **O · 可观测性** — 对隐藏场景渲染**两遍**（目标存在 vs 物理删除），在编码前与 JPEG 解码后双阶段约束像素差（`O-Exact: max_u8 == 0`；`O-Approx: mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8`）。
- **L · 许可与溯源** — 仅放行 `CC0-1.0` / `CC-BY-4.0` / `MIT` / `Apache-2.0` 资产并校验 64 位 SHA-256。

合法下一步相机动作（`lucidworld.factory.next_view`）严格基于**目标已删除**的 3D 支架计算，确保视觉相同的隐藏图像绝不出现矛盾标签。

---

## 快速开始

核心认证、反事实校验、划分防火墙与 CPU 光线代理**仅依赖 `numpy` 与 `Pillow`**，无需 GPU 或 Blender：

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
<summary><b>云端 Blender 4.2 Cycles CUDA、BOP 6DoF 导入与零泄露审计命令</b></summary>

```bash
# 安装可选的 Hugging Face 与 Modal 云端扩展
pip install -e ".[hf,modal]"

# Modal 云端资产拉取与 L4 Cycles CUDA 渲染农场
modal run src/lucidworld/factory/modal_asset_ingest.py
modal run src/lucidworld/factory/modal_render_farm.py --num-families 640 --num-workers 8 --partition train

# 真实世界 6DoF BOP CAD 导入（HomebrewedDB / LINEMOD / T-LESS / YCB-Video）
modal run src/lucidworld/bop/modal_bop_ingest.py --datasets hb_lm,tless,ycbv

# 零泄露划分防火墙、快捷方式置换审计与 185+ 项 CPU 单测
lucidworld audit-splits --help
lucidworld audit-nuisance --help
pytest -q
```

</details>

---

## 三架构实测（视觉编码器 100% 冻结）

基于 LucidWorld 数据采用 **纯语言侧 LoRA + WiSE-FT**（所有视觉与投影权重逐比特冻结）：

| 模型 | 架构 | T-LESS（真实桌面） | 留出 YCB-V | CF-Synth | RoboSpatial-Home | General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | **+9.51 pp** (`U+` `-29.03 pp`) | **+6.04 pp** | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B GatedDeltaNet (`λ=1.00`) | `U+` `-22.58 pp` · `F+ 0.00%` | **+10.52 pp** | **+52.50 pp** | **+11.40 pp** | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | **+13.33 pp** item · `F+ 0.00%` | `+2.08 pp` | **+31.67 pp** | **+3.95 pp** | `99 → 108/150` |

*诚实局限性：* 结构化 3D 遮挡增益在三大架构上均稳定迁移，但完全隐藏物体的自由文本拒答（OpenRouter 3 裁判盲评 OCID 中的 24 题 `hidden_abstain`）仍具挑战（Gemma `5→1`、Qwen `0→0`、Ministral `5→3`）。详见 **[在线三家族交互实验台](https://lucid-gemma.lovable.app)**。

---

## 协议与引用

代码采用 **Apache-2.0**（[LICENSE](../../LICENSE)），外部渲染器与第三方资产边界见 [NOTICE](../../NOTICE)，欢迎通过 [CONTRIBUTING.md](../../CONTRIBUTING.md) 参与贡献。

```bibtex
@software{lucidworld2026,
  author = {B143KC47},
  title  = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year   = {2026},
  url    = {https://github.com/B143KC47/lucidworld}
}
```
