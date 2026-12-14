<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/logo-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/logo-light.svg">
  <img alt="LucidWorld" src="../assets/logo-light.svg" height="58">
</picture>

**VLM 空間グラウンディングと遮蔽棄権のための検証済み 3D 反事実ワールドエンジン。**

[プロジェクトサイト](https://b143kc47.github.io/lucidworld/) ·
[ライブ診断ラボ](https://lucid-gemma.lovable.app) ·
[モデル](https://huggingface.co/BlackCat1337) ·
[データセット](https://huggingface.co/datasets/BlackCat1337/gemma-trace-v5-train) ·
[Apache-2.0](../../LICENSE)

[English](../../README.md) · [简体中文](README.zh-CN.md) · **日本語**

</div>

<br>

対象物が物理的に遮蔽されている場合、既存の VLM は **96–100%** の割合でハルシネーションを起こします。**LucidWorld** はヘッドレス **Blender 4.2 Cycles CUDA**（および純 CPU レイキャストプロキシ）と実世界 **BOP 6DoF CAD** 投影を統合し、4 層フェイルクローズド **G-V-O-L** ピクセル検証器ですべてのラベルを厳密に証明します。

<br>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/new_01000_sealed_walnut_crate.webp" alt="密閉木箱の完全遮蔽" width="100%"><br>
      <sub><b>Bundle A · 密閉容器</b> — <code>hidden</code>（Layer O-Exact: <code>max_u8 == 0</code>）</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/new_bundleA_open_top_crate.webp" alt="開放木箱の反事実" width="100%"><br>
      <sub><b>Bundle A · 開放反事実</b> — <code>visible</code> / <code>absent</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/new_01005_monitor_walnut_riser.webp" alt="モニター背後への遮蔽" width="100%"><br>
      <sub><b>Bundle C · モニター遮蔽</b> — <code>hidden</code>（Layer O-Approx）</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/new_bundleC_sliver_visible.webp" alt="検証済み部分露出" width="100%"><br>
      <sub><b>Bundle C · 検証済み部分露出</b> — <code>&gt;=15%</code> かつ <code>&gt;=28×28 px</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="../assets/new_bundleB_chair_yaw0.webp" alt="基準向き 0 度" width="100%"><br>
      <sub><b>Bundle B · 基準フレーム（0°）</b> — オブジェクト基準・カメラ基準</sub>
    </td>
    <td width="50%" align="center">
      <img src="../assets/new_bundleB_chair_yaw180.webp" alt="回転反事実 180 度" width="100%"><br>
      <sub><b>Bundle B · 回転反事実（180°）</b> — 主体基準は反転、カメラ基準は不変</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="../assets/old_vs_new_gallery.webp" alt="Blender 4.2 Cycles レンダリングパイプライン" width="100%"><br>
  <sub>ヘッドレス Blender 4.2.3 LTS Cycles CUDA（GSO CC-BY-4.0 + Poly Haven CC0-1.0）· LLM 合成テキスト不使用。</sub>
</p>

---

## 仕組み

```mermaid
flowchart LR
    A["Blender 4.2 Cycles CUDA<br/>または純 CPU プロキシ"] --> B["4層 G-V-O-L<br/>フェイルクローズド検証器"]
    B --> C["ターゲット非依存 Next-View<br/>&amp; 反事実バンドル"]
    D["実世界 BOP 6DoF CAD<br/>HB · LM · T-LESS · YCB-V"] --> E["ゼロリーク・ファイアウォール<br/>&amp; ショートカット監査"]
    C --> E
```

すべての観測は 4 層のフェイルクローズド検証（`lucidworld.factory.gvol_certifier`）を通過する必要があります：

- **G · 幾何** — ヨー角 `>= 18°`、水平マージン `>= 0.15 m`、1D x-IoU `<= 0.10`、`<= 25,000` 三角面、同義語衝突チェック（`desk_lamp` vs `lamp`、`mug` vs `cup`）。
- **V · 可視性** — リサイズ後の最大 4 連結成分 `>= 28×28 px`（`visible_clear >= 45%`、`sliver [15%, 45%)` かつ RMS コントラスト `>= 0.14`、`hidden == 0 px`、`(0, 15%)` は棄却）。
- **O · 可観測性** — 隠蔽シーンを対象あり／構造削除の **2 回** レンダリングし、JPEG エンコード前後でピクセル差を検証（`O-Exact: max_u8 == 0`、`O-Approx: mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8`）。
- **L · ライセンス** — 許容ライセンス（`CC0-1.0` / `CC-BY-4.0` / `MIT` / `Apache-2.0`）および 64 桁 SHA-256 を強制。

---

## クイックスタート

中核検証・バンドル検証・分割ファイアウォール・CPU プロキシは **`numpy` と `Pillow` のみ** で動作します（GPU・Blender 不要）：

```bash
git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"

lucidworld demo --output-dir ./out/demo
lucidworld validate-bundles ./out/demo/records.jsonl
```

<details>
<summary><b>クラウド Blender 4.2 Cycles CUDA・BOP 6DoF 導入・監査 CLI</b></summary>

```bash
pip install -e ".[hf,modal]"

modal run src/lucidworld/factory/modal_asset_ingest.py
modal run src/lucidworld/factory/modal_render_farm.py --num-families 640 --num-workers 8 --partition train
modal run src/lucidworld/bop/modal_bop_ingest.py --datasets hb_lm,tless,ycbv

lucidworld audit-splits --help
lucidworld audit-nuisance --help
pytest -q
```

</details>

---

## 実証結果（ビジョン重み 100% 凍結）

すべてのビジョンエンコーダとプロジェクタをビット単位で凍結し、**LM-only LoRA + WiSE-FT** で学習した結果：

| モデル | アーキテクチャ | T-LESS（実写検証） | 未知 YCB-V | CF-Synth | RoboSpatial-Home | General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | **+9.51 pp** (`U+` `-29.03 pp`) | **+6.04 pp** | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B GatedDeltaNet (`λ=1.00`) | `U+` `-22.58 pp` · `F+ 0.00%` | **+10.52 pp** | **+52.50 pp** | **+11.40 pp** | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | **+13.33 pp** item · `F+ 0.00%` | `+2.08 pp` | **+31.67 pp** | **+3.95 pp** | `99 → 108/150` |

*既知の制約：* 構造化 3D 遮蔽グラウンディングは 3 系統すべてに転移しましたが、完全遮蔽物体への自由記述棄権（OpenRouter 3 審査モデルによる OCID `hidden_abstain /24`）は依然として困難です（Gemma `5→1`、Qwen `0→0`、Ministral `5→3`）。詳細は **[ライブ診断ラボ](https://lucid-gemma.lovable.app)** をご覧ください。

---

## ライセンスと引用

コードは **Apache-2.0**（[LICENSE](../../LICENSE)）、外部ランタイムとデータセットのライセンス境界は [NOTICE](../../NOTICE) に記載しています。

```bibtex
@software{lucidworld2026,
  author = {B143KC47},
  title  = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year   = {2026},
  url    = {https://github.com/B143KC47/lucidworld}
}
```
