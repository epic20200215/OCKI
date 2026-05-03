# OCKI 第二批美术素材需求：Icon 类 V1

本文档覆盖第二批 icon 类素材：段位 icon、成就 icon、广场消息类型 icon。第二批流程与第一批一致：美术先产出 source 图，开发侧按规则裁切成 review 图，确认后实装为正式图。

## 1. 交付与目录

### 1.1 源图、review 图、正式图

| 阶段 | 用途 | 建议规格 | 背景 | 体积上限 | 目录建议 |
|---|---|---:|---|---:|---|
| source | 生图原始审核图 | 1024x1024 PNG | 纯白或透明 | 单张 <= 2 MB | `output/second-batch/source-icons/` |
| review | 开发裁切审核图 | 512x512 PNG | 透明 | 单张 <= 400 KB | `output/second-batch/review-icons/` |
| runtime | App 正式图 | 256x256 PNG | 透明 | 单张 <= 200 KB，目标 <= 120 KB | `ocki-mobile/assets/images/second-batch/icons/` |

### 1.2 Runtime 正式素材路径

| 类别 | Runtime 路径 | 说明 |
|---|---|---|
| 段位 | `ocki-mobile/assets/images/second-batch/icons/ranks/{id}.png` | 成长页段位卡调用 |
| 成就 | `ocki-mobile/assets/images/second-batch/icons/achievements/{id}.png` | 成就列表、成就解锁页、成就弹窗、成长页成就横滑卡调用 |
| 广场消息 | `ocki-mobile/assets/images/second-batch/icons/square/{id}.png` | 广场消息卡右上角类型 icon 调用 |

当前项目已放入同名占位 PNG，正式图确认后直接覆盖同名文件即可。

## 2. 通用美术规范

所有 icon 需要统一为 OCKI app 的儿童友好、明亮、厚描边、轻立体贴纸风格。

通用生图基底提示词：

```text
Create a single OCKI app icon asset, 1:1 square composition, centered object, child-safe playful educational app style, rounded sticker-like silhouette, thick clean navy outline, bright but balanced color blocks, soft small highlights, subtle hand-drawn charm, readable at 24px and 64px, no text, no letters, no numbers, no UI mockup, no background scene, no character face unless explicitly requested, no speech bubble, no watermark, no extra decorative clutter. Use a pure white background for source image so it can be cut into a transparent PNG later.
```

负向约束：

```text
Avoid realistic metal rendering, tiny unreadable details, sharp adult esports badge style, dark horror mood, photo texture, complicated background, text, letters, numbers, logos, watermark, excessive sparkles, and objects touching the canvas edge.
```

裁切规则：

1. source 图保留白底，主体完整居中，主体外轮廓距画布边缘至少 120px。
2. review 图裁切为透明 PNG，主体最大边控制在 420px 左右，留 40-60px 呼吸边距。
3. runtime 图从 review 图缩放到 256x256 透明 PNG，不改变构图。
4. icon 在 24px 下仍需能辨认主形，不依赖文字或微小符号。

## 3. 段位 Icon 需求

段位 icon 用于成长页主段位卡。星级仍由 UI 叠加星星显示，段位 icon 本身只表达段位身份，不在图内绘制具体星级数量。

规格：source 1024x1024；review 512x512；runtime 256x256 PNG 透明；建议体积 <= 120 KB，最高 <= 200 KB。

