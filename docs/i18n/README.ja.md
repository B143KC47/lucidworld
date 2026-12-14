<p align="center">
  <img src="../assets/lucidworld-banner.svg" alt="LucidWorld — VLM空間グラウンディングと遮蔽棄権のための検証済み3D反事実ワールドエンジン" width="100%">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <strong>日本語</strong>
</p>

<p align="center">
  <a href="https://b143kc47.github.io/lucidworld/"><img src="https://img.shields.io/badge/プロジェクトサイト-GitHub%20Pages-2563EB.svg" alt="Project Page"></a>
  <a href="https://lucid-gemma.lovable.app"><img src="https://img.shields.io/badge/ライブ診断ラボ-3アーキテクチャ比較-10B981.svg" alt="Live Lab"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/ライセンス-Apache--2.0-3B82F6.svg" alt="Apache-2.0"></a>
  <a href="../../pyproject.toml"><img src="https://img.shields.io/badge/Python-3.10%2B-3776AB.svg" alt="Python 3.10+"></a>
  <a href="#30秒クイックスタートcpuのみblender・gpu不要"><img src="https://img.shields.io/badge/CPUテスト-185%20全件通過-0D9488.svg" alt="185 CPU Tests"></a>
  <a href="https://huggingface.co/BlackCat1337"><img src="https://img.shields.io/badge/Hugging%20Face-モデル・データセット-F59E0B.svg" alt="Hugging Face"></a>
</p>

> **既存の視覚言語モデル（VLM）は、物理的に遮蔽された物体について自信満々にハルシネーション（推測回答）を起こします——実世界の卓上シーンではその割合が 96%〜100% に達します。**
>
> **LucidWorld** は、ヘッドレス **Blender 4.2 Cycles CUDA** レンダリング（およびゼロ GPU の決定論的 **CPU レイキャストプロキシ**）、実世界 **BOP 6DoF CAD** 投影、そして **4層フェイルクローズド G-V-O-L 検証器** を統合した 3D 反事実ワールドエンジンです。ビジョンエンコーダの重みを **100% 凍結したまま**、**Gemma 4**・**Qwen 3.5**・**Ministral 3** の 3 系統すべてで遮蔽ハルシネーションを大幅に削減しました。

---

## なぜ LucidWorld なのか？

従来の VLM 向け合成空間データ生成では、LLM による曖昧なラベル推定、隠れた物体の影・反射リーク、データ分割間のメッシュ／テンプレート混入が見過ごされがちです。LucidWorld はこれらを幾何学的・ピクセルレベルの厳格な検証で排除します：

| 従来の合成 VLM データにおける課題 | **LucidWorld** のフェイルクローズド対策 |
| :--- | :--- |
| わずかに見えている境界ケースの誤ラベリング | **Layer V（可視性検証）：** リサイズ後の VLM グリッド上で最大 4 連結成分 `>= 28×28 px`、部分露出（sliver）は `[15%, 45%)` かつ輝度 RMS コントラスト `>= 0.14` を必須とし、`(0, 15%)` の曖昧領域は自動棄却。 |
| 隠れた物体の影・コースティクス・机面反射による情報リーク | **Layer O（二段階構造削除ピクセル証明）：** 対象あり／**構造的に削除** の 2 パスをレンダリングし、エンコード前と JPEG デコード後の両段階で差分上限を検証（密閉容器 `O-Exact: max_u8 == 0`、開放机面 `O-Approx: mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8`）。 |
| 視覚的に同一の 2 枚で次視点ラベルが矛盾 | **ターゲット非依存 Next-View ラベリング：** 対象削除後の 3D スキャフォールドのみから有効なカメラ移動を計算し、構造的に矛盾ゼロを保証。 |
| 同義語による参照対象の曖昧さ（`desk_lamp` vs `lamp` 等） | **Layer G（幾何・参照一意性）：** ヨー角・水平マージン・1D x-IoU 分離、`<= 25,000` 三角面上限、同義語衝突チェックを強制。 |
| 分割間リークおよび質問文のみのショートカット学習 | **ゼロリーク・ファイアウォール & ショートカット監査：** メッシュ・HDRI・知覚ハッシュ・4-gram の完全分離と置換検定（`ub95`）を実施。 |
| サードパーティ 3D アセットのライセンス不整合 | **Layer L（ライセンス検証）：** 許容ライセンス（`CC0-1.0` / `CC-BY-4.0` / `MIT` / `Apache-2.0`）と 64 桁 SHA-256 を厳格検証。 |

---

## フォトリアル反事実バンドル（Blender 4.2 Cycles CUDA）

