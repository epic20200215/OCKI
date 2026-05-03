#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GROWTH_DIR = path.join(
  PROJECT_ROOT,
  "assets",
  ".generated-cache",
  "sources",
  "spirit素材图",
  "sliced",
  "成长页"
);
const MANIFEST_PATH = path.join(GROWTH_DIR, "manifest.json");
const GUIDE_PATH = path.join(GROWTH_DIR, "developer-guide.json");

const ASSET_RULES = {
  1: {
    semanticName: "section-ribbon-achievement",
    usage: "成长页-成就勋章标题条",
    renderMode: "single",
    notes: "奖杯版标题条，直接单图使用，不做九宫格。",
  },
  2: {
    semanticName: "decor-sparkle",
    usage: "成长页-星光点缀",
    renderMode: "single",
    notes: "装饰点缀，可复用到标题区或勋章区。",
  },
  3: {
    semanticName: "section-ribbon-streak",
    usage: "成长页-连胜火焰标题条",
    renderMode: "single",
    notes: "火焰版标题条，直接单图使用，不做九宫格。",
  },
  4: {
    semanticName: "section-ribbon-rank",
    usage: "成长页-段位成长标题条",
    renderMode: "single",
    notes: "星标版标题条，直接单图使用，不做九宫格。",
  },
  5: {
    semanticName: "panel-rank-stage-bg",
    usage: "成长页-段位成长主卡底板",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 40, right: 40, bottom: 40, left: 40 },
    notes: "大面板底板，正式开发按目标尺寸拉伸，避免直接整图硬缩放。",
  },
  6: {
    semanticName: "arrow-left",
    usage: "成长页-左切换箭头",
    renderMode: "single",
    notes: "轮播或翻页箭头。",
  },
  7: {
    semanticName: "arrow-right",
    usage: "成长页-右切换箭头",
    renderMode: "single",
    notes: "轮播或翻页箭头。",
  },
  8: {
    semanticName: "progress-track-large",
    usage: "成长页-大进度条轨道",
    renderMode: "nine-slice-x",
    suggestedCapInsets: { top: 18, right: 26, bottom: 18, left: 26 },
    notes: "宽度可变，实际开发按九宫格横向拉伸。",
  },
  9: {
    semanticName: "progress-fill-large",
    usage: "成长页-大进度条填充",
    renderMode: "nine-slice-x",
    suggestedCapInsets: { top: 16, right: 22, bottom: 16, left: 22 },
    notes: "宽度可变，实际开发按九宫格横向拉伸。",
  },
  10: {
    semanticName: "star-filled",
    usage: "成长页-已点亮星星",
    renderMode: "single",
    notes: "段位星级点亮态。",
  },
  11: {
    semanticName: "star-empty",
    usage: "成长页-未点亮星星",
    renderMode: "single",
    notes: "段位星级未点亮态。",
  },
  12: {
    semanticName: "pager-dot-active",
    usage: "成长页-轮播圆点选中态",
    renderMode: "single",
    notes: "分页器高亮点。",
  },
  13: {
    semanticName: "pager-dot-idle",
    usage: "成长页-轮播圆点未选中态",
    renderMode: "single",
    notes: "分页器普通点。",
  },
  14: {
    semanticName: "shield-fill-button-idle",
    usage: "成长页-防护罩充满按钮灰态",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 24, right: 24, bottom: 24, left: 24 },
    notes: "防护罩充满按钮的灰态背景。",
  },
  15: {
    semanticName: "flame-small-active",
    usage: "成长页-小火焰点亮态",
    renderMode: "single",
    notes: "连胜日历中的点亮火焰。",
  },
  16: {
    semanticName: "flame-small-idle",
    usage: "成长页-小火焰灰态",
    renderMode: "single",
    notes: "连胜日历中的未点亮火焰。",
  },
  17: {
    semanticName: "flame-large-active",
    usage: "成长页-大火焰主图",
    renderMode: "single",
    notes: "连胜主视觉火焰。",
  },
  18: {
    semanticName: "section-paper-bg-shared",
    usage: "成长页-连胜/成就共用背景框",
    renderMode: "nine-slice-xy",
    sharedKey: "section-paper-bg-shared",
    sharedWith: ["streak-section-bg", "achievement-section-bg"],
    suggestedCapInsets: { top: 40, right: 40, bottom: 40, left: 40 },
    notes: "连胜区和成就区共用这一张背景框，但最终长度按各自布局单独拉伸。",
  },
  19: {
    semanticName: "currency-gem",
    usage: "成长页-宝石图标",
    renderMode: "single",
    notes: "货币图标，可跨页面复用。",
  },
  20: {
    semanticName: "shield-fill-button-active",
    usage: "成长页-防护罩充满按钮亮态",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 22, right: 22, bottom: 22, left: 22 },
    notes: "防护罩充满按钮的亮态背景。",
  },
  21: {
    semanticName: "shield-active",
    usage: "成长页-防护罩激活态",
    renderMode: "single",
    notes: "防护罩图标点亮态。",
  },
  22: {
    semanticName: "shield-idle",
    usage: "成长页-防护罩灰态",
    renderMode: "single",
    notes: "防护罩图标未激活态。",
  },
  23: {
    semanticName: "panel-calendar-bg",
    usage: "成长页-日历面板底板",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 34, right: 30, bottom: 30, left: 30 },
    notes: "日历外框面板，格子内容动态时仍用九宫格保持边框稳定。",
  },
  24: {
    semanticName: "calendar-day-today-focus",
    usage: "成长页-日历当天选中框",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 24, right: 24, bottom: 24, left: 24 },
    notes: "日历中当天的选中框，可按单元格尺寸拉伸。",
  },
  25: {
    semanticName: "card-achievement-item-bg",
    usage: "成长页-成就单卡底板",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 28, right: 22, bottom: 28, left: 22 },
    notes: "成就列表单卡底板，宽高可按栅格尺寸变化。",
  },
  26: {
    semanticName: "button-bg-small-cta",
    usage: "成长页-小型按钮底板",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 20, right: 20, bottom: 20, left: 20 },
    notes: "适合查看全部这类短按钮。",
  },
  27: {
    semanticName: "panel-equipment-bg",
    usage: "成长页-装备/操作横条底板",
    renderMode: "nine-slice-xy",
    suggestedCapInsets: { top: 26, right: 26, bottom: 26, left: 26 },
    notes: "带右侧分隔线的横向底板，宽度按实际布局调整。",
  },
  28: {
    semanticName: "progress-track-mini",
    usage: "成长页-小进度条轨道",
    renderMode: "nine-slice-x",
    suggestedCapInsets: { top: 8, right: 14, bottom: 8, left: 14 },
    notes: "成就卡小进度条轨道，宽度动态变化。",
  },
  29: {
    semanticName: "progress-fill-mini",
    usage: "成长页-小进度条填充",
    renderMode: "nine-slice-x",
    suggestedCapInsets: { top: 8, right: 12, bottom: 8, left: 12 },
    notes: "成就卡小进度条填充，宽度动态变化。",
  },
};

