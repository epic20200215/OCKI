# OCKI V1 美术素材需求文档

本文档用于当前版本的外部生图交付。请直接按这里的尺寸、路径、透明要求、容量预算和 prompt 执行出图。

## 全局风格总规则

- Use a hand-drawn children-illustration style with playful warmth, clear trustworthiness, and low visual complexity.
- Combine soft sketch-like line art with flat color fills, keeping the linework slightly organic and gently wobbled instead of mechanically straight.
- Use clear, visible outlines that are slightly chunky to match the OCKI UI's bold bordered cards, buttons, and sticker-like icons.
- The outline should read more like a friendly thick UI sticker edge than a delicate editorial line, but it must not become comic-book aggressive or harsh black inking.
- Keep the overall image simple, warm, readable, and friendly rather than flashy or dramatic.
- If a new NPC does not yet have dedicated concept art, treat the approved Yaya runtime assets as the style anchor for line weight, face rendering softness, crop stability, and transparent cutout cleanliness, while preserving the new NPC's own identity cues.
- Using Yaya as a style anchor must never copy her hairstyle, scarf, face, or silhouette. It only anchors the visual system, not the character identity.

## 渲染与构图规则

- Prefer flat fill shapes with only light gradients and soft shadows; never use thick paint texture or heavy rendering.
- Preserve high negative space so mobile UI can layer on top without visual crowding.
- Keep detail density intentionally low and avoid information overload in both characters and scenes.
- Shapes should stay rounded, simplified, and immediately readable on small mobile cards.
- Important silhouettes, faces, accessories, and foreground props should keep a stable dark outline so they still read clearly on pastel UI backgrounds.

## 色彩规则

- Control the main palette to roughly 4 to 6 core colors inside a single image.
- Base the palette on the current OCKI UI system: cream and soft lilac surfaces, with sky blue, lavender purple, lemon yellow, mint green, and warm peach as supporting tones.
- Do not force blue to dominate every image. Use blue, purple, yellow, mint, and peach in a balanced playful way that matches the existing UI cards and backgrounds.
- Keep saturation generally soft to medium, then use small local highlights instead of making the whole image loud.
- Avoid muddy grays, neon palettes, or overly dark value ranges.

## 画面洁净规则

- Use a clean background or a composition that naturally leaves overlay-friendly empty space for UI.
- Keep every generated asset free of text, labels, interface chrome, badges, and ornamental frames.
- Ensure the image still looks calm and usable after export compression.
- For assets that do not need a background, such as character portraits or standalone props, the final runtime image must use a real transparent alpha channel instead of a colored backdrop.
- Transparent assets must be tightly cropped around the useful subject with only a small safe breathing margin, not large empty transparent padding.
- Transparent character assets must not leave detached paint flecks, corner residue, floating brush marks, or leftover background fragments after cutout.

## 禁止项

- No complex texture, no photorealistic lighting, no realistic anatomy or fashion-illustration proportion, and no excessive micro-detail.
- No dark fantasy, no cyberpunk, no horror, no militarized styling, no gritty realism, and no glossy 3D toy rendering.
- No text, watermark, speech bubbles, logos, UI components, decorative borders, or QR-like symbols inside the artwork.
- No scary expressions, body horror, threatening poses, crowded scenes, or chaotic background clutter that reduces readability.

## 豆包模型选择规则

- 默认主模型：`doubao-seedream-4.5`
- 免费额度耗尽或模型不可用时的回退模型：`doubao-seedream-4.0`
- 高价值品牌素材专用模型：`doubao-seedream-5.0-lite`
- 普通批量素材默认先走 4.5，再退 4.0。不要把 5.0-lite 当作常规批量生图默认模型。
- 只有品牌级关键素材才优先使用 5.0-lite，例如奥奇小章鱼、品牌主视觉、宣传级 key art，或明确标记为 premium 的素材。
- 当前版本的常规 NPC 小头像、NPC 对话半身像、今日速递封面、任务封面、关键步骤插图，均按“先 4.5、再 4.0”的顺序处理。

## 透明通道与背景规则

- 人物类素材在运行时必须是透明背景，包括 NPC 小头像和 NPC 对话半身像。
- 目前 Seedream 4.5 的实际测试结果是：返回图片为不透明 RGB 图，未直接返回 alpha 通道。
- 官方公开文档列出了 `prompt`、`reference_images`、`size`、`response_format` 等参数，但没有透明背景或 alpha 输出参数说明。
- 因此当前流程应视为：Seedream 负责生成主体画面，透明人物稿需要后处理抠图或外部工具导出透明 PNG。
- 交付时必须提供真实透明 PNG，不接受白底或纯色底人物图直接入库。
- 非透明叙事图仍按封面图处理，运行时格式保持 WebP。

## 交付与实装规则

- 最终要替换的是运行时真实路径下的文件，而不是 review 图或源图缓存。
- 一旦单张素材验收通过，应直接覆盖 `assets/images/generated/...` 下对应占位图，并保持目标文件名不变。
- `assets/images/generated/_png-templates/...` 只是外部交付参考底板，不是应用最终运行文件。
- review 源图可以保留在 `assets/.generated-cache/review/`，但发布时真正被应用加载的是 `assets/images/generated/...` 下的运行时文件。
- 人物透明图请在替换前裁掉多余透明边，并控制到预算体积以内。
- 若仍是空白占位图，或仍是白底人物图，发布校验必须继续失败。

## 当前版本 NPC 素材范围结论

