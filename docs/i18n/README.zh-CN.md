<p align="center">
  <img src="../assets/lucidworld-banner.svg" alt="LucidWorld — 面向 VLM 空间接地与遮挡拒答的可验证 3D 反事实世界引擎" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <strong>简体中文</strong> ·
  <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="https://b143kc47.github.io/lucidworld/"><img src="https://img.shields.io/badge/项目主页-GitHub%20Pages-2563EB.svg" alt="项目主页"></a>
  <a href="https://lucid-gemma.lovable.app"><img src="https://img.shields.io/badge/在线交互实验台-三家族对比-10B981.svg" alt="在线交互实验台"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/开源协议-Apache--2.0-3B82F6.svg" alt="Apache-2.0"></a>
  <a href="../../pyproject.toml"><img src="https://img.shields.io/badge/Python-3.10%2B-3776AB.svg" alt="Python 3.10+"></a>
  <a href="#30-秒极速上手纯-cpu--无需-blender-或-gpu"><img src="https://img.shields.io/badge/CPU%20单测-185%20全通过-0D9488.svg" alt="185 CPU Tests"></a>
  <a href="https://huggingface.co/BlackCat1337"><img src="https://img.shields.io/badge/Hugging%20Face-开源模型与数据集-F59E0B.svg" alt="Hugging Face"></a>
</p>

> **在真实桌面遮挡场景中，主流视觉语言模型（VLM）对“物理上完全被遮挡的物体”瞎猜作答的比例高达 96%–100%。**
>
> **LucidWorld** 从**3D 几何与像素级反事实证明**根治这一问题：它将无头 **Blender 4.2 Cycles CUDA** 写实渲染（附带零 GPU 的确定性 **CPU 光线投射代理**）、真实 **BOP 6DoF CAD** 投影引擎与**四层 Fail-Closed G-V-O-L 认证器**结合起来——在**100% 冻结视觉编码器权重**的前提下，横跨 **Gemma 4**、**Qwen 3.5**、**Ministral 3** 三大异构架构显著降低遮挡幻觉并提升空间接地能力。

---

## 为什么选择 LucidWorld？

传统 VLM 空间合成数据管线往往存在三类隐蔽缺陷：靠大模型猜出来的模糊遮挡标签、被遮挡物体的阴影/反射泄露、以及跨划分的模板或 3D 资产污染。LucidWorld 用**可数学验证的 Fail-Closed 认证链**替代启发式标注：

| 常见 VLM 合成数据的隐蔽失效 | **LucidWorld** 的 Fail-Closed 防护机制 |
| :--- | :--- |
| 边缘局部遮挡被随意标成“可见”或“隐藏” | **Layer V（可见性认证）：** 严格校验缩放至 VLM 视觉网格后的最大四连通区域 `>= 28×28 px`、局部露边（sliver）满足 `[15%, 45%)` 且亮度 RMS 对比度 `>= 0.14`，模糊区间 `(0, 15%)` 一律**拒绝**。 |
| 隐藏物体通过桌面阴影、焦散或反光“漏馅” | **Layer O（双阶段结构删除像素证明）：** 每个隐藏场景渲染两遍（目标存在 vs **从场景结构中物理删除**），在编码前原图和 JPEG 解码后双阶段校验像素差（封闭容器 `O-Exact: max_u8 == 0`；开放桌面 `O-Approx: mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8`）。 |
| 两张视觉完全相同的图出现互相矛盾的“下一步视角”标签 | **目标无关 Next-View 标注：** 严格基于“目标已删除”的 3D 支架计算合法相机动作，从构造上保证零标签矛盾。 |
| 同义指代冲突（如 `desk_lamp` vs `lamp`、`mug` vs `cup`） | **Layer G（几何与指代唯一性）：** 校验偏航角/横向边距/1D x-IoU 分离度、`<= 25,000` 三角面预算及语义同义词冲突防火墙。 |
| 训练/验证/测试集泄露或仅凭题干猜答案的捷径 | **零泄露划分防火墙 & 快捷方式审计器：** 强制 3D 网格、HDRI、感知哈希、词 4-gram 严格互斥，并做置换检验上界（`ub95`）审计。 |
| 第三方 3D 资产与图像许可证不合规 | **Layer L（许可证与溯源）：** 严格白名单（`CC0-1.0`、`CC-BY-4.0`、`MIT`、`Apache-2.0`）+ 64 位 SHA-256 校验。 |

