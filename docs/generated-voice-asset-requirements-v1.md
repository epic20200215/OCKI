# OCKI V1 角色通用配音需求文档

本文档定义首版角色通用配音的范围、命名、目录、交付格式和验收标准。目标不是长对白，而是面向互动界面的高频短语音。

## 1. 交付目标

- 为 OCKI NPC 提供一组可复用的短语音资产。
- 第一期只覆盖对话交互中最常用的三类语气型配音：打招呼、思考、庆祝。
- 丫丫在第一期额外增加一条 `sad` 语气词，用于轻度难过、失落或担心时的对话反馈。
- 所有素材都要适配移动端即点即播场景，短、清晰、情绪明确。

## 2. 当前范围

首版只做通用型短配音，不做长段落台词。

### 2.1 第一期开口范围

- `greeting`
- `thinking`
- `celebrate`
- `sad`（仅 `npc_yaya` 第一期开启）

说明：

- `greeting`：进入对话、切入互动、轻招呼
- `thinking`：查看线索、思考、等待、轻分析
- `celebrate`：完成反馈、开心确认、轻胜利反应
- `sad`：轻度难过、失落、担心或安静受挫，不是大哭或强烈悲伤

当前版本先不制作以下类型：

- 长句对白
- 感谢、夸奖、鼓励整句
- 系统播报句
- 非人声 UI 音效

## 3. 文件格式与收尾规则

- 临时审核文件：`mp3`
- 正式 runtime 文件：首版沿用 `mp3`
- 采样率：`24000`
- 目标响度：后续统一归一化，首版先保留服务端原始输出
- 单条正式资源建议控制在 `120 KB` 以内，尽量避免大段尾音和长静音
- 不对单条配音设置硬性时长上限，不允许为了卡时长提前掐断尾音
- 每条配音必须等内容自然说完、尾音自然收掉后再停止
- 若存在轻微自然余韵，可以保留；优先保证“完整放完”，再考虑压缩长度

## 4. 目录规则

### 4.1 临时审核目录

用于试听、A/B 对比、失败样本保留和 prompt 调参，不直接被应用加载。

```text
assets/.generated-cache/audio/tts-review/
```

推荐用途：

- `experiments/voice-lines/`: 正常短语音测试
- `experiments/sfx-attempts/`: “音效化尝试”测试
- `characters/<npcId>/`: 某角色的一轮候选音频、试听记录、对比结果

### 4.2 正式 runtime 目录

正式目录必须按角色和语义类别摆放，方便后续版本增量替换。若某条配音通过人工审核，则直接落到以下正式路径。

```text
assets/sounds/voices/characters/<npcId>/
  reactions/
```

示例：

- `assets/sounds/voices/characters/npc_yaya/reactions/greeting.mp3`
- `assets/sounds/voices/characters/npc_yaya/reactions/thinking.mp3`
- `assets/sounds/voices/characters/npc_yaya/reactions/celebrate.mp3`
- `assets/sounds/voices/characters/npc_yaya/reactions/sad.mp3`

当前确认规则：

- 若后续生成的配音通过人工审核，就直接放入 `assets/sounds/voices/characters/<npcId>/reactions/`
- 第一阶段正式文件名固定为：
  - `greeting.mp3`
  - `thinking.mp3`
  - `celebrate.mp3`
  - `sad.mp3`（目前仅丫丫启用）

## 5. 命名规则

- 文件名只写语义，不写模型名、日期或版本号
- 版本信息留在临时审核目录或清单文件中，不进入正式 runtime 文件名
- 统一使用小写 snake_case

第一期推荐命名：

- `greeting.mp3`
- `thinking.mp3`
- `celebrate.mp3`
- `sad.mp3`（目前仅丫丫启用）

## 6. 角色包组织方式

首发通用配音按角色包管理。每个角色都交付同一套语义清单，以便后续在运行时只切角色，不改调用逻辑。

首发角色：

- `npc_yaya`
- `npc_ahe`
- `npc_guoguo`
- `npc_milo`

## 7. 角色设定与第一期短句清单