- 当前版本每个首发 NPC 默认需要两类素材：1 张默认小头像 + 3 张剧情对话半身像。
- 当前版本不做全身立绘。
- 3 个固定表情为：默认友好、思考/担忧、开心/庆祝。
- 如果某个任务节点的情绪无法被这 3 个固定表情准确替代，可以新增额外表情，但必须在素材规格中写清楚 `exceptionReason`，说明为什么不能用默认或思考态替代。
- 丫丫的 `sad` 已被批准为首主线 B01 的额外表情，因为宠物走失求助的难过/焦急与默认友好态、思考态都不是同一种情绪。
- 奥奇是 P0 陪伴角色，出现频率最高，允许后续扩展更丰富表情；但每新增一种奥奇表情，都必须同步补代码枚举、任务调用点、素材规格和运行时验收清单。
- 为避免同一角色在不同表情下长相漂移，同一角色的全部形态必须作为同一个需求单一起发给生图模型或外部工具。
- 换言之，不能把“同一角色的不同表情”拆成几个独立订单分别出图，否则一致性风险过高。
- 小头像与对话半身像虽然属于同一角色整包，但用途不同：小头像必须严格居中、正面、无朝向偏置；对话半身像则允许轻微动作和轻微朝向。

## NPC 生图偏差复盘与通用规避规则

- 先锁定同角色整包的构图系统，再做表情变化。默认图、思考图、庆祝图必须共享同一套镜头距离、头身比例、肩宽、下半身裁切深度和底边位置。
- 头部、头发外轮廓、抬手、前臂、围巾结、包带等关键轮廓必须完整留在画布内，并且要有少量安全边距，不能贴边，更不能被裁掉。
- 不要把装饰性元素烘焙进角色半身像里。气泡、文字、漂浮图标、彩纸、徽章等如果不是明确需求，一律禁止直接画进人物素材。
- 对话半身像的底部要适配矩形 UI 演出，禁止圆弧徽章底。底边应是自然的直线式半身裁切。
- 小头像和对话半身像要分开约束。小头像要求正面、居中、无朝向偏置；对话半身像允许轻微动作，但要保持可镜像使用。
- 思考态不等于难过。若需求是专注、分析、推理，表情应优先使用眉心微收、眼神集中、嘴角放平，而不是下压嘴角的失落表情。
- 庆祝态优先靠人物动作表达，不要靠旁白气泡表达。可用轻握拳、靠近胸前的小道具、肩颈姿态变化来传达开心，不要额外塞 UI 风格的气泡。
- 如果模型已经生成了正确表情，但比例或边距不稳，优先先做二次落版验证；如果源图本身就把轮廓压到边缘，再重生，不要反复用缩放补救一个先天缺边的源图。

## 首批任务对白演出新增素材结论

- 当前首批任务的结构化对白已经实际使用 `npc_ocki`、`npc_tuantuan`、`npc_maimai`、`npc_mumu`，不能再只按 `丫丫 / 阿禾 / 果果 / 米洛` 四个发起 NPC 备图。
- `npc_ocki` 是 P0：当前运行时至少需要 `avatar + default + concerned + celebrate`。奥奇允许后续追加更丰富表情，但不得在没有代码接入和任务调用点的情况下先做散装素材。
- `npc_tuantuan`、`npc_maimai`、`npc_mumu` 是 P2 辅助角色：当前按标准 3 表情生产，即 `default / concerned / celebrate`。
- 若后续某个 P2 NPC 出现 `sad`、`surprised` 等额外表情，必须先证明 default 或 concerned 无法替代，再写入独立制作需求。
- 当前阶段如果素材还没补齐，任务对白可以先使用内置 fallback 形象承接结构化对白，但这只能当占位方案，不能作为首发完成态。

## 共享基础 Prompt

以下是所有素材共享的基础 prompt。每个具体素材只需要在此基础上追加各自的差异化 brief，不需要重复整段世界观背景介绍。

```text
OCKI is a warm child-safe exploration world where AI tools help young investigators notice clues, verify ideas, and solve friendly community missions. Use a hand-drawn children-illustration style with playful warmth, clear trustworthiness, and low visual complexity. Combine soft sketch-like line art with flat color fills, keeping the linework slightly organic and gently wobbled instead of mechanically straight. Use clear, visible outlines that are slightly chunky to match the OCKI UI's bold bordered cards, buttons, and sticker-like icons. The outline should read more like a friendly thick UI sticker edge than a delicate editorial line, but it must not become comic-book aggressive or harsh black inking. Keep the overall image simple, warm, readable, and friendly rather than flashy or dramatic. If a new NPC does not yet have dedicated concept art, treat the approved Yaya runtime assets as the style anchor for line weight, face rendering softness, crop stability, and transparent cutout cleanliness, while preserving the new NPC's own identity cues. Using Yaya as a style anchor must never copy her hairstyle, scarf, face, or silhouette. It only anchors the visual system, not the character identity. Prefer flat fill shapes with only light gradients and soft shadows; never use thick paint texture or heavy rendering. Preserve high negative space so mobile UI can layer on top without visual crowding. Keep detail density intentionally low and avoid information overload in both characters and scenes. Shapes should stay rounded, simplified, and immediately readable on small mobile cards. Important silhouettes, faces, accessories, and foreground props should keep a stable dark outline so they still read clearly on pastel UI backgrounds. Control the main palette to roughly 4 to 6 core colors inside a single image. Base the palette on the current OCKI UI system: cream and soft lilac surfaces, with sky blue, lavender purple, lemon yellow, mint green, and warm peach as supporting tones. Do not force blue to dominate every image. Use blue, purple, yellow, mint, and peach in a balanced playful way that matches the existing UI cards and backgrounds. Keep saturation generally soft to medium, then use small local highlights instead of making the whole image loud. Avoid muddy grays, neon palettes, or overly dark value ranges. Use a clean background or a composition that naturally leaves overlay-friendly empty space for UI. Keep every generated asset free of text, labels, interface chrome, badges, and ornamental frames. Ensure the image still looks calm and usable after export compression. For assets that do not need a background, such as character portraits or standalone props, the final runtime image must use a real transparent alpha channel instead of a colored backdrop. Transparent assets must be tightly cropped around the useful subject with only a small safe breathing margin, not large empty transparent padding. Transparent character assets must not leave detached paint flecks, corner residue, floating brush marks, or leftover background fragments after cutout. No complex texture, no photorealistic lighting, no realistic anatomy or fashion-illustration proportion, and no excessive micro-detail. No dark fantasy, no cyberpunk, no horror, no militarized styling, no gritty realism, and no glossy 3D toy rendering. No text, watermark, speech bubbles, logos, UI components, decorative borders, or QR-like symbols inside the artwork. No scary expressions, body horror, threatening poses, crowded scenes, or chaotic background clutter that reduces readability.
```