| ID / 文件名 | 中文名 | 主题 | 主色 | 单张提示词追加内容 |
|---|---|---|---|---|
| `rank_apprentice.png` | 学徒 | 芽苗徽章 | 青绿 + 奶黄 | A beginner apprentice rank badge shaped like a rounded seed sprout crest, with a tiny leaf growing from a simple learning notebook, warm hopeful first-step feeling. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_assistant.png` | 助理 | 工具星徽 | 天蓝 + 金黄 | An assistant rank badge with a friendly rounded helper toolkit and a small guiding star, clean and simple, suggesting reliable support and early independence. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_investigator.png` | 调查员 | 放大镜徽章 | 蓝绿 + 珊瑚 | An investigator rank badge built around a rounded magnifying glass over a small clue card, curious and observational, clear detective-learning feeling without crime mood. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_researcher.png` | 研究员 | 资料罗盘 | 薄荷 + 紫 | A researcher rank badge with a compass-like data notebook and small orbit dots, suggesting organized research and careful thinking, soft scientific tone. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_analyst.png` | 分析师 | 图表晶片 | 紫蓝 + 青 | An analyst rank badge with a friendly chart crystal and three clean data bars, showing pattern analysis and judgment, readable geometric icon. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_inventor.png` | 发明家 | 灯泡齿轮 | 橙黄 + 青蓝 | An inventor rank badge with a rounded light bulb nested with a soft gear and small idea spark, creative maker feeling, not mechanical or industrial. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_architect.png` | 架构师 | 蓝图拱门 | 深蓝 + 金 | An architect rank badge with a simplified blueprint arch and connected blocks, expressing system building and planning, stable and advanced but still playful. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_navigator.png` | 领航员 | 星图指南针 | 靛蓝 + 亮青 | A navigator rank badge with a star-map compass and gentle route curve, expressing guidance through complex missions, bright adventurous learning tone. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|
| `rank_pioneer.png` | 文明开拓者 | 文明之光 | 彩虹点缀 + 金光 | A pioneer endgame rank badge with a glowing rounded light orb, soft orbit ring, tiny civilization blocks, premium celebratory feeling, no hard sci-fi realism. 请按照提示词发挥创意，设计出和其他段位图标有明显设计区别的独一无二的段位icon。重点：段位icon首先看起来要像个徽章。|

## 4. 成就 Icon 需求

成就 icon 用于成就列表、成就解锁页、成就弹窗和成长页最近成就。每个成就必须独立可辨认，稀有度不靠 icon 唯一表达，UI 会另有稀有度标签。

规格：source 1024x1024；review 512x512；runtime 256x256 PNG 透明；建议体积 <= 120 KB，最高 <= 200 KB。

| ID / 文件名 | 成就类型 | 稀有度 | 单张提示词追加内容 |
|---|---|---|---|
| `ach_tasks_1.png` | 首次完成任务 | common | A first mission achievement icon: a small completed mission card with one big friendly check mark and a warm ribbon tab, proud first-step feeling. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，成就数值1。|
| `ach_tasks_20.png` | 完成 20 个任务 | uncommon | A task milestone achievement icon: a neat stack of mission cards with a cheerful progress flag, showing many completed commissions without using numbers. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为蓝色彩带，成就数值20。|
| `ach_region_town_10.png` | 小镇区域 10 次 | common | A town helper achievement icon: a rounded small town gate and path marker, cozy community contribution feeling, no text on signs.请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，成就数值10。 |
| `ach_region_beach_10.png` | 海岸区域 10 次 | uncommon | A beach exploration achievement icon: a smooth shell-like badge with a wave stripe and small sample tag shape, bright coast investigation feeling.请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，成就数值10。 |
| `ach_rank_1.png` | 首次升星/升段节点 | common | A first growth achievement icon: a simple rising star over a soft rank badge base, expressing first evolution progress, no number on the star. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，无成就数值（非数值型成就）。|
| `ach_rank_8.png` | 高阶段位节点 | rare | A high-rank achievement icon: a crown-like crest made from soft learning blocks and a central star gem, advanced but friendly, not royal luxury. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为橙色彩带，无成就数值（非数值型成就）。|
| `ach_login_7.png` | 7 天登录 | common | A weekly habit achievement icon: a rounded calendar page with a sun sticker and check dot pattern, no readable dates or numbers.请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，成就数值7。 |
| `ach_login_30.png` | 30 天登录 | rare | A long habit achievement icon: a calendar stack wrapped with a warm ribbon and steady glow, showing persistence without printed numbers. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为紫色彩带，成就数值30。|
| `ach_streak_7.png` | 7 天连胜 | uncommon | A streak achievement icon: a friendly flame-shaped progress spark inside a shield badge, energetic but soft and child-safe. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，成就数值7。|
| `ach_streak_21.png` | 21 天连胜 | epic | An epic streak achievement icon: three layered soft sparks forming an upward trail inside a medal frame, strong momentum without aggressive fire. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为蓝色彩带，成就数值21。|
| `ach_six_total_90.png` | 六力总成长 90 | uncommon | A six-abilities achievement icon: six small colored orbs connected around a central OCKI-style gem, balanced learning power feeling. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为绿色彩带，成就数值90。|
| `ach_six_total_180.png` | 六力总成长 180 | legendary | A legendary six-abilities achievement icon: six bright colored orbs orbiting a luminous core badge, premium discovery feeling, clean and readable. 请按照提示词发挥创意，设计出和其他成就图标有明显设计区别的独一无二的成就icon，外框不要设计成和段位icon类似的徽章形态。成就icon统一有彩带，本成就为紫色彩带，成就数值180。|

## 5. 广场消息类型 Icon 需求

广场消息 icon 用于消息卡右上角，承载动态类型。它们必须在 28-42px 的显示尺寸下清楚识别。

规格：source 1024x1024；review 512x512；runtime 256x256 PNG 透明；建议体积 <= 100 KB，最高 <= 180 KB。

| ID / 文件名 | 消息类型 | 使用场景 | 单张提示词追加内容 |
|---|---|---|---|
| `square_rank_up.png` | 升段 | 同伴或自己完成段位进化 | A square feed rank-up icon: upward badge crest with a small route arrow and glow, celebrating a new rank without text. |
| `square_star_up.png` | 升星 | 同段位内星级进化 | A square feed star-up icon: one rounded star lifting from a small base with a gentle upward trail, simple and readable. |
| `square_achievement.png` | 成就解锁 | 同伴或自己解锁成就 | A square feed achievement icon: small medal badge with a central check-spark, cheerful accomplishment feeling, no letters. |
| `square_event_done.png` | 活动完成 | 同伴完成活动 | A square feed event-complete icon: target marker with a tiny flag and friendly check shape, active but not competitive. |
| `square_task_result.png` | 任务成果发布 | 自己完成任务后的成果动态 | A square feed task-result icon: completed result card with a stamp-like check and soft shine, no readable text. |
| `square_task_feedback.png` | 世界回响/通讯反馈 | 任务后的通讯或世界反馈 | A square feed world-feedback icon: opened message card with a warm echo ring, suggesting feedback arriving from OCKI town. |
| `square_region_unlock.png` | 区域变化 | 地图区域解锁或状态变化 | A square feed region-unlock icon: rounded map tile with a route pin and opening path, clear world-map change feeling. |
| `square_license_upgrade.png` | 许可证升级 | 探索许可证升级成长事件 | A square feed license-upgrade icon: friendly permit card with a small upward ribbon and glow, official but playful, no text or letters. |

## 6. 实装状态

代码已剥离临时 icon 表达：

1. 新增统一入口：`ocki-mobile/components/ui/SecondBatchIcon.tsx`。
2. 段位卡从 `Ionicons ribbon` 改为 `rank_{id}.png`。
3. 成就定义从 emoji 字段改为 `iconId`，页面通过正式素材路径渲染。
4. 广场消息类型从 emoji 字段改为 `iconId`，消息卡通过正式素材路径渲染。
5. 当前 runtime 目录内为占位 PNG，等待 source -> review -> approved runtime 的正式替换。

## 7. 验收标准

1. 所有 icon 在 24px、32px、52px、68px 下主体清晰，不依赖文字识别。
2. 透明边缘干净，无白边、黑边、锯齿或残留背景。
3. 与现有六力 icon、NPC 头像、任务封面保持同一儿童友好视觉系统。
4. 文件名、目录、id 与本表完全一致。
5. 替换正式图后，运行 `npm.cmd run typecheck` 和主要页面预览，确认静态 require 与展示尺寸正常。
