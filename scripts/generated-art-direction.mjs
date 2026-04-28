export const GENERATED_ART_STORAGE = {
  commonRoot: "assets/images/generated/common",
  taskExclusiveRoot: "assets/images/generated/task-exclusive",
};

export const GENERATED_ART_DIRECTION = {
  worldview:
    "OCKI is a warm child-safe exploration world where AI tools help young investigators notice clues, verify ideas, and solve friendly community missions.",
  globalStyleRules: [
    "Use a hand-drawn children-illustration style with playful warmth, clear trustworthiness, and low visual complexity.",
    "Combine soft sketch-like line art with flat color fills, keeping the linework slightly organic and gently wobbled instead of mechanically straight.",
    "Use clear, visible outlines that are slightly chunky to match the OCKI UI's bold bordered cards, buttons, and sticker-like icons.",
    "The outline should read more like a friendly thick UI sticker edge than a delicate editorial line, but it must not become comic-book aggressive or harsh black inking.",
    "Keep the overall image simple, warm, readable, and friendly rather than flashy or dramatic.",
    "If a new NPC does not yet have dedicated concept art, treat the approved Yaya runtime assets as the style anchor for line weight, face rendering softness, crop stability, and transparent cutout cleanliness, while preserving the new NPC's own identity cues.",
    "Using Yaya as a style anchor must never copy her hairstyle, scarf, face, or silhouette. It only anchors the visual system, not the character identity.",
  ],
  renderingRules: [
    "Prefer flat fill shapes with only light gradients and soft shadows; never use thick paint texture or heavy rendering.",
    "Preserve high negative space so mobile UI can layer on top without visual crowding.",
    "Keep detail density intentionally low and avoid information overload in both characters and scenes.",
    "Shapes should stay rounded, simplified, and immediately readable on small mobile cards.",
    "Important silhouettes, faces, accessories, and foreground props should keep a stable dark outline so they still read clearly on pastel UI backgrounds.",
  ],
  colorRules: [
    "Control the main palette to roughly 4 to 6 core colors inside a single image.",
    "Base the palette on the current OCKI UI system: cream and soft lilac surfaces, with sky blue, lavender purple, lemon yellow, mint green, and warm peach as supporting tones.",
    "Do not force blue to dominate every image. Use blue, purple, yellow, mint, and peach in a balanced playful way that matches the existing UI cards and backgrounds.",
    "Keep saturation generally soft to medium, then use small local highlights instead of making the whole image loud.",
    "Avoid muddy grays, neon palettes, or overly dark value ranges.",
  ],
  cleanlinessRules: [
    "Use a clean background or a composition that naturally leaves overlay-friendly empty space for UI.",
    "Keep every generated asset free of text, labels, interface chrome, badges, and ornamental frames.",
    "Ensure the image still looks calm and usable after export compression.",
    "For assets that do not need a background, such as character portraits or standalone props, the final runtime image must use a real transparent alpha channel instead of a colored backdrop.",
    "Transparent assets must be tightly cropped around the useful subject with only a small safe breathing margin, not large empty transparent padding.",
    "Transparent character assets must not leave detached paint flecks, corner residue, floating brush marks, or leftover background fragments after cutout.",
  ],
  forbiddenRules: [
    "No complex texture, no photorealistic lighting, no realistic anatomy or fashion-illustration proportion, and no excessive micro-detail.",
    "No dark fantasy, no cyberpunk, no horror, no militarized styling, no gritty realism, and no glossy 3D toy rendering.",
    "No text, watermark, speech bubbles, logos, UI components, decorative borders, or QR-like symbols inside the artwork.",
    "No scary expressions, body horror, threatening poses, crowded scenes, or chaotic background clutter that reduces readability.",
  ],
};