async function main() {
  const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, "utf8"));
  const assets = manifest.assets.map((asset, index) => {
    const rule = ASSET_RULES[index + 1];
    if (!rule) {
      throw new Error(`Missing rule for asset ${index + 1}`);
    }

    return {
      index: index + 1,
      outputName: asset.name,
      semanticName: rule.semanticName,
      usage: rule.usage,
      renderMode: rule.renderMode,
      sharedKey: rule.sharedKey ?? null,
      sharedWith: rule.sharedWith ?? [],
      suggestedCapInsets: rule.suggestedCapInsets ?? null,
      trimSize: `${asset.trim.width}x${asset.trim.height}`,
      canvasSize: `${asset.canvas.width}x${asset.canvas.height}`,
      notes: rule.notes,
    };
  });

  const guide = {
    source: manifest.file,
    outputDir: manifest.outputDir,
    generatedAt: new Date().toISOString(),
    notes: [
      "背景底板、按钮底板、进度条轨道/填充在正式开发中优先按九宫格使用，不直接整图拉伸。",
      "可复用素材以 semanticName/sharedKey 为准，最终尺寸仍按具体页面布局重新适配。",
      "本文件是给正式接入用的开发说明，不替代切图 manifest。",
    ],
    assets,
  };

  await fs.writeFile(GUIDE_PATH, `${JSON.stringify(guide, null, 2)}\n`, "utf8");
  console.log(`Growth developer guide written to ${GUIDE_PATH}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