## NPC 角色整包需求

- 本节按“角色包”组织，而不是按单张图组织。
- 同一角色的小头像和 3 张对话半身像应视作同一批素材，一起生成、一起验收、一起替换。
- 如使用 Seedream 图生图，请把同一角色的参考图固定住，并一次性输出该角色的全部表情版本。

### 1. 丫丫

- 角色 ID：`npc_yaya`
- 角色重要性：`p1`
- 角色职能：`town_resident`
- 所属区域：`town`
- 种族 / 类型：human-like OCKI town child resident
- 年龄感：slightly older child feel, around 10-12
- 性别表达：girl
- 性格关键词：cheerful, curious, affectionate, easy to worry when someone she loves is in trouble
- 表情制作策略：`standard_3_plus_approved_exception`
- 参考图 1：`concept-art/ocki/丫丫概念图.png`
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 5 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: Yaya is a cheerful OCKI town resident girl and the owner of the lost pet in the first main commission, with a slightly older child age feel, a round bob haircut, a single yellow double-bar hair clip on one side, a bright orange scarf, and a friendly curious smile. Keep the portrait front-facing, visually centered, and stable for avatar use. The character should feel native to the town region of the game world.
```

需要一次性交付以下 5 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_yaya.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_yaya.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_yaya/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_yaya/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default dialogue state, friendly and attentive, matching the approved v2 expression: a gentle closed-mouth smile, calm bright eyes, and a soft welcoming feeling. Keep the pose simple and stable. Use the same upper-body framing ratio as the approved concerned portrait, but reveal a little more torso than the original v2 crop so the overalls and satchel strap read clearly below the scarf.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_yaya/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_yaya/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Focused thinking state for clue analysis. She should look analytical and concentrated, not sad: eyebrows gently drawn toward the center, eyes attentive, mouth relaxed and flat, and one hand can lightly support the chin or hover near the chin in a thinking gesture. Do not use a downturned mouth or a dejected expression.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_yaya/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_yaya/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy completion state matching the approved v2 expression direction: open-mouth delighted smile, bright eyes, and a cheerful fist-up success gesture. Keep the same stable half-body framing system as the rest of the set. The full character silhouette must stay completely inside the frame, with visible breathing room around both sides of the hair, the raised fist hand, and the right-side arm and scarf knot. Do not let any part of the head, hair, hand, arm, or clothing touch or exit the image boundary. Do not add floating bubbles, speech balloons, text, icons, or any side decoration.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · sad

文件路径：`assets/images/generated/common/npc-dialogue/npc_yaya/sad.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_yaya/sad.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
额外表情审批说明：首主线 B01 丫丫刚发现宠物走失，sad 表情代表明显的求助焦急与难过，无法用 default 友好态或 concerned 思考态准确替代。
情绪说明：Sad lost-pet commission state for the very start of the mission. She should look worried and downcast because her pet is missing, but still child-safe and readable: slightly drooped brows, moist or worried eyes, a small tense mouth, shoulders drawn in a little, and hands held close to the chest or lightly clutching the satchel strap. Do not turn this into crying breakdown, panic, or exaggerated despair.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 2. 阿禾