const PROFILE_RULES = {
  npcPortrait: [
    "Output a bust or half-body portrait for circular or square avatar use.",
    "Use a clean transparent background and keep the silhouette centered, isolated, tightly cropped, and easy to recognize at small sizes.",
    "Use one clear personality cue through expression, accessory, or costume shape, but keep the pose simple and front-readable.",
    "Keep the character front-facing or near-front-facing, with neutral eye direction, so small avatar use does not feel biased to the left or right.",
    "Do not tilt the full character off-center inside the canvas. The visual weight must stay centered for stable avatar cropping.",
    "Do not use a decorative rounded badge-like lower edge. Keep the visible lower body crop natural and clean inside the transparent canvas.",
  ],
  npcDialoguePortrait: [
    "Output a transparent half-body dialogue portrait for story-driven mission conversations.",
    "Frame the character from about mid-torso upward so the face, hands, and one or two signature costume cues remain readable.",
    "Keep the pose open, readable, and slightly expressive, suitable for a large side portrait beside a dialogue bubble.",
    "The portrait should feel like a visual-novel style speaking character, but stay child-safe, simple, and consistent with the OCKI UI.",
    "All expression variants of the same character must keep the same camera distance, the same head size, the same shoulder scale, and the same half-body crop depth.",
    "All expression variants of the same character must end at the same lower crop height so the bottom line feels consistent across the full dialogue set.",
    "Keep the full hair silhouette visible on both sides and do not crop away one side of the hairstyle.",
    "Dialogue portraits may use a slight three-quarter body angle or small acting gesture, but the role identity must stay stable across all expressions.",
    "Assume the runtime may horizontally mirror the portrait when the UI side changes, so avoid asymmetrical one-side-only costume logic that breaks when flipped.",
    "Do not end the portrait with a rounded badge base. The lower crop should read as a clean straight horizontal half-body cutoff suitable for rectangular dialogue layouts.",
    "Avoid generating extra speech bubbles, text labels, floating icons, or decorative side props inside the portrait itself unless the asset spec explicitly asks for them.",
    "Keep the full head silhouette, both outer hair edges, hands, forearms, and signature costume accessories fully inside the canvas with visible breathing room; no important contour should touch or leave the frame.",
    "When one character has multiple expressions, lock the framing first and only vary facial expression plus a small acting gesture; do not silently drift into a different crop depth or different body ratio between states.",
    "For thinking or analytical expressions, prefer brows drawing inward, focused eyes, and a relaxed flat mouth. Do not substitute sadness, dejection, or a downturned mouth unless the spec explicitly requests sadness.",
  ],
  newsCover: [
    "Output a horizontal 16:9 world-event cover illustration for a mobile news card.",
    "Leave calm high-white-space zones so title or badge overlays can sit on top cleanly.",
    "Focus on one readable world-event beat instead of a busy montage.",
  ],
  taskIllustration: [
    "Output a horizontal 16:9 mission cover illustration for a task card.",
    "Show one strong mission moment with a clear foreground subject and a simplified supporting environment.",
    "The image must remain readable after mobile cropping, UI overlay, and compression.",
  ],
  taskStepIllustration: [
    "Output a horizontal 16:9 key-step illustration for a compact mobile step card.",
    "Focus on one concrete player action in this mission phase, with minimal background clutter.",
    "Emphasize tool use, clue handling, or mission verification rather than scenic storytelling.",
  ],
};

export const GENERATED_ART_OUTPUT_RULES = {
  npcPortrait: {
    sourceSize: "1024x1024",
    quality: "medium",
    background: "transparent",
    runtimeWidth: 512,
    runtimeHeight: 512,
    runtimeFormat: "png",
    maxRuntimeBytes: 420 * 1024,
  },
  npcDialoguePortrait: {
    sourceSize: "1024x1536",
    quality: "medium",
    background: "transparent",
    runtimeWidth: 768,
    runtimeHeight: 1152,
    runtimeFormat: "png",
    maxRuntimeBytes: 520 * 1024,
  },
  newsCover: {
    sourceSize: "1536x1024",
    quality: "medium",
    background: "opaque",
    runtimeWidth: 768,
    runtimeHeight: 432,
    runtimeFormat: "webp",
    maxRuntimeBytes: 280 * 1024,
  },
  taskIllustration: {
    sourceSize: "1536x1024",
    quality: "medium",
    background: "opaque",
    runtimeWidth: 768,
    runtimeHeight: 432,
    runtimeFormat: "webp",
    maxRuntimeBytes: 280 * 1024,
  },
  taskStepIllustration: {
    sourceSize: "1536x1024",
    quality: "medium",
    background: "opaque",
    runtimeWidth: 768,
    runtimeHeight: 432,
    runtimeFormat: "webp",
    maxRuntimeBytes: 240 * 1024,
  },
};

