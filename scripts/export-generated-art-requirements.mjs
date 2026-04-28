import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import {
  GENERATED_ART_DIRECTION,
  GENERATED_ART_MODEL_POLICY,
  GENERATED_ART_OUTPUT_RULES,
} from "./generated-art-direction.mjs";
import {
  DERIVED_IMAGE_ASSETS,
  GENERATED_IMAGE_SOURCES,
} from "./generated-asset-manifest.mjs";
import { loadGeneratedAssetSpecs } from "./generated-art-specs.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(PROJECT_ROOT, "docs", "generated-art-asset-requirements-v1.md");
const STANDARD_NPC_DIALOGUE_EXPRESSIONS = ["default", "concerned", "celebrate"];
const EXPRESSION_ORDER = ["default", "concerned", "celebrate", "sad"];
const READY_TO_USE_UI_ASSET_IDS = new Set([
  "ocki-male",
  "ocki-female",
  "ocki-icon-streak",
  "ocki-icon-gem",
  "ocki-icon-energy",
  "ocki-icon-autonomy",
  "ocki-icon-questioning",
  "ocki-icon-judgment",
  "ocki-icon-creativity",
  "ocki-icon-perception",
  "ocki-icon-collaboration",
]);
const ACTION_REQUIRED_UI_ASSET_IDS = new Set(["ocki-start", "ocki-small", "icon"]);
const TRACK_ONLY_TEMP_UI_ASSET_IDS = new Set(["ocki-map-mini"]);
const DERIVED_NON_GENERATED_ASSET_IDS = new Set([
  "android-icon-foreground",
  "android-icon-monochrome",
  "favicon",
]);
const OMITTED_UI_ASSET_IDS = new Set(["splash-icon", "ocki-map"]);

const UI_ASSET_STATUS_NOTES = {
  "ocki-start": [
    "状态：`待重新设计`",
    "原因：当前是产品启动页临时素材，构图过于简单，需要按新版启动页体验重做。",
    "启动页方向：改成更强的首屏沉浸感，保留大面积留白给系统启动阶段，同时让奥奇成为第一视觉中心。",
  ],
  "ocki-small": [
    "状态：`待品牌定稿后重制`",
    "原因：当前是临时小奥奇资源，等新版奥奇形象锁定后再统一重做。",
  ],
  icon: [
    "状态：`待品牌定稿后重制`",
    "原因：当前 App 主图标仍是临时资源，等新版奥奇形象锁定后再统一重做。",
  ],
  "ocki-map-mini": [
    "状态：`已核实仍在调用`",
    "用途：`components/art/NewsCoverArt.tsx`、`app/(db)/(tabs)/index.tsx`",
    "处理结论：继续保留在正式需求里；它已不再作为 UI 编辑器临时素材跟踪。",
  ],
  "ocki-map": [
    "状态：`已移出正式需求`",
    "用途：原本只用于 `lib/ui-editor/bundledAssets.ts`，现因 UI 编辑器后续重做为 GM 工具而移除。",
  ],
  "android-icon-foreground": [
    "用途：`app.json -> expo.android.adaptiveIcon.foregroundImage`",
    "制作方式：不走生图模型，直接从最终定稿的奥奇主前景图导出透明前景层。",
  ],
  "android-icon-monochrome": [
    "用途：`app.json -> expo.android.adaptiveIcon.monochromeImage`",
    "制作方式：不走生图模型，基于最终定稿主图手工或脚本导出单色高对比版本。",
  ],
  favicon: [
    "用途：`app.json -> expo.web.favicon`",
    "制作方式：不走生图模型，直接由最终 `icon` 主图缩放导出。",
  ],
};

function flattenRuleList(items) {
  return items.map((item) => `- ${item}`).join("\n");
}