- 角色 ID：`npc_ahe`
- 角色重要性：`p1`
- 角色职能：`farm_keeper`
- 所属区域：`farm`
- 种族 / 类型：human-like OCKI farm resident
- 年龄感：teenage older-brother feel, around 15-17
- 性别表达：boy
- 性格关键词：reliable, patient, practical, warm, steady under pressure
- 表情制作策略：`standard_3`
- 参考图 1：`ocki-mobile/assets/images/generated/common/npcs/npc_yaya.png`
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: A-He is a reliable teenage farm guide boy in the OCKI farm region, around 15-17 in age feel, with a soft light straw hat, short dark hair, a warm cream work shirt, grassy green apron accents, tan strap or overall details, and a steady trustworthy smile. He should feel practical, kind, sun-warmed, and like a patient older brother who is used to caring for seedlings, leaves, and small farm samples. The character should feel native to the farm region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_ahe.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_ahe.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_ahe/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_ahe/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default dialogue state, calm, reliable, and easy to trust, with a gentle closed-mouth smile and attentive eyes as if patiently explaining a farm clue to the player. Keep the pose simple and stable.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_ahe/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_ahe/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Focused thinking state for checking leaf samples or crop clues. He should look analytical and concentrated, not upset: brows gently drawn inward, eyes focused, mouth relaxed and flat, and one hand may hover near the chin or lightly hold a small sample note. Do not use a dejected or downturned-mouth expression.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_ahe/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_ahe/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy success state after a farm mission goes right: a relieved open smile, bright eyes, and a small chest-level celebratory gesture such as one fist lifting slightly or one hand presenting a neat leaf sample. Keep the same stable half-body framing system as the rest of the set. Do not add speech bubbles, text, icons, or extra side decoration.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 3. 果果

- 角色 ID：`npc_guoguo`
- 角色重要性：`p1`
- 角色职能：`forest_scout`
- 所属区域：`forest`
- 种族 / 类型：anthropomorphic squirrel
- 年龄感：young scout feel, around 12-14
- 性别表达：not emphasized; child-friendly woodland scout
- 性格关键词：lively, alert, nimble, brave, investigative, protective of the forest
- 表情制作策略：`standard_3`
- 参考图：当前无固定参考图，如后续补充请与本角色整包素材一起使用。
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: Guoguo is an anthropomorphic squirrel forest guide with a 12-14 age feel, round alert eyes, soft squirrel ears, a fluffy tail, leaf-shaped ear accessories, a short teal cape, a woven waist pouch, and a lively agile body language. Keep the silhouette clearly non-human and child-friendly, with a playful woodland scout vibe rather than a human girl cosplay look. The character should feel native to the forest region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_guoguo.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_guoguo.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_guoguo/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_guoguo/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default dialogue state, lively, alert, and curious, as if sharing forest clues with the player. Keep the squirrel ears, tail base, and woodland guide accessories readable in the half-body framing.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_guoguo/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_guoguo/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Concerned or alert-thinking state, reacting to uncertain clues, strange tracks, or environmental changes in the forest. The expression should feel cautious and investigative rather than scared, while preserving clear squirrel features.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_guoguo/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_guoguo/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy success state, energetic relieved smile with light celebratory movement after a successful forest mission. Keep the woodland guide props and squirrel identity readable instead of drifting toward a human-only silhouette.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 4. 米洛

- 角色 ID：`npc_milo`
- 角色重要性：`p1`
- 角色职能：`town_administrator`
- 所属区域：`town`
- 种族 / 类型：human town administrator
- 年龄感：young adult administrator feel, around 20+
- 性别表达：boy
- 性格关键词：reliable, friendly, clear-spoken, observant, calm under pressure
- 表情制作策略：`standard_3`
- 参考图：当前无固定参考图，如后续补充请与本角色整包素材一起使用。
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: Milo is the human town administrator of OCKI town, with a young adult 20+ age feel, tidy short hair, round bright eyes, a friendly smile, a blue badge, a light uniform jacket, a compact messenger bag, and a small map-pin detail. He should feel reliable, approachable, observant, and like a senior student who knows the town well and can clearly align public tasks for the player. The character should feel native to the town region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_milo.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_milo.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_milo/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_milo/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default dialogue state, composed, professional, and friendly while delivering mission updates.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_milo/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_milo/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Concerned or briefing-serious state, suitable for warning, mission update, or uncertain message moments.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_milo/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_milo/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy success state, cheerful announcer energy for mission completion, unlock, or good-news moments.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 5. 奥奇

- 角色 ID：`npc_ocki`
- 角色重要性：`p0`
- 角色职能：`guide`
- 所属区域：`town`
- 种族 / 类型：cute blue octopus mascot
- 年龄感：ageless mascot companion with a child-friendly mentor feel
- 性别表达：not emphasized
- 性格关键词：warm, curious, patient, encouraging, gently analytical, always on the player's side
- 表情制作策略：`p0_richer_allowed_current_runtime_default_concerned_celebrate`
- 额外表情备注：
  - 奥奇出现频率最高，后续可单独追加 explain / reassure / surprised 等表达，但当前首批运行时先只接 default / concerned / celebrate。
  - 如果新增奥奇表情，需要先补代码枚举、任务调用点、素材规格和运行时验收清单。
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: OCKI is the core mascot guide of the app: a cute blue octopus companion with a rounded head, soft tentacles, friendly large eyes, thick navy outline, flat color blocks, and gentle sticker-like shading. He feels ageless and child-safe, like a warm mentor-friend who patiently explains why each mission step matters. Keep the portrait centered, iconic, transparent, and recognizable at small size. The character should feel native to the town region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_ocki.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_ocki.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_ocki/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_ocki/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default guide state, warm and attentive, with a small friendly smile and open companion posture, suitable for first greeting and calm explanation.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_ocki/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_ocki/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Concerned analytical guide state, not sad: focused eyes, slightly tightened brows or eye shape, one tentacle lifted as if explaining a step, and a calm reassuring posture.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_ocki/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_ocki/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy success state, bright eyes, open cheerful smile, and a small lifted tentacle gesture. Keep the gesture inside the frame and do not add confetti, text, or UI icons.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 6. 团团

