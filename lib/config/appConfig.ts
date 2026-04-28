import { ConfigManager } from '@/lib/config/configManager';

export function getAppConfig() {
  return {
    economy: ConfigManager.economy,
    rewards: ConfigManager.rewards,
    rank: ConfigManager.rank,
    npc: ConfigManager.npc,
    regions: ConfigManager.regions,
    dailyTasks: ConfigManager.dailyTasks,
    ageBand: ConfigManager.ageBand,
    abilityLayer: ConfigManager.abilityLayer,
    explorationLicense: ConfigManager.explorationLicense,
    fixedFirstBatch: ConfigManager.fixedFirstBatch,
    onboardingIntro: ConfigManager.onboardingIntro,
    topics: ConfigManager.topics,
    tasks: ConfigManager.tasks,
  };
}

export function getEconomyConfig() {
  return getAppConfig().economy;
}

export function getRewardsConfig() {
  return getAppConfig().rewards;
}

export function getRankConfig() {
  return getAppConfig().rank;
}

export function getRegionsConfig() {
  return getAppConfig().regions;
}

export function getDailyTasksConfig() {
  return getAppConfig().dailyTasks;
}

export function getAgeBandConfig() {
  return getAppConfig().ageBand;
}

export function getAbilityLayerConfig() {
  return getAppConfig().abilityLayer;
}

export function getExplorationLicenseConfig() {
  return getAppConfig().explorationLicense;
}

export function getFixedFirstBatchConfig() {
  return getAppConfig().fixedFirstBatch;
}

export function getOnboardingIntroConfig() {
  return getAppConfig().onboardingIntro;
}

export function getTopicsConfig() {
  return getAppConfig().topics;
}

export function getTasksConfig() {
  return getAppConfig().tasks;
}