---

## Blender 4.2 Cycles CUDA 写实反事实案例

| Bundle A · 封闭木箱（`hidden`，Layer O-Exact） | Bundle A · 开口反事实（`visible` / `absent`） | Bundle C · 显示器遮挡（`hidden`，Layer O-Approx） |
| :---: | :---: | :---: |
| ![封闭木箱](../assets/new_01000_sealed_walnut_crate.webp) | ![开口木箱反事实](../assets/new_bundleA_open_top_crate.webp) | ![显示器遮挡](../assets/new_01005_monitor_walnut_riser.webp) |

| Bundle C · 认证局部露边（`>=15%` 且 `>=28×28px`） | Bundle B · 参考系原位（`yaw = 0°`） | Bundle B · 180° 旋转反事实（`yaw = 180°`） |
| :---: | :---: | :---: |
| ![认证局部露边](../assets/new_bundleC_sliver_visible.webp) | ![椅子朝向 A](../assets/new_bundleB_chair_yaw0.webp) | ![椅子朝向 B](../assets/new_bundleB_chair_yaw180.webp) |

<p align="center">
  <img src="../assets/old_vs_new_gallery.webp" alt="LucidWorld 程序化 Blender Cycles 渲染管线" width="90%">
</p>

---

## 系统架构

```mermaid
flowchart LR
    subgraph A["Engine A · lucidworld.factory"]
        A1["PBR 资产目录<br/>GSO + Poly Haven"] --> A2["3D 场景构建<br/>Blender 4.2 Cycles CUDA<br/>或纯 CPU 光线代理"]
        A2 --> A3["四层 G-V-O-L 认证器<br/>几何 · 可见性<br/>结构删除像素证明 · 许可"]
        A3 --> A4["目标无关 Next-View<br/>与反事实问答生成"]
    end

    subgraph B["Engine B · lucidworld.bop"]
        B1["真实世界 6DoF CAD<br/>HB · LM · T-LESS · YCB-V"] --> B2["多视角真实遮挡<br/>与定向锚点 T3 投影"]
    end

    subgraph C["审计防火墙 · lucidworld.audit"]
        C1["validate_cf_bundles<br/>置乱前 A-D 反事实校验"]
        C2["verify_splits<br/>哈希 · 资产 · 4-Gram 互斥"]
        C3["nuisance_audit<br/>快捷方式置换检验"]
    end

    A4 --> C1
    B2 --> C2
    C1 --> C2 --> C3 --> D["可验证 VLM 数据集<br/>与冻视觉后训练"]
```

核心 CPU 流程**仅依赖 `numpy` 与 `Pillow`**——无需 PyTorch、无需 GPU、也无需安装 Blender，即可运行完整 G-V-O-L 认证、零泄露划分审计、反事实 Bundle 校验以及 CPU 代理演示。

---

## 30 秒极速上手（纯 CPU — 无需 Blender 或 GPU）

```bash
git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"

# 1. 查看版本与已安装的运行时后端
lucidworld info

# 2. 在纯 CPU 上生成、完成四层 G-V-O-L 认证并校验全套 A-D 反事实 Bundle
lucidworld demo --output-dir ./out/demo

# 3. 独立复验导出的反事实对照记录（Fail-Closed）
lucidworld validate-bundles ./out/demo/records.jsonl
```