- 角色 ID：`npc_tuantuan`
- 角色重要性：`p2`
- 角色职能：`visitor_receptionist`
- 所属区域：`town`
- 种族 / 类型：anthropomorphic rabbit receptionist
- 年龄感：teen receptionist feel, around 16-18
- 性别表达：not emphasized; soft teenage receptionist presentation
- 性格关键词：warm, enthusiastic, comforting, emotionally supportive, good at making strangers feel welcome
- 表情制作策略：`standard_3`
- 参考图：当前无固定参考图，如后续补充请与本角色整包素材一起使用。
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: Tuantuan is the anthropomorphic rabbit visitor receptionist of OCKI town, with a 16-18 teenage age feel, a round face, soft rabbit ears, light brown fur, bright welcoming eyes, a small vest, a hanging message board or badge lanyard, and a warm service-desk presence. Tuantuan should feel enthusiastic, gentle, good at comforting anxious visitors, and naturally inviting rather than childish plush-like. The character should feel native to the town region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_tuantuan.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_tuantuan.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_tuantuan/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_tuantuan/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default receptionist state, warm and welcoming, with a soft smile and open, inviting eyes that make first-time visitors feel immediately received.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_tuantuan/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_tuantuan/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Concerned but supportive state, suitable for comforting a nervous visitor: brows slightly gathered, eyes attentive, and posture gently leaning in to reassure. Do not make the expression sad or frightened.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_tuantuan/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_tuantuan/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy encouragement state, brighter smile and lightly lifted hands, like a receptionist happily telling the player that things are now on track.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 7. 麦麦

- 角色 ID：`npc_maimai`
- 角色重要性：`p2`
- 角色职能：`record_keeper`
- 所属区域：`farm`
- 种族 / 类型：anthropomorphic hamster farm record keeper
- 年龄感：lively junior helper feel, around 12-14
- 性别表达：not emphasized; child-friendly farm helper presentation
- 性格关键词：careful, diligent, neat, a little busy, proud when records are organized
- 表情制作策略：`standard_3`
- 参考图：当前无固定参考图，如后续补充请与本角色整包素材一起使用。
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: Maimai is the anthropomorphic hamster farm record keeper of the wheat farm, with a 12-14 junior helper age feel, short rounded ears, soft warm-brown fur, a darker nose tip, a short tail, a linen short cape, a grain brooch, and a pocket notebook. Maimai should feel diligent, detailed, slightly busy, and very proud when harvest samples and records are sorted correctly. The character should feel native to the farm region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_maimai.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_maimai.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_maimai/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_maimai/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default record-keeper state, earnest and attentive, holding or carrying a small notebook while calmly confirming farm sample details.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_maimai/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_maimai/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Focused checking state, careful and slightly cautious, looking at a note or sample as if verifying whether the record is complete. Avoid sadness or panic.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_maimai/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_maimai/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Happy feedback state, proud and relieved because the records are finally organized, with a small notebook-presenting gesture inside the frame.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

### 8. 木木

- 角色 ID：`npc_mumu`
- 角色重要性：`p2`
- 角色职能：`echo_guardian`
- 所属区域：`forest`
- 种族 / 类型：human forest guardian
- 年龄感：young adult guardian feel, around 20+
- 性别表达：boy
- 性格关键词：steady, observant, restrained, responsible, quietly reassuring
- 表情制作策略：`standard_3`
- 参考图：当前无固定参考图，如后续补充请与本角色整包素材一起使用。
- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 4 张图中保持一致，只允许表情和轻微动作变化。
- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。

角色共享差异化 brief：

```text
Character brief: Mumu is the human echo guardian of the forest region, with a young adult 20+ age feel, deep green short hair, gentle smiling eyes, a small bridge strip on the nose, leather shoulder protection, a mushroom-button pouch, and rope-tied boots. He should feel steady, observant, restrained, safe, and like someone who first helps the player clarify boundaries before acting. The character should feel native to the forest region of the game world.
```

需要一次性交付以下 4 张：

1. 默认小头像

文件路径：`assets/images/generated/common/npcs/npc_mumu.png`
PNG 模板：`assets/images/generated/_png-templates/common/npcs/npc_mumu.png`
运行时尺寸：`512x512`
背景：`transparent`
格式：`png`
体积预算：`100 KB`
用途：通讯列表、线程头、小尺寸头像位。
额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。
底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。

1. 对话半身像 · default

文件路径：`assets/images/generated/common/npc-dialogue/npc_mumu/default.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_mumu/default.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Default guardian state, calm and steady, like he is first helping the player establish the right boundary before acting.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · concerned

文件路径：`assets/images/generated/common/npc-dialogue/npc_mumu/concerned.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_mumu/concerned.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Observant analytical state, serious and composed while judging unclear forest clues or explaining rule boundaries. The mood should be careful, not scared.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

1. 对话半身像 · celebrate

文件路径：`assets/images/generated/common/npc-dialogue/npc_mumu/celebrate.png`
PNG 模板：`assets/images/generated/_png-templates/common/npc-dialogue/npc_mumu/celebrate.png`
运行时尺寸：`768x1152`
背景：`transparent`
格式：`png`
体积预算：`300 KB`
情绪说明：Relieved success state, a small assured smile and relaxed shoulders because the forest boundary or sample judgment is now clear. Keep it understated and safe.
用途：任务内剧情对话的大尺寸角色演出。
额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。
底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。

## 皮肤与 UI 通用素材需求