以下清单是第一期要实际制作的 spoken text。默认每个角色做 3 条，对应 `greeting / thinking / celebrate`；丫丫额外增加 1 条 `sad`。

### Yaya (`npc_yaya`)

- 中文名：丫丫
- 性别：女
- 种族：人类
- 年龄段：大童，约 10-12 岁
- 音色方向：明亮、热情、友好、轻快、带一点好奇

第一期短句：

- `greeting`: `Hi~`
- `thinking`: `嗯——`
- `celebrate`: `哇哦！`
- `sad`: `唔……`

### A-He (`npc_ahe`)

- 中文名：阿禾
- 性别：男
- 种族：人类
- 年龄段：大童，约 11-13 岁
- 音色方向：可靠、温和、踏实、朴实、有耐心

第一期短句：

- `greeting`: `你好啊`
- `thinking`: `嗯……`
- `celebrate`: `太好了！`

### Guoguo (`npc_guoguo`)

- 中文名：果果
- 性别：女
- 种族：拟人生物
- 生物原型：松鼠
- 年龄段：少年感，约 12-14 岁
- 音色方向：灵动、机敏、轻盈、警觉、带探索感
- 设定补充：不是人类小女孩，而是“会说话的拟人松鼠森林向导”；说话要清楚可懂，但听感上不能和人类完全一样，要有一点动画片里“动物说人话”的异种感
- 声音质感补充：允许略微前置、轻亮、弹跳式的口腔质感，允许一点点怪异和生物感，但不能变成听不清内容的动物叫声或搞笑变调效果
- 当前选声基准：以 `round-001 / candidate-a-vv-uranus / greeting.mp3` 的听感为当前参考锚点，后续果果整包都在这个方向上微调，不再偏向更重的变调感

第一期短句：

- `greeting`: `嗨~`
- `thinking`: `嗯？`
- `celebrate`: `耶！`

### Milo (`npc_milo`)

- 中文名：米洛
- 性别：男
- 种族：人类
- 年龄段：大童，约 11-13 岁
- 音色方向：清晰、利落、友善、稳妥、轻播报感

第一期短句：

- `greeting`: `哈喽~`
- `thinking`: `让我想想……`
- `celebrate`: `好耶！`

## 8. 通用型 prompt 准则

全局风格要求：

- 卡通化、童趣、温暖、可信任
- 听感像“陪伴型角色”，不是客服，也不是正式播报员
- 情绪要可读，但不要表演过火
- 要适合短促点击后的即时反馈
- 在手机外放下也要听得清，不要过多气声和含混尾音

统一 brief：

```text
Cartoonized child-safe NPC voice for a warm exploration game. Delivery should feel playful, friendly, and emotionally clear within a very short clip. Keep the voice light, rounded, and companion-like, with a small smile in the tone, clean articulation, and no adult broadcaster feel. Prioritize warmth, trust, clarity, and a little童趣. Suitable for reaction fillers, short greetings, thanks, praise, and encouragement in mobile dialogue interactions.
```

文本改写原则：

- 不把导演说明直接塞进朗读文本
- 用标点控制语气，不靠长句解释
- 允许轻微拖音，但不要让同一个字拖太长
- 例如：
  - `Hi~`
  - `嗯——`
  - `哇哦！`
  - `谢谢你~`
  - `你真棒！`
  - `加油哦！`

## 9. 个性化 prompt

### Yaya (`npc_yaya`)

- 关键词：明亮、热情、友好、好奇、轻快
- 不要做成尖锐吵闹型小女孩

```text
Yaya is a cheerful town helper girl. Her voice should feel bright, curious, welcoming, and gently energetic, like an older child guide who likes helping people notice clues. Keep the tone sunny and quick to respond, with a soft smile and friendly lift at sentence endings. Celebration should feel sparkling rather than loud. Thinking clips should feel curious and focused, not worried or sad.
```

### A-He (`npc_ahe`)

- 关键词：可靠、温和、踏实、耐心、朴实
- 不要做成低沉成熟大叔感