| Bundle A · 密閉木箱（`hidden`, Layer O-Exact） | Bundle A · 開放反事実（`visible` / `absent`） | Bundle C · モニター遮蔽（`hidden`, Layer O-Approx） |
| :---: | :---: | :---: |
| ![密閉木箱](../assets/new_01000_sealed_walnut_crate.webp) | ![開放木箱](../assets/new_bundleA_open_top_crate.webp) | ![モニター遮蔽](../assets/new_01005_monitor_walnut_riser.webp) |

| Bundle C · 検証済み部分露出（`>=15%` & `>=28×28px`） | Bundle B · 基準フレーム（`yaw = 0°`） | Bundle B · 180° 回転反事実（`yaw = 180°`） |
| :---: | :---: | :---: |
| ![検証済み部分露出](../assets/new_bundleC_sliver_visible.webp) | ![椅子の向き A](../assets/new_bundleB_chair_yaw0.webp) | ![椅子の向き B](../assets/new_bundleB_chair_yaw180.webp) |

<p align="center">
  <img src="../assets/old_vs_new_gallery.webp" alt="LucidWorld Blender Cycles パイプライン" width="90%">
</p>

---

## 30秒クイックスタート（CPUのみ・Blender・GPU不要）

```bash
git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"

# 1. バージョンおよび利用可能なバックエンドを確認
lucidworld info

# 2. CPU のみで全 4 種の反事実バンドル（A-D）を生成・G-V-O-L 検証・エクスポート
lucidworld demo --output-dir ./out/demo

# 3. エクスポートされた反事実コントラストを再検証
lucidworld validate-bundles ./out/demo/records.jsonl
```

---

## 3つのフロンティア VLM アーキテクチャでの実証結果（ビジョン重み 100% 凍結）

LucidWorld の検証済みデータを用い、ビジョンエンコーダとプロジェクタをビット単位で完全凍結した **LM-only LoRA + WiSE-FT** 学習を 3 系統で検証しました：

| モデル（ビジョン凍結） | アーキテクチャ | T-LESS（実写検証） | 未知 YCB-V | CF-Synth 反事実 | RoboSpatial-Home | General-Check |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **[LucidGemma](https://huggingface.co/BlackCat1337/lucidgemma)** | Gemma-4 26B MoE (`λ=0.70`) | `42.31% → 51.82%` (**+9.51 pp**), `U+` `-29.03 pp` | `+6.04 pp` | `+1.56 pp` | `-0.44 pp` | `148 → 149/150` |
| **[LucidQwen-9B](https://huggingface.co/BlackCat1337/lucid-qwen35-9b)** | Qwen3.5-9B Hybrid GatedDeltaNet (`λ=1.00`) | `55.98% → 58.87%`, `U+` `-22.58 pp`, `F+ 0.00%` | `62.29% → 72.81%` (**+10.52 pp**) | `0.00% → 52.50%` (**+52.50 pp**) | `60.53% → 71.93%` (**+11.40 pp**) | `111 → 116/150` |
| **[LucidMinistral-14B](https://huggingface.co/BlackCat1337/lucid-ministral3-14b)** | Ministral-3 14B Pixtral (`λ=0.85`) | Item `45.00% → 58.33%` (**+13.33 pp**), `F+ 0.00%` | `+2.08 pp` | `1.56% → 33.23%` (**+31.67 pp**) | `+3.95 pp` | `99 → 108/150` |

> **既知の制約（オープン課題）：** 構造化された 3D 遮蔽グラウンディングは 3 系統すべてに一貫して転移しましたが、完全遮蔽物体に対する**自由記述での棄権**（3 審査モデルによる OpenRouter ブラインド OCID 評価の `hidden_abstain /24`）は依然として困難です（Gemma `5→1`、Qwen `0→0`、Ministral `5→3`）。詳細な事例と WiSE-FT パレート分析は **[ライブ診断ラボ](https://lucid-gemma.lovable.app)** で確認できます。

---

## ライセンスと引用

- **LucidWorld コード**：Apache-2.0（[LICENSE](../../LICENSE)）。
- **外部ランタイム・アセット**：[NOTICE](../../NOTICE) を参照してください。Blender 4.2 LTS（`GPL-3.0-or-later`）は外部 CLI プロセスとしてのみ呼び出されます。

```bibtex
@software{lucidworld2026,
  author       = {B143KC47},
  title        = {LucidWorld: Certified 3D Counterfactual World Engine for VLM Spatial Grounding and Occlusion Abstention},
  year         = {2026},
  url          = {https://github.com/B143KC47/lucidworld}
}
```