- 本节已按你这轮要求重新分流为：`已生成可直接使用`、`待重制`、`仍在调用但暂不新开生图需求`、`已确认未调用而移出文档`。
- 上一版出现过的 UI 小素材并没有消失，只是其中一部分已经生成完成，因此从“待制作需求”改成了“已就绪素材清单”。
- `用户 male/female 头像`、`顶部状态栏 3 个图标`、`六大能力图标` 已生成并在运行时代码中直接引用，本版不再给它们重新派单。

### 已生成并直接使用的素材

1. `ocki-male`

- 运行时路径：`assets/images/ocki-male.png`
- 运行时尺寸：`512x512`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/art/OckiMascot.tsx`、`lib/ui-editor/bundledAssets.ts`

1. `ocki-female`

- 运行时路径：`assets/images/ocki-female.png`
- 运行时尺寸：`512x512`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/art/OckiMascot.tsx`、`lib/ui-editor/bundledAssets.ts`

1. `ocki-icon-streak`

- 运行时路径：`assets/images/ocki-icon-streak.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于顶部状态栏。

1. `ocki-icon-gem`

- 运行时路径：`assets/images/ocki-icon-gem.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于顶部状态栏。

1. `ocki-icon-energy`

- 运行时路径：`assets/images/ocki-icon-energy.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于顶部状态栏。

1. `ocki-icon-autonomy`

- 运行时路径：`assets/images/ocki-icon-autonomy.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。

1. `ocki-icon-questioning`

- 运行时路径：`assets/images/ocki-icon-questioning.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。

1. `ocki-icon-judgment`

- 运行时路径：`assets/images/ocki-icon-judgment.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。

1. `ocki-icon-creativity`

- 运行时路径：`assets/images/ocki-icon-creativity.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。

1. `ocki-icon-perception`

- 运行时路径：`assets/images/ocki-icon-perception.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。

1. `ocki-icon-collaboration`

- 运行时路径：`assets/images/ocki-icon-collaboration.png`
- 运行时尺寸：`128x128`
- 当前处理：已生成，直接沿用，不再重复生图。
- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。

### 当前需要新建或重制的素材

1. `icon`

- 运行时路径：`assets/images/icon.png`
- 源稿路径：`assets/.generated-cache/sources/app-foreground.png`
- 运行时尺寸：`1024x1024`
- 背景：`#D9D3E5`
- 源格式：`png`
- 生图尺寸：`1024x1024`
- 质量档位：`high`
- 体积预算：`500 KB`
- 状态：`待品牌定稿后重制`
- 原因：当前 App 主图标仍是临时资源，等新版奥奇形象锁定后再统一重做。

```text
Create production-ready art for OCKI, a children's AI learning app. The mascot is a cute blue octopus with a rounded head, soft tentacles, friendly large eyes, thick navy outline, flat color blocks, and gentle sticker-like shading. Keep the style clean, premium, playful, and consistent across assets. Do not add any text, watermark, border, or background clutter. Show a centered bust portrait of the OCKI octopus mascot. Transparent background. Designed to work as an app icon foreground asset.
```

1. `ocki-start`

- 运行时路径：`assets/images/ocki-start.png`
- 源稿路径：`assets/.generated-cache/sources/splash-scene.png`
- 运行时尺寸：`1536x2048`
- 背景：`#D9D3E5`
- 源格式：`png`
- 生图尺寸：`1536x2048`
- 质量档位：`high`
- 体积预算：`700 KB`
- 状态：`待重新设计`
- 原因：当前是产品启动页临时素材，构图过于简单，需要按新版启动页体验重做。
- 启动页方向：改成更强的首屏沉浸感，保留大面积留白给系统启动阶段，同时让奥奇成为第一视觉中心。

```text
Create production-ready art for OCKI, a children's AI learning app. The mascot is a cute blue octopus with a rounded head, soft tentacles, friendly large eyes, thick navy outline, flat color blocks, and gentle sticker-like shading. Keep the style clean, premium, playful, and consistent across assets. Do not add any text, watermark, border, or background clutter. Create a premium portrait-oriented launch illustration for the first screen of the app. Show the OCKI mascot as the clear visual center entering a stitched learning world, with layered paper-cut paths, stitched stars, map scraps, and soft handcrafted depth. Use a soft lilac background, keep the composition calm and immersive, and reserve generous top and bottom breathing room for system launch display cropping.
```

1. `ocki-small`

- 运行时路径：`assets/images/ocki-small.png`
- 源稿路径：`assets/.generated-cache/sources/app-foreground.png`
- 运行时尺寸：`512x512`
- 背景：`#00000000`
- 源格式：`png`
- 生图尺寸：`1024x1024`
- 体积预算：`300 KB`
- 质量档位：`high`
- 状态：`待品牌定稿后重制`
- 原因：当前是临时小奥奇资源，等新版奥奇形象锁定后再统一重做。

```text
Create production-ready art for OCKI, a children's AI learning app. The mascot is a cute blue octopus with a rounded head, soft tentacles, friendly large eyes, thick navy outline, flat color blocks, and gentle sticker-like shading. Keep the style clean, premium, playful, and consistent across assets. Do not add any text, watermark, border, or background clutter. Show a centered bust portrait of the OCKI octopus mascot. Transparent background. Designed to work as an app icon foreground asset.
```

### 已核实仍在运行时调用的临时资产

1. `ocki-map-mini`