```text
A-He is a reliable farm keeper boy. His voice should feel steady, kind, sun-warmed, and dependable, with a grounded rhythm and a practical helper vibe. Keep him gentle and reassuring rather than overly excited. Celebration should feel satisfied and wholesome. Thinking clips should sound careful and attentive, like checking samples or sorting clues, not stiff or academic.
```

### Guoguo (`npc_guoguo`)

- 关键词：拟人松鼠、灵动、机敏、林间警觉、探索感、句子短、画面感强
- 不要做成普通人类小女孩
- 不要做成刻意夹高的“花栗鼠 parody”
- 不要加入真实动物叫声，例如“吱吱”式模仿
- 要让人一听就感觉“这不是普通人类小孩”，但仍然能清楚听懂台词内容

```text
Guoguo is an anthropomorphic squirrel forest guide with a 12-14 age feel. Her speech should remain clear and understandable, but the timbre should not feel fully human. Use a lightly unusual animated-creature texture: quick attack, springy rhythm, bright front-of-mouth resonance, and a subtle woodland sharpness that hints at a squirrel-like character. She should sound lively, clever, and alert, as if she is always the first to spot a clue in the trees. Keep the delivery short, nimble, and image-rich. Do not use literal squeaks or animal noises, but do preserve a gentle non-human flavor so listeners can immediately feel she is a speaking anthropomorphic creature rather than a normal human child.
```

### Milo (`npc_milo`)

- 关键词：清晰、稳妥、友善、利落、会表达
- 不要做成正式主持人或播音员腔

```text
Milo is a friendly town broadcaster boy. His voice should feel clear, calm, and socially confident, with a tidy delivery that can announce or confirm things without sounding formal. Keep the tone warm and lightly polished, like a school broadcast helper rather than a professional announcer. Celebration should feel crisp and neat. Encouragement should sound dependable and organized.
```

## 10. 验收标准

- 一听就能分辨用途：招呼、思考、鼓励、感谢、完成反馈
- 不出现明显成人客服腔、广告腔、播音腔
- 不出现过长静音、爆破音过重、起字被切掉
- 不允许配音在内容尚未自然结束时被提前截断
- 尾音必须完整放完后再停止，不能因为时长控制而硬切
- 同一角色在整包素材里的年龄感、能量感、说话习惯一致
- 不把“导演说明”“舞台说明”“括号说明”读出来
- 同一角色的 `greeting / thinking / celebrate` 三条之间要听起来像同一个人
- 若该角色有 `sad` 条目，则 `sad` 也必须与同角色其他条目保持同一人感
- `thinking` 必须像思考，不要像困倦或伤心
- `celebrate` 必须开心，但不要变成刺耳尖叫
- `sad` 必须是轻度难过或担心，不要演成大哭、抽泣或强烈情绪崩溃

## 11. 豆包 TTS 接口验证结论

基于本仓库在 `2026-04-22` 的实测：

- 已跑通 Doubao TTS 异步接口的“提交任务 -> 轮询 -> 下载 mp3”完整链路
- 已验证成功的组合包括：
  - `seed-tts-2.0` + `zh_female_vv_uranus_bigtts`
  - `seed-tts-1.0` + `zh_male_lengkugege_emo_v2_mars_bigtts`
- `speaker` 与 `resource_id` 必须匹配，否则会返回 `resource ID is mismatched with speaker related resource`

## 12. 关于“音效生成”的边界

当前豆包 TTS 的产品定位和接口设计是文本转语音，不是纯音效生成器。

- 适合：语气词、拟声化短语、带情绪的短口语
- 勉强可试：`哇哦！`、`嗯——`、`叮咚~完成啦！` 这类“带人声的拟声”
- 不适合：纯 UI 音效、无语言内容的庆祝 chime、按钮 click、完成任务 jingles、环境 Foley

因此：

- “角色嘴里发出的拟声和短反应音”可以交给豆包 TTS
- “系统级非人声音效”继续保留程序合成、现成音效素材或专用音效生成方案

当前项目结论：

- 任务完成、点击、提示、庆祝旋律等 UI 音效暂时不走 TTS
- UI 音效继续沿用程序生成方案，并统一放在 `assets/sounds/task-flow/`，例如 `assets/sounds/task-flow/ui_success.wav`
