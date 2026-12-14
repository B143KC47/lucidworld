/* LucidWorld — Interactive Project Page Logic (i18n EN / zh-CN / ja, Theme, Bundles, Code Copy) */
(function () {
  "use strict";

  const I18N = {
    en: {
      nav_gallery: "Bundles",
      nav_gvol: "G-V-O-L",
      nav_quickstart: "Quickstart",
      nav_results: "Results",
      nav_cite: "Cite",
      eyebrow: "Apache-2.0 · Blender 4.2 Cycles CUDA + Pure-CPU Proxy",
      hero_title: "Certified 3D Counterfactual Worlds for VLM Spatial Grounding & Abstention",
      hero_lead:
        "Most VLMs hallucinate 96–100% of the time when target objects are hidden behind occluders. LucidWorld generates paired 3D counterfactual scenes, projects real 6DoF BOP CAD benchmarks, and proves every label fail-closed through a 4-layer G-V-O-L certifier—cutting occlusion hallucination across Gemma 4, Qwen 3.5, and Ministral 3 with vision weights 100% frozen.",
      cta_github: "View on GitHub",
      cta_lab: "Try Live 3-Family Lab",
      cta_start: "30s CPU Quickstart",
      stat_1_label: "Lines of Engine & Audit Code",
      stat_2_label: "Fail-Closed G-V-O-L Verification",
      stat_3_label: "Passing Pure-CPU Unit Tests",
      stat_4_label: "Frontier VLM Families (0 Vision Weights Edited)",
      gallery_tag: "Interactive Bundle Explorer",
      gallery_title: "Photoreal Counterfactual Bundles (Blender 4.2 Cycles)",
      gallery_desc:
        "Switch between certified counterfactual bundle families below. Every hidden observation passes dual-stage deletion pixel proofs before entering training or evaluation.",
      tab_a: "Bundle A · Occlusion",
      tab_b: "Bundle B · Reference Frame",
      tab_c: "Bundle C · Sliver Boundary",
      tab_p: "Cycles Pipeline",
      gvol_tag: "Formal Verification",
      gvol_title: "4-Layer Fail-Closed G-V-O-L Certifier",
      gvol_desc:
        "Borderline occlusions, faint shadow leaks, synonym ambiguity, and unlicensed meshes are rejected automatically before a single sample is exported.",
      g_title: "Layer G · Geometry & Referent Uniqueness",
      g_body:
        "Enforces sagittal & head-torso yaw margins, lateral clearance, directed-anchor observer geometry, 1D image x-IoU separation, scene triangle budget, and semantic synonym collision checks.",
      v_title: "Layer V · Post-Resize Visibility",
      v_body:
        "Measures the largest 4-connected visible component on the resized VLM grid. Rejects ambiguous partial slivers in (0, 15%) or low-contrast edges fail-closed.",
      o_title: "Layer O · Dual-Stage Deletion Pixel Proof",
      o_body:
        "Renders every hidden scene twice (target present vs. structurally deleted) and verifies bounded pixel differences on both pre-encode beauty RGB and decoded JPEG.",
      l_title: "Layer L · Licensing & Provenance",
      l_body:
        "Enforces a strict permissive license allowlist and 64-hex SHA-256 checksums for every PBR mesh, surface texture, and 2K HDRI asset.",
      qs_tag: "Developer Experience",
      qs_title: "Run in 30 Seconds on Pure CPU",
      qs_desc:
        "Core certification, bundle validation, split firewalls, and the raycast proxy require only numpy and Pillow—no Blender or GPU required to verify end-to-end.",
      qs_tab_cli: "CLI Demo (CPU)",
      qs_tab_py: "Python API",
      qs_tab_cloud: "Blender & Modal CUDA",
      qs_tab_audit: "Leakage Firewall",
      copy_label: "Copy",
      copied_label: "Copied",
      res_tag: "Cross-Architecture Validation",
      res_title: "Proven Across 3 Frontier VLM Families (Vision 100% Frozen)",
      res_desc:
        "Trained with LM-only LoRA + WiSE-FT on LucidWorld data while keeping every vision encoder and projector weight bit-identically frozen.",
      col_model: "Model (Vision Frozen)",
      col_arch: "Architecture",
      col_tless: "T-LESS (Real Val)",
      col_ycbv: "Held-Out YCB-V",
      col_cf: "CF-Synth",
      col_home: "RoboSpatial-Home",
      col_gc: "General-Check",
      limitation_lead: "Honest open limitation:",
      limitation_body:
        "Structured 3D occlusion grounding transferred reliably across all three architectures with zero vision-weight edits, but free-form abstention on completely hidden objects (hidden_abstain /24 in 3-judge blinded OpenRouter OCID grading) remained difficult (5→1 Gemma, 0→0 Qwen, 5→3 Ministral).",
      cite_tag: "Citation & Ecosystem",
      cite_title: "BibTeX",
      footer_note: "LucidWorld · Apache-2.0 · Zero vendored non-permissive assets.",
      bundles: {
        a: {
          single: false,
          cards: [
            {
              img: "assets/new_01000_sealed_walnut_crate.webp",
              alt: "Sealed walnut crate hiding target object",
              title: "Sealed Enclosure · Target Present / Deleted",
              badge: "hidden · O-Exact",
              badgeClass: "pill-emerald",
              caption:
                "Opaque walls completely block the interior. Present and structurally deleted renders satisfy max_u8_diff == 0 at both pre-encode and post-JPEG stages.",
            },
            {
              img: "assets/new_bundleA_open_top_crate.webp",
              alt: "Open top crate counterfactual revealing interior",
              title: "Open Counterfactual · Target Visible / Absent",
              badge: "visible / absent",
              badgeClass: "pill-blue",
              caption:
                "Removing the occluding boundary flips the certified ground truth from unanswerable abstention to answerable presence or verified absence.",
            },
          ],
          proof: "Invariant: closed_present & closed_deleted share identical target-free valid_next camera actions.",
        },
        b: {
          single: false,
          cards: [
            {
              img: "assets/new_bundleB_chair_yaw0.webp",
              alt: "Reference chair orientation at yaw 0 degrees",
              title: "Reference Frame · Chair Yaw 0°",
              badge: "subject + camera",
              badgeClass: "pill-blue",
              caption:
                "Evaluates both viewer-centered (camera frame) and object-centered (subject frame) left/right relations on the exact same scene geometry.",
            },
            {
              img: "assets/new_bundleB_chair_yaw180.webp",
              alt: "Rotated chair counterfactual at yaw 180 degrees",
              title: "Rotated Counterfactual · Chair Yaw 180°",
              badge: "frame flip verified",
              badgeClass: "pill-emerald",
              caption:
                "Rotating the reference subject 180° strictly flips subject-frame ground truth while keeping camera-frame ground truth invariant.",
            },
          ],
          proof: "Invariant: yaw0_subject != yaw180_subject AND yaw0_camera == yaw180_camera (pre-permutation).",
        },
        c: {
          single: false,
          cards: [
            {
              img: "assets/new_01005_monitor_walnut_riser.webp",
              alt: "Desktop monitor occluding target behind desk riser",
              title: "Open-Desk Occlusion · Monitor Blocker",
              badge: "hidden · O-Approx",
              badgeClass: "pill-amber",
              caption:
                "Target sits completely behind the display with 0 visible pixels and bounded open-desk pixel diff (mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8).",
            },
            {
              img: "assets/new_bundleC_sliver_visible.webp",
              alt: "Verified partial sliver emerging beside desktop monitor",
              title: "Verified Sliver · Answerable Boundary",
              badge: ">=15% · >=28x28px",
              badgeClass: "pill-emerald",
              caption:
                "Target shifts laterally until visible ratio enters [18%, 40%], largest 4-connected component >= 28x28 px, and RMS luminance contrast >= 0.14.",
            },
          ],
          proof: "Invariant: rejects ambiguous (0, 15%) micro-slivers fail-closed so models learn crisp observability boundaries.",
        },
        p: {
          single: true,
          cards: [
            {
              img: "assets/old_vs_new_gallery.webp",
              alt: "LucidWorld procedural Blender 4.2 Cycles photoreal render pipeline comparison",
              title: "Headless Blender 4.2.3 LTS Cycles CUDA Pipeline",
              badge: "GSO + Poly Haven PBR",
              badgeClass: "pill-blue",
              caption:
                "Procedural tabletop, workstation, cubby, and side-blocker worlds combining CC-BY-4.0 Google Scanned Objects with CC0-1.0 Poly Haven 2K HDRIs & PBR materials—validated by 185 pure-CPU unit tests.",
            },
          ],
          proof: "Zero LLM/VLM synthetic text generation: every question, ground-truth label, and next-view move derives deterministically from 3D geometry.",
        },
      },
    },

    zh: {
      nav_gallery: "反事实案例",
      nav_gvol: "G-V-O-L",
      nav_quickstart: "极速上手",
      nav_results: "三架构实测",
      nav_cite: "引用",
      eyebrow: "Apache-2.0 · Blender 4.2 Cycles CUDA + 纯 CPU 代理",
      hero_title: "面向 VLM 空间接地与遮挡拒答的可验证 3D 反事实世界引擎",
      hero_lead:
        "在真实桌面遮挡场景中，主流 VLM 对完全被遮挡物体瞎猜作答的比例高达 96%–100%。LucidWorld 通过无头 Blender 4.2 Cycles CUDA、纯 CPU 光线代理、真实 6DoF BOP CAD 投影与四层 Fail-Closed G-V-O-L 认证器，在 100% 冻结视觉权重的前提下，横跨 Gemma 4、Qwen 3.5 与 Ministral 3 显著削减遮挡幻觉。",
      cta_github: "访问 GitHub",
      cta_lab: "在线三家族交互实验台",
      cta_start: "30 秒 CPU 上手",
      stat_1_label: "核心引擎与审计代码行数",
      stat_2_label: "Fail-Closed G-V-O-L 认证层",
      stat_3_label: "全绿纯 CPU 单元测试",
      stat_4_label: "前沿 VLM 架构实测（0 视觉权重改动）",
      gallery_tag: "交互式反事实案例库",
      gallery_title: "Blender 4.2 Cycles 写实反事实 Bundle",
      gallery_desc:
        "点击下方标签切换四组核心反事实家族。每张隐藏状态图像在进入训练或评测前，都必须通过双阶段结构删除像素证明。",
      tab_a: "Bundle A · 遮挡对照",
      tab_b: "Bundle B · 参考系翻转",
      tab_c: "Bundle C · 露边边界",
      tab_p: "Cycles 渲染管线",
      gvol_tag: "形式化认证引擎",
      gvol_title: "四层 Fail-Closed G-V-O-L 认证器",
      gvol_desc:
        "任何模糊半遮挡、微弱阴影反光泄露、同义指代冲突或非宽松许可网格，都会在导出前自动拒绝。",
      g_title: "Layer G · 几何与语义指代唯一性",
      g_body:
        "严格校验矢状面与头身偏航角边距、横向净空、定向锚点观察者几何、图像 1D x-IoU 分离度、三角面预算以及同义词指代冲突。",
      v_title: "Layer V · 缩放后可见性认证",
      v_body:
        "在缩放后的 VLM 视觉网格上计算最大四连通可见区域；(0, 15%) 模糊局部露边或低对比度边缘一律 Fail-Closed 拒绝。",
      o_title: "Layer O · 双阶段结构删除像素证明",
      o_body:
        "每个隐藏场景渲染两遍（目标存在 vs 从场景中物理删除），同时校验编码前原图与 JPEG 解码后的像素差异上限。",
      l_title: "Layer L · 开源许可与 SHA-256 溯源",
      l_body:
        "对每个 PBR 3D 模型、表面贴图与 2K HDRI 强制执行宽松许可证白名单与 64 位 SHA-256 完整性校验。",
      qs_tag: "零门槛开发者体验",
      qs_title: "30 秒纯 CPU 本地跑通",
      qs_desc:
        "核心认证器、反事实校验、零泄露划分防火墙与 CPU 光线代理仅依赖 numpy 与 Pillow——无需安装 Blender 或 GPU 即可端到端验证。",
      qs_tab_cli: "CLI 演示（纯 CPU）",
      qs_tab_py: "Python API",
      qs_tab_cloud: "Blender & Modal CUDA",
      qs_tab_audit: "零泄露防火墙",
      copy_label: "复制",
      copied_label: "已复制",
      res_tag: "跨架构实证验证",
      res_title: "三大前沿 VLM 家族实测（视觉编码器 100% 冻结）",
      res_desc:
        "基于 LucidWorld 认证数据执行纯语言侧 LoRA + WiSE-FT，所有视觉编码器与投影层权重保持逐比特不变。",
      col_model: "模型（视觉 100% 冻结）",
      col_arch: "架构",
      col_tless: "T-LESS（真实桌面）",
      col_ycbv: "留出 YCB-V",
      col_cf: "CF-Synth",
      col_home: "RoboSpatial-Home",
      col_gc: "General-Check",
      limitation_lead: "诚实局限性披露：",
      limitation_body:
        "虽然结构化 3D 遮挡接地增益在冻视觉条件下稳定迁移至三大架构，但面对完全隐藏物体的自由文本拒答（OpenRouter 3 裁判盲评 OCID 中的 24 题 hidden_abstain）依然极具挑战（Gemma 5→1、Qwen 0→0、Ministral 5→3）。",
      cite_tag: "引用与开源生态",
      cite_title: "BibTeX 引用",
      footer_note: "LucidWorld · Apache-2.0 · 零内嵌非宽松许可资产。",
      bundles: {
        a: {
          single: false,
          cards: [
            {
              img: "assets/new_01000_sealed_walnut_crate.webp",
              alt: "封闭胡桃木箱遮挡内部目标物体",
              title: "封闭容器 · 目标存在 / 已删除",
              badge: "hidden · O-Exact",
              badgeClass: "pill-emerald",
              caption:
                "不透明箱体完全遮挡内部。目标存在与物理删除两遍渲染在编码前与 JPEG 解码后均满足 max_u8_diff == 0。",
            },
            {
              img: "assets/new_bundleA_open_top_crate.webp",
              alt: "开口木箱反事实展示内部物体",
              title: "开口反事实 · 目标可见 / 明确不存在",
              badge: "visible / absent",
              badgeClass: "pill-blue",
              caption:
                "移除遮挡边界后，认证真值从“不可回答/应拒答”反事实翻转到“可见存在”或“明确不存在”。",
            },
          ],
          proof: "核心不变量：closed_present 与 closed_deleted 拥有完全一致的目标无关 valid_next 相机动作集合。",
        },
        b: {
          single: false,
          cards: [
            {
              img: "assets/new_bundleB_chair_yaw0.webp",
              alt: "参考椅子朝向 0 度视角",
              title: "参考系基准 · 椅子偏航角 0°",
              badge: "subject + camera",
              badgeClass: "pill-blue",
              caption:
                "在同一 3D 场景几何上同时评估相机视角（camera frame）与主体视角（subject frame）的左右空间关系。",
            },
            {
              img: "assets/new_bundleB_chair_yaw180.webp",
              alt: "参考椅子旋转 180 度反事实视角",
              title: "180° 旋转反事实 · 椅子偏航角 180°",
              badge: "参考系翻转已认证",
              badgeClass: "pill-emerald",
              caption:
                "将参考主体旋转 180° 后，主体视角真值严格翻转，而相机视角真值严格保持不变。",
            },
          ],
          proof: "核心不变量：在选项置乱前满足 yaw0_subject != yaw180_subject 且 yaw0_camera == yaw180_camera。",
        },
        c: {
          single: false,
          cards: [
            {
              img: "assets/new_01005_monitor_walnut_riser.webp",
              alt: "桌面显示器遮挡后方目标物体",
              title: "开放桌面遮挡 · 显示器挡板",
              badge: "hidden · O-Approx",
              badgeClass: "pill-amber",
              caption:
                "目标完全位于显示器后方（0 可见像素），并严格满足开放桌面删除像素差四重上界（mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8）。",
            },
            {
              img: "assets/new_bundleC_sliver_visible.webp",
              alt: "目标在显示器右侧露出认证局部区域",
              title: "认证局部露边 · 可答边界对照",
              badge: ">=15% · >=28x28px",
              badgeClass: "pill-emerald",
              caption:
                "目标横向移动直至可见比例落入 [18%, 40%]、最大四连通块 >= 28x28 px 且亮度 RMS 对比度 >= 0.14。",
            },
          ],
          proof: "核心不变量：拒绝 (0, 15%) 模糊微小露边，迫使模型学会清晰的可观测性判别边界。",
        },
        p: {
          single: true,
          cards: [
            {
              img: "assets/old_vs_new_gallery.webp",
              alt: "LucidWorld 无头 Blender 4.2 Cycles 写实渲染管线展示",
              title: "无头 Blender 4.2.3 LTS Cycles CUDA 写实管线",
              badge: "GSO + Poly Haven PBR",
              badgeClass: "pill-blue",
              caption:
                "程序化桌面、工位、格柜与侧向遮挡世界，结合 CC-BY-4.0 Google Scanned Objects 与 CC0-1.0 Poly Haven 2K HDRI/PBR 材质，由 185 项纯 CPU 单元测试保驾护航。",
            },
          ],
          proof: "零 LLM/VLM 合成文本：所有问题、真值标签与下一步视角动作均从 3D 几何确定性推导。",
        },
      },
    },

    ja: {
      nav_gallery: "バンドル",
      nav_gvol: "G-V-O-L",
      nav_quickstart: "クイックスタート",
      nav_results: "実証結果",
      nav_cite: "引用",
      eyebrow: "Apache-2.0 · Blender 4.2 Cycles CUDA + CPU プロキシ",
      hero_title: "VLM 空間グラウンディングと遮蔽棄権のための検証済み 3D 反事実ワールドエンジン",
      hero_lead:
        "実世界の卓上シーンで対象物が完全に隠れている場合、多くの VLM は 96〜100% の割合でハルシネーションを起こします。LucidWorld は Blender 4.2 Cycles CUDA、ゼロ GPU の CPU プロキシ、実世界 6DoF BOP CAD 投影、そして 4 層フェイルクローズド G-V-O-L 検証器を組み合わせ、ビジョン重みを 100% 凍結したまま Gemma 4・Qwen 3.5・Ministral 3 の遮蔽ハルシネーションを削減します。",
      cta_github: "GitHub を見る",
      cta_lab: "ライブ診断ラボを試す",
      cta_start: "30秒 CPU クイックスタート",
      stat_1_label: "エンジン・監査コード行数",
      stat_2_label: "フェイルクローズド G-V-O-L 検証層",
      stat_3_label: "CPU 単体テスト全件通過",
      stat_4_label: "フロンティア VLM 系統（視覚重み凍結）",
      gallery_tag: "インタラクティブ・バンドル一覧",
      gallery_title: "フォトリアル反事実バンドル（Blender 4.2 Cycles）",
      gallery_desc:
        "タブを切り替えて検証済み反事実ファミリーを確認できます。すべての隠蔽シーンは二段階構造削除ピクセル証明を通過しています。",
      tab_a: "Bundle A · 遮蔽対照",
      tab_b: "Bundle B · 座標系反転",
      tab_c: "Bundle C · 部分露出境界",
      tab_p: "Cycles パイプライン",
      gvol_tag: "形式的検証",
      gvol_title: "4層フェイルクローズド G-V-O-L 検証器",
      gvol_desc:
        "曖昧な部分遮蔽、影・反射による情報リーク、同義語の曖昧さ、非許容ライセンスのメッシュを自動棄却します。",
      g_title: "Layer G · 幾何および参照一意性",
      g_body:
        "ヨー角・水平クリアランス・有向アンカー観測幾何・1D 画像 x-IoU 分離・三角面数上限・同義語衝突チェックを強制します。",
      v_title: "Layer V · リサイズ後可視性",
      v_body:
        "リサイズ後の VLM グリッド上で最大 4 連結成分を計測し、(0, 15%) の曖昧な部分露出や低コントラスト境界を自動棄却します。",
      o_title: "Layer O · 二段階構造削除ピクセル証明",
      o_body:
        "対象あり／構造的に削除の 2 回をレンダリングし、エンコード前 RGB と JPEG デコード後の両方で差分上限を検証します。",
      l_title: "Layer L · ライセンスと来歴",
      l_body:
        "すべての PBR メッシュ・表面テクスチャ・2K HDRI に対し、許容ライセンスと 64 桁 SHA-256 を厳格検証します。",
      qs_tag: "開発者体験",
      qs_title: "CPU のみで 30 秒クイックスタート",
      qs_desc:
        "中核検証・バンドル検証・リーク防止ファイアウォール・CPU プロキシは numpy と Pillow のみで動作し、Blender や GPU は不要です。",
      qs_tab_cli: "CLI デモ（CPU）",
      qs_tab_py: "Python API",
      qs_tab_cloud: "Blender & Modal CUDA",
      qs_tab_audit: "リーク監査",
      copy_label: "コピー",
      copied_label: "コピー完了",
      res_tag: "複数アーキテクチャ実証",
      res_title: "3つのフロンティア VLM 系統での検証（視覚重み 100% 凍結）",
      res_desc:
        "ビジョンエンコーダとプロジェクタをビット単位で凍結し、LM-only LoRA + WiSE-FT で学習した結果です。",
      col_model: "モデル（視覚凍結）",
      col_arch: "アーキテクチャ",
      col_tless: "T-LESS（実写検証）",
      col_ycbv: "未知 YCB-V",
      col_cf: "CF-Synth",
      col_home: "RoboSpatial-Home",
      col_gc: "General-Check",
      limitation_lead: "既知の制約（オープン課題）：",
      limitation_body:
        "構造化された 3D 遮蔽グラウンディングは 3 系統すべてに一貫して転移しましたが、完全遮蔽物体への自由記述棄権（3 審査モデルによる OpenRouter ブラインド OCID の hidden_abstain /24）は依然として困難です（Gemma 5→1、Qwen 0→0、Ministral 5→3）。",
      cite_tag: "引用・エコシステム",
      cite_title: "BibTeX",
      footer_note: "LucidWorld · Apache-2.0 · 非許容アセットの同梱なし。",
      bundles: {
        a: {
          single: false,
          cards: [
            {
              img: "assets/new_01000_sealed_walnut_crate.webp",
              alt: "内部を完全に遮蔽する密閉木箱",
              title: "密閉エンクロージャ · 対象あり / 削除",
              badge: "hidden · O-Exact",
              badgeClass: "pill-emerald",
              caption:
                "不透明な壁が内部を完全遮蔽。対象あり／削除の 2 レンダリングがエンコード前後とも max_u8_diff == 0 を満たします。",
            },
            {
              img: "assets/new_bundleA_open_top_crate.webp",
              alt: "上面が開いた反事実木箱",
              title: "開放反事実 · 対象可視 / 不在",
              badge: "visible / absent",
              badgeClass: "pill-blue",
              caption:
                "遮蔽境界を取り除くことで、正解ラベルが棄権から可視存在または確実な不在へと反転します。",
            },
          ],
          proof: "不変条件：closed_present と closed_deleted は完全に同一のターゲット非依存 valid_next を共有します。",
        },
        b: {
          single: false,
          cards: [
            {
              img: "assets/new_bundleB_chair_yaw0.webp",
              alt: "基準向きの椅子（ヨー角 0 度）",
              title: "基準フレーム · 椅子 ヨー角 0°",
              badge: "subject + camera",
              badgeClass: "pill-blue",
              caption:
                "同一の 3D 幾何上で、カメラ基準と対象オブジェクト基準の両方の左右関係を評価します。",
            },
            {
              img: "assets/new_bundleB_chair_yaw180.webp",
              alt: "180 度回転した反事実の椅子",
              title: "回転反事実 · 椅子 ヨー角 180°",
              badge: "フレーム反転検証済み",
              badgeClass: "pill-emerald",
              caption:
                "対象を 180° 回転させると、オブジェクト基準の正解は厳密に反転し、カメラ基準の正解は不変に保たれます。",
            },
          ],
          proof: "不変条件：選択肢置換前に yaw0_subject != yaw180_subject かつ yaw0_camera == yaw180_camera。",
        },
        c: {
          single: false,
          cards: [
            {
              img: "assets/new_01005_monitor_walnut_riser.webp",
              alt: "モニター背後に完全に隠れた対象",
              title: "開放デスク遮蔽 · モニター遮蔽",
              badge: "hidden · O-Approx",
              badgeClass: "pill-amber",
              caption:
                "可視ピクセル 0 かつ開放デスクの削除ピクセル差分上限（mean <= 0.5, p99 <= 2.0, patch16 <= 2.0, max_u8 <= 8）を満たします。",
            },
            {
              img: "assets/new_bundleC_sliver_visible.webp",
              alt: "モニター横から部分的に露出した対象",
              title: "検証済み部分露出 · 回答可能境界",
              badge: ">=15% · >=28x28px",
              badgeClass: "pill-emerald",
              caption:
                "可視率 [18%, 40%]、最大 4 連結成分 >= 28x28 px、輝度 RMS コントラスト >= 0.14 を満たす境界ケースです。",
            },
          ],
          proof: "不変条件：(0, 15%) の曖昧な微小露出を自動棄却し、明確な可観測性境界を学習させます。",
        },
        p: {
          single: true,
          cards: [
            {
              img: "assets/old_vs_new_gallery.webp",
              alt: "LucidWorld Blender 4.2 Cycles レンダリングパイプライン",
              title: "ヘッドレス Blender 4.2.3 LTS Cycles CUDA パイプライン",
              badge: "GSO + Poly Haven PBR",
              badgeClass: "pill-blue",
              caption:
                "CC-BY-4.0 Google Scanned Objects と CC0-1.0 Poly Haven 2K HDRI/PBR を統合したプロシージャル環境を、185 件の CPU 単体テストで保証しています。",
            },
          ],
          proof: "LLM/VLM 合成テキスト不使用：すべての質問・正解・次視点動作は 3D 幾何から決定論的に導出されます。",
        },
      },
    },
  };

  const CODE_SNIPPETS = {
    cli: {
      filename: "terminal · 30s pure-CPU verification",
      code: `git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"

# 1. Inspect runtime backends
lucidworld info

# 2. Generate, G-V-O-L certify, and validate Bundles A-D on CPU
lucidworld demo --output-dir ./out/demo

# 3. Re-validate exported counterfactual contrasts fail-closed
lucidworld validate-bundles ./out/demo/records.jsonl`,
    },
    py: {
      filename: "example_bundle_a.py",
      code: `from pathlib import Path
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
print(f"Certified {len(rows)} cells across {len(validated)} counterfactual bundle(s).")`,
    },
    cloud: {
      filename: "terminal · Blender 4.2 Cycles CUDA on Modal",
      code: `pip install -e ".[hf,modal]"

# Ingest CC-BY-4.0 GSO meshes & CC0-1.0 Poly Haven 2K HDRIs
modal run src/lucidworld/factory/modal_asset_ingest.py

# Launch persistent L4 Cycles CUDA render farm
modal run src/lucidworld/factory/modal_render_farm.py \\
  --num-families 640 --num-workers 8 --partition train

# Ingest real-world 6DoF BOP CAD benchmarks (HB, LM, T-LESS, YCB-V)
modal run src/lucidworld/bop/modal_bop_ingest.py --datasets hb_lm,tless,ycbv`,
    },
    audit: {
      filename: "terminal · Zero-leakage split & shortcut audits",
      code: `# Enforce zero image-hash / asset / family / scene / 4-gram leakage
lucidworld audit-splits --help

# Run stratified nuisance & question-only shortcut permutation tests
lucidworld audit-nuisance --help

# Run full 185-test pure-CPU verification suite
pytest -q`,
    },
  };

  let currentLang = "en";
  let currentBundle = "a";
  let currentCode = "cli";

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase();
    if (q === "zh" || q === "zh-cn") return "zh";
    if (q === "ja" || q === "jp") return "ja";
    if (q === "en") return "en";
    const saved = localStorage.getItem("lucidworld_lang");
    if (saved && I18N[saved]) return saved;
    const nav = (navigator.language || "en").toLowerCase();
    if (nav.startsWith("zh")) return "zh";
    if (nav.startsWith("ja")) return "ja";
    return "en";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("lucidworld_theme", theme);
    const sun = document.getElementById("icon-sun");
    const moon = document.getElementById("icon-moon");
    if (sun && moon) {
      sun.style.display = theme === "dark" ? "block" : "none";
      moon.style.display = theme === "dark" ? "none" : "block";
    }
  }

  function renderBundle() {
    const dict = I18N[currentLang];
    const b = dict.bundles[currentBundle];
    const grid = document.getElementById("bundle-grid");
    const proof = document.getElementById("bundle-proof-text");
    if (!grid || !proof) return;

    grid.className = b.single ? "bundle-grid single" : "bundle-grid";
    grid.innerHTML = b.cards
      .map(
        (c) => `
      <figure class="render-card" style="margin:0">
        <img src="${c.img}" alt="${c.alt}" loading="lazy">
        <figcaption class="render-meta">
          <div class="render-title">
            <span>${c.title}</span>
            <span class="pill ${c.badgeClass}">${c.badge}</span>
          </div>
          <p class="render-caption">${c.caption}</p>
        </figcaption>
      </figure>`
      )
      .join("");
    proof.textContent = b.proof;
  }

  function renderCode() {
    const snip = CODE_SNIPPETS[currentCode];
    const fnEl = document.getElementById("code-filename");
    const preEl = document.getElementById("code-content");
    if (fnEl) fnEl.textContent = snip.filename;
    if (preEl) preEl.textContent = snip.code;
  }

  function applyLang(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem("lucidworld_lang", lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;

    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && typeof dict[key] === "string") {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    renderBundle();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const savedTheme =
      localStorage.getItem("lucidworld_theme") ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(savedTheme);

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang") || "en"));
    });

    document.querySelectorAll("[data-bundle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentBundle = btn.getAttribute("data-bundle") || "a";
        document.querySelectorAll("[data-bundle]").forEach((b) => {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        renderBundle();
      });
    });

    document.querySelectorAll("[data-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCode = btn.getAttribute("data-code") || "cli";
        document.querySelectorAll("[data-code]").forEach((b) => {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        renderCode();
      });
    });

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy-target");
        const target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;
        const label = btn.querySelector(".copy-text");
        try {
          await navigator.clipboard.writeText(target.textContent || "");
          if (label) {
            label.textContent = I18N[currentLang].copied_label;
            setTimeout(() => {
              label.textContent = I18N[currentLang].copy_label;
            }, 1600);
          }
        } catch (_err) {
          // Clipboard API unavailable in insecure context; ignore gracefully.
        }
      });
    });

    applyLang(detectInitialLang());
    renderCode();
  });
})();