- 运行时路径：`assets/images/ocki-map-mini.png`
- 运行时尺寸：`512x512`
- 状态：`已核实仍在调用`
- 用途：`components/art/NewsCoverArt.tsx`、`app/(db)/(tabs)/index.tsx`
- 处理结论：继续保留在正式需求里；它已不再作为 UI 编辑器临时素材跟踪。

### 不需要用生图模型制作的衍生资产

- 这一组不再占用美术生图需求名额，统一在最终 `icon / 奥奇主前景图` 定稿后由设计或工程侧导出。

1. `android-icon-foreground`

- 运行时路径：`assets/images/android-icon-foreground.png`
- 运行时尺寸：`1024x1024`
- 用途：`app.json -> expo.android.adaptiveIcon.foregroundImage`
- 制作方式：不走生图模型，直接从最终定稿的奥奇主前景图导出透明前景层。

1. `android-icon-monochrome`

- 运行时路径：`assets/images/android-icon-monochrome.png`
- 运行时尺寸：`1024x1024`
- 用途：`app.json -> expo.android.adaptiveIcon.monochromeImage`
- 制作方式：不走生图模型，基于最终定稿主图手工或脚本导出单色高对比版本。

1. `favicon`

- 运行时路径：`assets/images/favicon.png`
- 运行时尺寸：`1024x1024`
- 用途：`app.json -> expo.web.favicon`
- 制作方式：不走生图模型，直接由最终 `icon` 主图缩放导出。

### 已移出当前正式需求文档的素材

1. `splash-icon`

- 原路径：`assets/images/splash-icon.png`
- 处理结论：当前代码未发现运行时引用，本版需求文档不再继续跟踪。

1. `ocki-map`

- 原路径：`assets/images/ocki-map.png`
- 状态：`已移出正式需求`
- 用途：原本只用于 `lib/ui-editor/bundledAssets.ts`，现因 UI 编辑器后续重做为 GM 工具而移除。

## 速递封面

- 素材类型：16:9 非透明世界反馈封面。
- 画面要求：给标题和按钮保留可叠加留白，不要做满版拥挤构图。

### 1. 玩家高光

- ID：`player_highlight`
- Runtime file：`assets/images/generated/common/news/player_highlight.webp`
- PNG handoff template：`assets/images/generated/_png-templates/common/news/player_highlight.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Story beat: Show a celebratory mission recap scene with warm confetti energy, achievement stamps, and a proud child-safe explorer vibe.
```

### 2. 世界回响

- ID：`task_feedback`
- Runtime file：`assets/images/generated/common/news/task_feedback.webp`
- PNG handoff template：`assets/images/generated/_png-templates/common/news/task_feedback.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Story beat: Show a friendly OCKI world message scene with floating reply bubbles, warm correspondence energy, and a premium playful mail-delivery vibe.
```

### 3. 区域变化

- ID：`region_unlock`
- Runtime file：`assets/images/generated/common/news/region_unlock.webp`
- PNG handoff template：`assets/images/generated/_png-templates/common/news/region_unlock.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Story beat: Show a whimsical map scene where a new region tile lights up, paths unfold, and exploration energy expands into the world.
```

### 4. 成就更新

- ID：`achievement_unlock`
- Runtime file：`assets/images/generated/common/news/achievement_unlock.webp`
- PNG handoff template：`assets/images/generated/_png-templates/common/news/achievement_unlock.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Story beat: Show a celebratory reward board with ribbons, stars, and scrapbook-like progress marks in a premium children's app style.
```

## 任务封面

- 素材类型：16:9 非透明任务封面。
- 画面要求：突出一个清晰任务场景，不要退化成单个物件特写。

### 1. 新调查官的委托

- ID：`onboarding_intro_new_investigator`
- Task ID：`onboarding_intro_new_investigator`
- Region：`town`
- Runtime file：`assets/images/generated/task-exclusive/onboarding_intro_new_investigator/task-cover.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/onboarding_intro_new_investigator/task-cover.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Task brief: Show a welcoming town-center briefing scene where OCKI introduces a new investigator to the world and points out the key places nearby. The scene should clearly belong to the town region of the game world.
```

### 2. 寻找走失的宠物

- ID：`task_main_lost_pet_basic`
- Task ID：`task_main_lost_pet_basic`
- Region：`town`
- Runtime file：`assets/images/generated/task-exclusive/task_main_lost_pet_basic/task-cover.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_main_lost_pet_basic/task-cover.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Task brief: Show a playful town search scene with clue markers, a worried pet owner, and the beginning of a child-safe investigation. The scene should clearly belong to the town region of the game world.
```

### 3. 叶片信号整理

- ID：`task_daily_farm_leaf_signal_sort`
- Task ID：`task_daily_farm_leaf_signal_sort`
- Region：`farm`
- Runtime file：`assets/images/generated/task-exclusive/task_daily_farm_leaf_signal_sort/task-cover.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_daily_farm_leaf_signal_sort/task-cover.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Task brief: Show a farm sorting scene with leaf  samples, tidy baskets, and a calm nature-tech helper atmosphere. The scene should clearly belong to the farm region of the game world.
```

### 4. 林地水源巡查

- ID：`task_daily_forest_water_source_check`
- Task ID：`task_daily_forest_water_source_check`
- Region：`forest`
- Runtime file：`assets/images/generated/task-exclusive/task_daily_forest_water_source_check/task-cover.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_daily_forest_water_source_check/task-cover.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Task brief: Show a forest water inspection scene with streams, clue tools, and careful observation energy in a premium playful style. The scene should clearly belong to the forest region of the game world.
```