function runtimeInfo(kind) {
  switch (kind) {
    case "npcPortrait":
      return GENERATED_ART_OUTPUT_RULES.npcPortrait;
    case "npcDialoguePortrait":
      return GENERATED_ART_OUTPUT_RULES.npcDialoguePortrait;
    case "newsCover":
      return GENERATED_ART_OUTPUT_RULES.newsCover;
    case "taskIllustration":
      return GENERATED_ART_OUTPUT_RULES.taskIllustration;
    case "taskStepIllustration":
      return GENERATED_ART_OUTPUT_RULES.taskStepIllustration;
    default:
      throw new Error(`Unsupported kind: ${kind}`);
  }
}

function runtimePath(kind, spec) {
  if (kind === "npcPortrait") {
    return `assets/images/generated/common/npcs/${spec.id}.png`;
  }
  if (kind === "npcDialoguePortrait") {
    return `assets/images/generated/common/npc-dialogue/${spec.npcId}/${spec.expression}.png`;
  }
  if (kind === "newsCover") {
    return `assets/images/generated/common/news/${spec.id}.webp`;
  }
  if (kind === "taskIllustration") {
    return `assets/images/generated/task-exclusive/${spec.taskId ?? spec.id}/task-cover.webp`;
  }
  if (kind === "taskStepIllustration") {
    return `assets/images/generated/task-exclusive/${spec.taskId}/steps/${spec.stepId}.webp`;
  }
  throw new Error(`Unsupported kind: ${kind}`);
}