### Python API 示例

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
print(f"已通过 G-V-O-L 认证 {len(rows)} 个单元，覆盖 {len(validated)} 组反事实 Bundle。")
```

---

## 无头 Blender 4.2 Cycles CUDA 与云端渲染农场

如需使用 Google Scanned Objects（`CC-BY-4.0`）与 Poly Haven 2K HDRI/PBR 材质（`CC0-1.0`）进行分布式光线追踪渲染：

```bash
# 安装可选的 Hugging Face 与 Modal 云端扩展
pip install -e ".[hf,modal]"

# Modal 云端资产拉取与持久化 L4 Cycles CUDA 渲染农场
modal run src/lucidworld/factory/modal_asset_ingest.py
modal run src/lucidworld/factory/modal_render_farm.py --num-families 640 --num-workers 8 --partition train

# 真实世界 6DoF BOP CAD 数据导入（HomebrewedDB / LINEMOD / T-LESS / YCB-Video）
modal run src/lucidworld/bop/modal_bop_ingest.py --datasets hb_lm,tless,ycbv
```

---

## 横跨三大前沿 VLM 架构实测（视觉编码器 100% 冻结）

基于 LucidWorld 生成的认证数据，我们在 **Gemma 4**、**Qwen 3.5**、**Ministral 3** 上采用**纯语言侧 LoRA + WiSE-FT**（所有视觉编码器与投影层权重逐比特冻结）完成实测验证：

| 模型（视觉 100% 冻结） | 架构 | T-LESS（真实桌面） | 留出 YCB-V | CF-Synth 反事实 | RoboSpatial-Home | 通用能力 General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | `42.31% → 51.82%` (**+9.51 pp**)，`U+` `-29.03 pp` | `+6.04 pp` | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B 混合 GatedDeltaNet (`λ=1.00`) | `55.98% → 58.87%`，`U+` `-22.58 pp`，`F+ 0.00%` | `62.29% → 72.81%` (**+10.52 pp**) | `0.00% → 52.50%` (**+52.50 pp**) | `60.53% → 71.93%` (**+11.40 pp**) | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | Item `45.00% → 58.33%` (**+13.33 pp**)，`F+ 0.00%` | `+2.08 pp` | `1.56% → 33.23%` (**+31.67 pp**) | `+3.95 pp` | `99 → 108/150` |

> **诚实局限性披露：** 虽然结构化 3D 遮挡接地增益在冻视觉条件下稳定迁移至三大架构，但面对完全隐藏物体的**自由文本拒答**（3 裁判盲评 OpenRouter OCID 中的 24 题 `hidden_abstain`）依然极具挑战（Gemma `5→1`、Qwen `0→0`、Ministral `5→3`）。欢迎在 **[在线三家族交互诊断实验台](https://lucid-gemma.lovable.app)** 中亲自体验案例对比与 WiSE-FT 帕累托曲线。

---

## 开源生态与关联资源

| 资源 | 链接 |
| :--- | :--- |
| **项目主页（GitHub Pages）** | https://b143kc47.github.io/lucidworld/ |
| **在线三家族交互诊断实验台** | https://lucid-gemma.lovable.app |
| **认证训练数据集（HF）** | https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-train |
| **反事实评测套件（HF）** | https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-eval |
| **后训练配方与复现仓库** | https://github.com/B143KC47/halo |

---

## 许可协议与引用

- **LucidWorld 代码**：遵循 **Apache-2.0** 协议（见 [LICENSE](../../LICENSE)）。
- **外部渲染器与第三方资产边界**：见 [NOTICE](../../NOTICE)。Blender 4.2 LTS（`GPL-3.0-or-later`）仅作为外部 CLI 进程调用（渲染输出不受 GPL 传染）；第三方资产（GSO `CC-BY-4.0`、Poly Haven `CC0-1.0`、BOP 数据集）按需从上游拉取并遵循其原许可协议。

```bibtex
@software{lucidworld2026,
  author       = {B143KC47},
  title        = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year         = {2026},
  url          = {https://github.com/B143KC47/lucidworld}
}
```