### 5. 果园 AI 医生

- ID：`task_main_orchard_ai_doctor`
- Task ID：`task_main_orchard_ai_doctor`
- Region：`farm`
- Runtime file：`assets/images/generated/task-exclusive/task_main_orchard_ai_doctor/task-cover.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_main_orchard_ai_doctor/task-cover.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Task brief: Show an orchard diagnosis scene where a young investigator compares tree clues with a friendly AI helper station. The scene should clearly belong to the farm region of the game world.
```

### 6. 森林水质 AI 检查

- ID：`task_main_forest_water_ai_check`
- Task ID：`task_main_forest_water_ai_check`
- Region：`forest`
- Runtime file：`assets/images/generated/task-exclusive/task_main_forest_water_ai_check/task-cover.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_main_forest_water_ai_check/task-cover.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`280 KB`

差异化 prompt 细节：

```text
Task brief: Show a forest stream check scene combining nature clues and a friendly AI analysis tool in a calm adventurous composition. The scene should clearly belong to the forest region of the game world.
```

## 关键步骤插图

- 素材类型：16:9 非透明关键步骤插图。
- 画面要求：突出一步具体动作，不要做成静态说明卡。

### 1. 奥奇先来见你

- ID：`onboarding_intro_new_investigator_A01`
- Task ID：`onboarding_intro_new_investigator`
- Step ID：`A01`
- Region：`town`
- Phase：`welcome`
- Runtime file：`assets/images/generated/task-exclusive/onboarding_intro_new_investigator/steps/A01.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/onboarding_intro_new_investigator/steps/A01.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show OCKI greeting a brand-new young investigator in the center of town, setting a warm first-mission tone and pointing out the world around them. The scene should clearly belong to the town region of the game world. This moment belongs to the welcome phase of the mission.
```

### 2. 生成宠物藏身点预测助手

- ID：`task_main_lost_pet_basic_B05`
- Task ID：`task_main_lost_pet_basic`
- Step ID：`B05`
- Region：`town`
- Phase：`generate`
- Runtime file：`assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/B05.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_main_lost_pet_basic/steps/B05.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show a mission workstation where a young investigator turns cleaned clue cards into a  pet-hiding prediction ai-model, with playful town evidence all around. The scene should clearly belong to the town region of the game world. This moment belongs to the generate phase of the mission.
```

### 3. 检查预测助手的质量

- ID：`task_main_lost_pet_basic_B06`
- Task ID：`task_main_lost_pet_basic`
- Step ID：`B06`
- Region：`town`
- Phase：`quality_check`
- Runtime file：`assets/images/generated/task-exclusive/task_main_lost_pet_basic/steps/B06.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_main_lost_pet_basic/steps/B06.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show a careful validation moment where the young investigator reviews cleaned clue boards and checks whether the prediction ai-model is trustworthy enough to use. The scene should clearly belong to the town region of the game world. This moment belongs to the quality_check phase of the mission.
```

### 4. 生成叶片信号助手

- ID：`task_daily_farm_leaf_signal_sort_E06`
- Task ID：`task_daily_farm_leaf_signal_sort`
- Step ID：`E06`
- Region：`farm`
- Phase：`generate`
- Runtime file：`assets/images/generated/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E06.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E06.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show a farm-side helper station where sorted leaf samples are being turned into a friendly AI-model for pattern reading. The scene should clearly belong to the farm region of the game world. This moment belongs to the generate phase of the mission.
```

### 5. 检查叶片信号助手

- ID：`task_daily_farm_leaf_signal_sort_E07`
- Task ID：`task_daily_farm_leaf_signal_sort`
- Step ID：`E07`
- Region：`farm`
- Phase：`quality_check`
- Runtime file：`assets/images/generated/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E07.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_daily_farm_leaf_signal_sort/steps/E07.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show a calm quality-check scene in the farm region where a young investigator inspects the cleaned leaf before trusting the ai-model. The scene should clearly belong to the farm region of the game world. This moment belongs to the quality_check phase of the mission.
```

### 6. 生成水源巡查助手

- ID：`task_daily_forest_water_source_check_F06`
- Task ID：`task_daily_forest_water_source_check`
- Step ID：`F06`
- Region：`forest`
- Phase：`generate`
- Runtime file：`assets/images/generated/task-exclusive/task_daily_forest_water_source_check/steps/F06.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_daily_forest_water_source_check/steps/F06.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show a forest observation table where stream samples and note cards are being assembled into a friendly water-source inspection ai-model. The scene should clearly belong to the forest region of the game world. This moment belongs to the generate phase of the mission.
```

### 7. 检查水源巡查助手

- ID：`task_daily_forest_water_source_check_F07`
- Task ID：`task_daily_forest_water_source_check`
- Step ID：`F07`
- Region：`forest`
- Phase：`quality_check`
- Runtime file：`assets/images/generated/task-exclusive/task_daily_forest_water_source_check/steps/F07.webp`
- PNG handoff template：`assets/images/generated/_png-templates/task-exclusive/task_daily_forest_water_source_check/steps/F07.png`
- Runtime size：`768x432`
- Final runtime format：`webp`
- Background：`opaque`
- Runtime size budget：`240 KB`

差异化 prompt 细节：

```text
Step brief: Show a forest quality-check moment where the investigator compares cleaned stream clues and decides whether the generated inspection ai-model is reliable. The scene should clearly belong to the forest region of the game world. This moment belongs to the quality_check phase of the mission.
```