function pngTemplatePath(relativeRuntimePath) {
  const runtimeRelative = relativeRuntimePath.replace(/^assets\/images\/generated\//, "");
  const parsed = path.posix.parse(runtimeRelative);
  return `assets/images/generated/_png-templates/${parsed.dir}/${parsed.name}.png`;
}

function buildGlobalBasePrompt() {
  return [
    GENERATED_ART_DIRECTION.worldview,
    ...GENERATED_ART_DIRECTION.globalStyleRules,
    ...GENERATED_ART_DIRECTION.renderingRules,
    ...GENERATED_ART_DIRECTION.colorRules,
    ...GENERATED_ART_DIRECTION.cleanlinessRules,
    ...GENERATED_ART_DIRECTION.forbiddenRules,
  ].join(" ");
}

function buildModelSelectionSection() {
  return [
    "## 豆包模型选择规则",
    "",
    `- 默认主模型：\`${GENERATED_ART_MODEL_POLICY.primaryModel}\``,
    `- 免费额度耗尽或模型不可用时的回退模型：\`${GENERATED_ART_MODEL_POLICY.fallbackModel}\``,
    `- 高价值品牌素材专用模型：\`${GENERATED_ART_MODEL_POLICY.premiumModel}\``,
    "- 普通批量素材默认先走 4.5，再退 4.0。不要把 5.0-lite 当作常规批量生图默认模型。",
    "- 只有品牌级关键素材才优先使用 5.0-lite，例如奥奇小章鱼、品牌主视觉、宣传级 key art，或明确标记为 premium 的素材。",
    "- 当前版本的常规 NPC 小头像、NPC 对话半身像、今日速递封面、任务封面、关键步骤插图，均按“先 4.5、再 4.0”的顺序处理。",
  ].join("\n");
}

function buildTransparencySection() {
  return [
    "## 透明通道与背景规则",
    "",
    "- 人物类素材在运行时必须是透明背景，包括 NPC 小头像和 NPC 对话半身像。",
    "- 目前 Seedream 4.5 的实际测试结果是：返回图片为不透明 RGB 图，未直接返回 alpha 通道。",
    "- 官方公开文档列出了 `prompt`、`reference_images`、`size`、`response_format` 等参数，但没有透明背景或 alpha 输出参数说明。",
    "- 因此当前流程应视为：Seedream 负责生成主体画面，透明人物稿需要后处理抠图或外部工具导出透明 PNG。",
    "- 交付时必须提供真实透明 PNG，不接受白底或纯色底人物图直接入库。",
    "- 非透明叙事图仍按封面图处理，运行时格式保持 WebP。",
  ].join("\n");
}

function buildDeliverySection() {
  return [
    "## 交付与实装规则",
    "",
    "- 最终要替换的是运行时真实路径下的文件，而不是 review 图或源图缓存。",
    "- 一旦单张素材验收通过，应直接覆盖 `assets/images/generated/...` 下对应占位图，并保持目标文件名不变。",
    "- `assets/images/generated/_png-templates/...` 只是外部交付参考底板，不是应用最终运行文件。",
    "- review 源图可以保留在 `assets/.generated-cache/review/`，但发布时真正被应用加载的是 `assets/images/generated/...` 下的运行时文件。",
    "- 人物透明图请在替换前裁掉多余透明边，并控制到预算体积以内。",
    "- 若仍是空白占位图，或仍是白底人物图，发布校验必须继续失败。",
  ].join("\n");
}

function buildNpcScopeSection() {
  return [
    "## 当前版本 NPC 素材范围结论",
    "",
    "- 当前版本每个首发 NPC 默认需要两类素材：1 张默认小头像 + 3 张剧情对话半身像。",
    "- 当前版本不做全身立绘。",
    "- 3 个固定表情为：默认友好、思考/担忧、开心/庆祝。",
    "- 如果某个任务节点的情绪无法被这 3 个固定表情准确替代，可以新增额外表情，但必须在素材规格中写清楚 `exceptionReason`，说明为什么不能用默认或思考态替代。",
    "- 丫丫的 `sad` 已被批准为首主线 B01 的额外表情，因为宠物走失求助的难过/焦急与默认友好态、思考态都不是同一种情绪。",
    "- 奥奇是 P0 陪伴角色，出现频率最高，允许后续扩展更丰富表情；但每新增一种奥奇表情，都必须同步补代码枚举、任务调用点、素材规格和运行时验收清单。",
    "- 为避免同一角色在不同表情下长相漂移，同一角色的全部形态必须作为同一个需求单一起发给生图模型或外部工具。",
    "- 换言之，不能把“同一角色的不同表情”拆成几个独立订单分别出图，否则一致性风险过高。",
    "- 小头像与对话半身像虽然属于同一角色整包，但用途不同：小头像必须严格居中、正面、无朝向偏置；对话半身像则允许轻微动作和轻微朝向。",
  ].join("\n");
}

function buildFirstBatchDialogueArtGapSection() {
  return [
    "## 首批任务对白演出新增素材结论",
    "",
    "- 当前首批任务的结构化对白已经实际使用 `npc_ocki`、`npc_tuantuan`、`npc_maimai`、`npc_mumu`，不能再只按 `丫丫 / 阿禾 / 果果 / 米洛` 四个发起 NPC 备图。",
    "- `npc_ocki` 是 P0：当前运行时至少需要 `avatar + default + concerned + celebrate`。奥奇允许后续追加更丰富表情，但不得在没有代码接入和任务调用点的情况下先做散装素材。",
    "- `npc_tuantuan`、`npc_maimai`、`npc_mumu` 是 P2 辅助角色：当前按标准 3 表情生产，即 `default / concerned / celebrate`。",
    "- 若后续某个 P2 NPC 出现 `sad`、`surprised` 等额外表情，必须先证明 default 或 concerned 无法替代，再写入独立制作需求。",
    "- 当前阶段如果素材还没补齐，任务对白可以先使用内置 fallback 形象承接结构化对白，但这只能当占位方案，不能作为首发完成态。",
  ].join("\n");
}

function buildNpcLessonsSection() {
  return [
    "## NPC 生图偏差复盘与通用规避规则",
    "",
    "- 先锁定同角色整包的构图系统，再做表情变化。默认图、思考图、庆祝图必须共享同一套镜头距离、头身比例、肩宽、下半身裁切深度和底边位置。",
    "- 头部、头发外轮廓、抬手、前臂、围巾结、包带等关键轮廓必须完整留在画布内，并且要有少量安全边距，不能贴边，更不能被裁掉。",
    "- 不要把装饰性元素烘焙进角色半身像里。气泡、文字、漂浮图标、彩纸、徽章等如果不是明确需求，一律禁止直接画进人物素材。",
    "- 对话半身像的底部要适配矩形 UI 演出，禁止圆弧徽章底。底边应是自然的直线式半身裁切。",
    "- 小头像和对话半身像要分开约束。小头像要求正面、居中、无朝向偏置；对话半身像允许轻微动作，但要保持可镜像使用。",
    "- 思考态不等于难过。若需求是专注、分析、推理，表情应优先使用眉心微收、眼神集中、嘴角放平，而不是下压嘴角的失落表情。",
    "- 庆祝态优先靠人物动作表达，不要靠旁白气泡表达。可用轻握拳、靠近胸前的小道具、肩颈姿态变化来传达开心，不要额外塞 UI 风格的气泡。",
    "- 如果模型已经生成了正确表情，但比例或边距不稳，优先先做二次落版验证；如果源图本身就把轮廓压到边缘，再重生，不要反复用缩放补救一个先天缺边的源图。",
  ].join("\n");
}

function formatReferenceLines(referenceImages = []) {
  if (!referenceImages.length) {
    return ["- 参考图：当前无固定参考图，如后续补充请与本角色整包素材一起使用。"];
  }

  return referenceImages.map((item, index) => `- 参考图 ${index + 1}：\`${item}\``);
}

function sortDialogueItems(items) {
  return [...items].sort((a, b) => {
    const ia = EXPRESSION_ORDER.indexOf(String(a.expression));
    const ib = EXPRESSION_ORDER.indexOf(String(b.expression));
    const oa = ia === -1 ? 99 : ia;
    const ob = ib === -1 ? 99 : ib;
    if (oa !== ob) return oa - ob;
    return String(a.expression).localeCompare(String(b.expression));
  });
}

function buildNpcPackageSection(portraits, dialoguePortraits) {
  const dialogueByNpc = new Map();
  for (const item of dialoguePortraits) {
    const list = dialogueByNpc.get(item.npcId) ?? [];
    list.push(item);
    dialogueByNpc.set(item.npcId, list);
  }

  const blocks = [
    "## NPC 角色整包需求",
    "",
    "- 本节按“角色包”组织，而不是按单张图组织。",
    "- 同一角色的小头像和 3 张对话半身像应视作同一批素材，一起生成、一起验收、一起替换。",
    "- 如使用 Seedream 图生图，请把同一角色的参考图固定住，并一次性输出该角色的全部表情版本。",
    "",
  ];

  portraits.forEach((portrait, index) => {
    const dialogueItems = sortDialogueItems(dialogueByNpc.get(portrait.id) ?? []);
    const referenceImages = portrait.referenceImages ?? dialogueItems.flatMap((item) => item.referenceImages ?? []);
    const uniqueReferenceImages = [...new Set(referenceImages)];
    const totalPackageCount = 1 + dialogueItems.length;

    blocks.push(`### ${index + 1}. ${portrait.displayName ?? portrait.id}`);
    blocks.push("");
    blocks.push(`- 角色 ID：\`${portrait.id}\``);
    if (portrait.importance) {
      blocks.push(`- 角色重要性：\`${portrait.importance}\``);
    }
    if (portrait.role) {
      blocks.push(`- 角色职能：\`${portrait.role}\``);
    }
    if (portrait.region) {
      blocks.push(`- 所属区域：\`${portrait.region}\``);
    }
    if (portrait.species) {
      blocks.push(`- 种族 / 类型：${portrait.species}`);
    }
    if (portrait.age) {
      blocks.push(`- 年龄感：${portrait.age}`);
    }
    if (portrait.gender) {
      blocks.push(`- 性别表达：${portrait.gender}`);
    }
    if (portrait.personality) {
      blocks.push(`- 性格关键词：${portrait.personality}`);
    }
    if (portrait.expressionPolicy) {
      blocks.push(`- 表情制作策略：\`${portrait.expressionPolicy}\``);
    }
    if (portrait.additionalExpressionNotes?.length) {
      blocks.push("- 额外表情备注：");
      portrait.additionalExpressionNotes.forEach((note) => {
        blocks.push(`  - ${note}`);
      });
    }
    blocks.push(...formatReferenceLines(uniqueReferenceImages));
    blocks.push(`- 角色一致性要求：脸型、发型、发饰、围巾、衣着结构、配色和包带位置必须在 ${totalPackageCount} 张图中保持一致，只允许表情和轻微动作变化。`);
    blocks.push("- 透明边缘要求：不得出现角落残留色块、漂浮笔触、独立噪点或任何未清理干净的背景碎片。");
    blocks.push("");
    blocks.push("角色共享差异化 brief：");
    blocks.push("");
    blocks.push("```text");
    blocks.push(`Character brief: ${portrait.prompt}${portrait.region ? ` The character should feel native to the ${portrait.region} region of the game world.` : ""}`);
    blocks.push("```");
    blocks.push("");
    blocks.push(`需要一次性交付以下 ${totalPackageCount} 张：`);
    blocks.push("");

    const portraitOutput = runtimeInfo("npcPortrait");
    const portraitRuntimePath = runtimePath("npcPortrait", portrait);
    blocks.push(`1. 默认小头像`);
    blocks.push(`文件路径：\`${portraitRuntimePath}\``);
    blocks.push(`PNG 模板：\`${pngTemplatePath(portraitRuntimePath)}\``);
    blocks.push(`运行时尺寸：\`${portrait.width ?? portraitOutput.runtimeWidth}x${portrait.height ?? portraitOutput.runtimeHeight}\``);
    blocks.push(`背景：\`${portrait.background ?? portraitOutput.background}\``);
    blocks.push(`格式：\`${portrait.runtimeFormat ?? portraitOutput.runtimeFormat}\``);
    blocks.push(`体积预算：\`${Math.round(portraitOutput.maxRuntimeBytes / 1024)} KB\``);
    blocks.push("用途：通讯列表、线程头、小尺寸头像位。");
    blocks.push("额外构图要求：必须严格居中，头部和面部视觉重心保持在画布中央；眼神默认朝正前或近似正前；不要做成明显朝左/朝右的偏视角。");
    blocks.push("底部形状要求：不要做成圆弧徽章底，不要为了头像位刻意做半圆收边，保持自然的人物下半身裁切。");
    blocks.push("");

    dialogueItems.forEach((item, itemIndex) => {
      const output = runtimeInfo("npcDialoguePortrait");
      const finalRuntimePath = runtimePath("npcDialoguePortrait", item);
      blocks.push(`${itemIndex + 2}. 对话半身像 · ${item.expression}`);
      blocks.push(`文件路径：\`${finalRuntimePath}\``);
      blocks.push(`PNG 模板：\`${pngTemplatePath(finalRuntimePath)}\``);
      blocks.push(`运行时尺寸：\`${item.width ?? output.runtimeWidth}x${item.height ?? output.runtimeHeight}\``);
      blocks.push(`背景：\`${item.background ?? output.background}\``);
      blocks.push(`格式：\`${item.runtimeFormat ?? output.runtimeFormat}\``);
      blocks.push(`体积预算：\`${Math.round(output.maxRuntimeBytes / 1024)} KB\``);
      if (!STANDARD_NPC_DIALOGUE_EXPRESSIONS.includes(item.expression)) {
        blocks.push(`额外表情审批说明：${item.exceptionReason ?? "缺少 exceptionReason，必须补齐后才能进入制作。"}`);
      }
      blocks.push(`情绪说明：${item.expressionPrompt}`);
      blocks.push("用途：任务内剧情对话的大尺寸角色演出。");
      blocks.push("额外构图要求：允许轻微三分之四朝向或轻微动作，但必须保留水平翻转兼容性；若后续 UI 需要左右换边，系统可以镜像使用。");
      blocks.push("底部形状要求：不要做成圆弧收边，底部应是适合矩形对话布局的自然半身裁切。");
      blocks.push("");
    });
  });

  return blocks.join("\n");
}

function buildStandardSection(title, kind, specs) {
  const rulesByKind = {
    newsCover: [
      "- 素材类型：16:9 非透明世界反馈封面。",
      "- 画面要求：给标题和按钮保留可叠加留白，不要做满版拥挤构图。",
    ],
    taskIllustration: [
      "- 素材类型：16:9 非透明任务封面。",
      "- 画面要求：突出一个清晰任务场景，不要退化成单个物件特写。",
    ],
    taskStepIllustration: [
      "- 素材类型：16:9 非透明关键步骤插图。",
      "- 画面要求：突出一步具体动作，不要做成静态说明卡。",
    ],
  };

  const blocks = [`## ${title}`, "", ...(rulesByKind[kind] ?? []), ""];

  specs.forEach((spec, index) => {
    const output = runtimeInfo(kind);
    const finalRuntimePath = runtimePath(kind, spec);

    blocks.push(`### ${index + 1}. ${spec.title ?? spec.displayName ?? spec.id}`);
    blocks.push("");
    blocks.push(`- ID：\`${spec.id}\``);
    if (spec.taskId) {
      blocks.push(`- Task ID：\`${spec.taskId}\``);
    }
    if (spec.stepId) {
      blocks.push(`- Step ID：\`${spec.stepId}\``);
    }
    if (spec.region) {
      blocks.push(`- Region：\`${spec.region}\``);
    }
    if (spec.phase) {
      blocks.push(`- Phase：\`${spec.phase}\``);
    }
    blocks.push(`- Runtime file：\`${finalRuntimePath}\``);
    blocks.push(`- PNG handoff template：\`${pngTemplatePath(finalRuntimePath)}\``);
    blocks.push(`- Runtime size：\`${spec.width ?? output.runtimeWidth}x${spec.height ?? output.runtimeHeight}\``);
    blocks.push(`- Final runtime format：\`${spec.runtimeFormat ?? output.runtimeFormat}\``);
    blocks.push(`- Background：\`${spec.background ?? output.background}\``);
    blocks.push(`- Runtime size budget：\`${Math.round(output.maxRuntimeBytes / 1024)} KB\``);
    if (spec.referenceImages?.length) {
      blocks.push(...formatReferenceLines(spec.referenceImages));
    }
    blocks.push("");
    blocks.push("差异化 prompt 细节：");
    blocks.push("");
    blocks.push("```text");

    if (kind === "newsCover") {
      blocks.push(`Story beat: ${spec.prompt}${spec.region ? ` The scene should feel grounded in the ${spec.region} region of the game world.` : ""}`);
    } else if (kind === "taskIllustration") {
      blocks.push(`Task brief: ${spec.prompt}${spec.region ? ` The scene should clearly belong to the ${spec.region} region of the game world.` : ""}`);
    } else {
      blocks.push(
        `Step brief: ${spec.prompt}${spec.region ? ` The scene should clearly belong to the ${spec.region} region of the game world.` : ""}${spec.phase ? ` This moment belongs to the ${spec.phase} phase of the mission.` : ""}`
      );
    }

    blocks.push("```");
    blocks.push("");
  });

  return blocks.join("\n");
}

function buildUiAndSkinAssetSection() {
  const sourceById = new Map(GENERATED_IMAGE_SOURCES.map((item) => [item.id, item]));
  const readyItems = [];
  const actionItems = [];
  const trackedItems = [];
  const derivedItems = [];
  const omittedItems = [];

  for (const asset of DERIVED_IMAGE_ASSETS) {
    const source = sourceById.get(asset.source);
    if (!source) continue;
    const item = { asset, source };
    if (OMITTED_UI_ASSET_IDS.has(asset.id)) {
      omittedItems.push(item);
    } else if (DERIVED_NON_GENERATED_ASSET_IDS.has(asset.id)) {
      derivedItems.push(item);
    } else if (READY_TO_USE_UI_ASSET_IDS.has(asset.id)) {
      readyItems.push(item);
    } else if (ACTION_REQUIRED_UI_ASSET_IDS.has(asset.id)) {
      actionItems.push(item);
    } else if (TRACK_ONLY_TEMP_UI_ASSET_IDS.has(asset.id)) {
      trackedItems.push(item);
    }
  }

  const blocks = [
    "## 皮肤与 UI 通用素材需求",
    "",
    "- 本节已按你这轮要求重新分流为：`已生成可直接使用`、`待重制`、`仍在调用但暂不新开生图需求`、`已确认未调用而移出文档`。",
    "- 上一版出现过的 UI 小素材并没有消失，只是其中一部分已经生成完成，因此从“待制作需求”改成了“已就绪素材清单”。",
    "- `用户 male/female 头像`、`顶部状态栏 3 个图标`、`六大能力图标` 已生成并在运行时代码中直接引用，本版不再给它们重新派单。",
    "",
  ];

  if (readyItems.length) {
    blocks.push("### 已生成并直接使用的素材");
    blocks.push("");
    readyItems.forEach(({ asset }, index) => {
      blocks.push(`${index + 1}. \`${asset.id}\``);
      blocks.push(`- 运行时路径：\`${asset.target}\``);
      blocks.push(`- 运行时尺寸：\`${asset.width}x${asset.height}\``);
      blocks.push(`- 当前处理：` + (asset.id.startsWith("ocki-icon-") ? "已生成，直接沿用，不再重复生图。" : "已生成，直接沿用，不再重复生图。"));
      if (asset.id === "ocki-male") {
        blocks.push("- 代码调用：`components/art/OckiMascot.tsx`、`lib/ui-editor/bundledAssets.ts`");
      } else if (asset.id === "ocki-female") {
        blocks.push("- 代码调用：`components/art/OckiMascot.tsx`、`lib/ui-editor/bundledAssets.ts`");
      } else if (["ocki-icon-streak", "ocki-icon-gem", "ocki-icon-energy"].includes(asset.id)) {
        blocks.push("- 代码调用：`components/ui/OckiIcon.tsx`，用于顶部状态栏。");
      } else {
        blocks.push("- 代码调用：`components/ui/OckiIcon.tsx`，用于六大能力展示。");
      }
      blocks.push("");
    });
  }

  if (actionItems.length) {
    blocks.push("### 当前需要新建或重制的素材");
    blocks.push("");
    actionItems.forEach(({ asset, source }, index) => {
      blocks.push(`${index + 1}. \`${asset.id}\``);
      blocks.push(`- 运行时路径：\`${asset.target}\``);
      blocks.push(`- 源稿路径：\`${source.output}\``);
      blocks.push(`- 运行时尺寸：\`${asset.width}x${asset.height}\``);
      blocks.push(`- 背景：\`${asset.background}\``);
      blocks.push(`- 源格式：\`${source.format}\``);
      blocks.push(`- 生图尺寸：\`${source.size}\``);
      blocks.push(`- 质量档位：\`${source.quality}\``);
      for (const line of UI_ASSET_STATUS_NOTES[asset.id] ?? []) {
        blocks.push(`- ${line}`);
      }
      blocks.push("");
      blocks.push("```text");
      blocks.push(source.prompt);
      blocks.push("```");
      blocks.push("");
    });
  }

  if (trackedItems.length) {
    blocks.push("### 已核实仍在运行时调用的临时资产");
    blocks.push("");
    trackedItems.forEach(({ asset }, index) => {
      blocks.push(`${index + 1}. \`${asset.id}\``);
      blocks.push(`- 运行时路径：\`${asset.target}\``);
      blocks.push(`- 运行时尺寸：\`${asset.width}x${asset.height}\``);
      for (const line of UI_ASSET_STATUS_NOTES[asset.id] ?? []) {
        blocks.push(`- ${line}`);
      }
      blocks.push("");
    });
  }

  if (derivedItems.length) {
    blocks.push("### 不需要用生图模型制作的衍生资产");
    blocks.push("");
    blocks.push("- 这一组不再占用美术生图需求名额，统一在最终 `icon / 奥奇主前景图` 定稿后由设计或工程侧导出。");
    blocks.push("");
    derivedItems.forEach(({ asset }, index) => {
      blocks.push(`${index + 1}. \`${asset.id}\``);
      blocks.push(`- 运行时路径：\`${asset.target}\``);
      blocks.push(`- 运行时尺寸：\`${asset.width}x${asset.height}\``);
      for (const line of UI_ASSET_STATUS_NOTES[asset.id] ?? []) {
        blocks.push(`- ${line}`);
      }
      blocks.push("");
    });
  }

  if (omittedItems.length) {
    blocks.push("### 已移出当前正式需求文档的素材");
    blocks.push("");
    omittedItems.forEach(({ asset }, index) => {
      blocks.push(`${index + 1}. \`${asset.id}\``);
      blocks.push(`- 原路径：\`${asset.target}\``);
      const notes = UI_ASSET_STATUS_NOTES[asset.id];
      if (notes?.length) {
        notes.forEach((line) => blocks.push(`- ${line}`));
      } else {
        blocks.push("- 处理结论：当前代码未发现运行时引用，本版需求文档不再继续跟踪。");
      }
      blocks.push("");
    });
  }

  return blocks.join("\n");
}

async function main() {
  const specs = await loadGeneratedAssetSpecs();
  const basePrompt = buildGlobalBasePrompt();

  const doc = [
    "# OCKI V1 美术素材需求文档",
    "",
    "本文档用于当前版本的外部生图交付。请直接按这里的尺寸、路径、透明要求、容量预算和 prompt 执行出图。",
    "",
    "## 全局风格总规则",
    "",
    flattenRuleList(GENERATED_ART_DIRECTION.globalStyleRules),
    "",
    "## 渲染与构图规则",
    "",
    flattenRuleList(GENERATED_ART_DIRECTION.renderingRules),
    "",
    "## 色彩规则",
    "",
    flattenRuleList(GENERATED_ART_DIRECTION.colorRules),
    "",
    "## 画面洁净规则",
    "",
    flattenRuleList(GENERATED_ART_DIRECTION.cleanlinessRules),
    "",
    "## 禁止项",
    "",
    flattenRuleList(GENERATED_ART_DIRECTION.forbiddenRules),
    "",
    buildModelSelectionSection(),
    "",
    buildTransparencySection(),
    "",
    buildDeliverySection(),
    "",
    buildNpcScopeSection(),
    "",
    buildNpcLessonsSection(),
    "",
    buildFirstBatchDialogueArtGapSection(),
    "",
    "## 共享基础 Prompt",
    "",
    "以下是所有素材共享的基础 prompt。每个具体素材只需要在此基础上追加各自的差异化 brief，不需要重复整段世界观背景介绍。",
    "",
    "```text",
    basePrompt,
    "```",
    "",
    buildNpcPackageSection(specs.npcPortraits ?? [], specs.npcDialoguePortraits ?? []),
    "",
    buildUiAndSkinAssetSection(),
    "",
    buildStandardSection("速递封面", "newsCover", specs.newsCoverArts ?? []),
    "",
    buildStandardSection("任务封面", "taskIllustration", specs.taskIllustrations ?? []),
    "",
    buildStandardSection("关键步骤插图", "taskStepIllustration", specs.taskStepIllustrations ?? []),
    "",
  ].join("\n");

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, doc, "utf8");
  console.log(`[assets] wrote generated art requirements doc -> ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