export const GENERATED_ART_MODEL_POLICY = {
  provider: "ark-seedream",
  primaryModel: "doubao-seedream-4.5",
  fallbackModel: "doubao-seedream-4.0",
  premiumModel: "doubao-seedream-5.0-lite",
  standardTier: "standard",
  premiumTier: "premium",
  selectionRules: [
    "Default to doubao-seedream-4.5 for normal production assets because it has the best free-credit priority for this release.",
    "If 4.5 quota is exhausted or temporarily unavailable, fall back to doubao-seedream-4.0 before spending 5.0 quota.",
    "Reserve doubao-seedream-5.0-lite for premium brand-critical assets such as OCKI mascot art, future hero visuals, or other explicitly approved key art.",
    "Do not spend 5.0 quota on ordinary task covers, news covers, or routine NPC assets unless they are explicitly marked premium.",
  ],
};

function looksLikePremiumBrandAsset(value) {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (!normalized) {
    return false;
  }

  return [
    "ocki",
    "octopus",
    "mascot",
    "brand",
    "hero",
    "key-art",
    "key_art",
    "aoqi",
  ].some((keyword) => normalized.includes(keyword));
}

export function resolveGeneratedArtModelTier(profile, spec = {}) {
  if (spec.modelTier === GENERATED_ART_MODEL_POLICY.premiumTier) {
    return GENERATED_ART_MODEL_POLICY.premiumTier;
  }

  if (
    looksLikePremiumBrandAsset(spec.id) ||
    looksLikePremiumBrandAsset(spec.title) ||
    looksLikePremiumBrandAsset(spec.displayName) ||
    looksLikePremiumBrandAsset(spec.taskId)
  ) {
    return GENERATED_ART_MODEL_POLICY.premiumTier;
  }

  return GENERATED_ART_MODEL_POLICY.standardTier;
}

export function resolveGeneratedArtArkModel(profile, spec = {}) {
  if (spec.preferredModel) {
    return spec.preferredModel;
  }

  const tier = resolveGeneratedArtModelTier(profile, spec);
  return tier === GENERATED_ART_MODEL_POLICY.premiumTier
    ? GENERATED_ART_MODEL_POLICY.premiumModel
    : GENERATED_ART_MODEL_POLICY.primaryModel;
}

function normalizeSentences(parts) {
  return parts
    .flat()
    .filter(Boolean)
    .map((item) => item.trim())
    .filter(Boolean)
    .join(" ");
}

export function buildGeneratedArtPrompt(profile, subjectParts, extraParts = []) {
  return normalizeSentences([
    GENERATED_ART_DIRECTION.worldview,
    GENERATED_ART_DIRECTION.globalStyleRules,
    GENERATED_ART_DIRECTION.renderingRules,
    GENERATED_ART_DIRECTION.colorRules,
    GENERATED_ART_DIRECTION.cleanlinessRules,
    PROFILE_RULES[profile] ?? [],
    subjectParts,
    extraParts,
    GENERATED_ART_DIRECTION.forbiddenRules,
  ]);
}

export function buildGeneratedArtTarget(profile, { id, taskId, stepId, format = "png" }) {
  if (profile === "npcPortrait") {
    return `${GENERATED_ART_STORAGE.commonRoot}/npcs/${id}.${format}`;
  }

  if (profile === "npcDialoguePortrait") {
    const [npcId, expression] = String(id).split("__", 2);
    return `${GENERATED_ART_STORAGE.commonRoot}/npc-dialogue/${npcId}/${expression}.${format}`;
  }

  if (profile === "newsCover") {
    return `${GENERATED_ART_STORAGE.commonRoot}/news/${id}.${format}`;
  }

  if (profile === "taskIllustration") {
    return `${GENERATED_ART_STORAGE.taskExclusiveRoot}/${taskId}/task-cover.${format}`;
  }

  if (profile === "taskStepIllustration") {
    return `${GENERATED_ART_STORAGE.taskExclusiveRoot}/${taskId}/steps/${stepId}.${format}`;
  }

  throw new Error(`Unsupported generated art profile: ${profile}`);
}
