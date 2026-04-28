import economyJson from '../../assets/config/config_economy.json';
import rewardsJson from '../../assets/config/config_rewards.json';
import rankJson from '../../assets/config/config_rank.json';
import npcJson from '../../assets/config/config_npc.json';
import regionsJson from '../../assets/config/config_regions.json';
import dailyTasksJson from '../../assets/config/config_daily_tasks.json';
import ageBandJson from '../../assets/config/config_age_band.json';
import abilityLayerJson from '../../assets/config/config_ability_layer.json';
import explorationLicenseJson from '../../assets/config/config_exploration_license.json';
import fixedFirstBatchJson from '../../assets/config/config_fixed_first_batch.json';
import onboardingIntroJson from '../../assets/config/config_onboarding_intro.json';
import topicsJson from '../../assets/config/topics.json';
import tasksJson from '../../assets/config/tasks.json';

export type EconomyConfig = typeof economyJson;
export type RewardsConfig = typeof rewardsJson;
export type RankConfig = typeof rankJson;
export type NpcConfig = typeof npcJson;
export type RegionsConfig = typeof regionsJson;
export type DailyTasksConfig = typeof dailyTasksJson;
export type AgeBandConfig = typeof ageBandJson;
export type AbilityLayerConfig = typeof abilityLayerJson;
export type ExplorationLicenseConfig = typeof explorationLicenseJson;
export type FixedFirstBatchConfig = typeof fixedFirstBatchJson;
export type OnboardingIntroConfig = typeof onboardingIntroJson;
export type TopicsConfig = typeof topicsJson;
export type TasksConfig = typeof tasksJson;

let economy: EconomyConfig = economyJson;
let rewards: RewardsConfig = rewardsJson;
let rank: RankConfig = rankJson;
let npc: NpcConfig = npcJson;
let regions: RegionsConfig = regionsJson;
let dailyTasks: DailyTasksConfig = dailyTasksJson;
let ageBand: AgeBandConfig = ageBandJson;
let abilityLayer: AbilityLayerConfig = abilityLayerJson;
let explorationLicense: ExplorationLicenseConfig = explorationLicenseJson;
let fixedFirstBatch: FixedFirstBatchConfig = fixedFirstBatchJson;
let onboardingIntro: OnboardingIntroConfig = onboardingIntroJson;
let topics: TopicsConfig = topicsJson;
let tasks: TasksConfig = tasksJson;

/** Replace configs (e.g. tests or future remote override). */
export function setConfigs(partial: {
  economy?: EconomyConfig;
  rewards?: RewardsConfig;
  rank?: RankConfig;
  npc?: NpcConfig;
  regions?: RegionsConfig;
  dailyTasks?: DailyTasksConfig;
  ageBand?: AgeBandConfig;
  abilityLayer?: AbilityLayerConfig;
  explorationLicense?: ExplorationLicenseConfig;
  fixedFirstBatch?: FixedFirstBatchConfig;
  onboardingIntro?: OnboardingIntroConfig;
  topics?: TopicsConfig;
  tasks?: TasksConfig;
}) {
  if (partial.economy) economy = partial.economy;
  if (partial.rewards) rewards = partial.rewards;
  if (partial.rank) rank = partial.rank;
  if (partial.npc) npc = partial.npc;
  if (partial.regions) regions = partial.regions;
  if (partial.dailyTasks) dailyTasks = partial.dailyTasks;
  if (partial.ageBand) ageBand = partial.ageBand;
  if (partial.abilityLayer) abilityLayer = partial.abilityLayer;
  if (partial.explorationLicense) explorationLicense = partial.explorationLicense;
  if (partial.fixedFirstBatch) fixedFirstBatch = partial.fixedFirstBatch;
  if (partial.onboardingIntro) onboardingIntro = partial.onboardingIntro;
  if (partial.topics) topics = partial.topics;
  if (partial.tasks) tasks = partial.tasks;
}

export function resetConfigsToBundled() {
  economy = economyJson;
  rewards = rewardsJson;
  rank = rankJson;
  npc = npcJson;
  regions = regionsJson;
  dailyTasks = dailyTasksJson;
  ageBand = ageBandJson;
  abilityLayer = abilityLayerJson;
  explorationLicense = explorationLicenseJson;
  fixedFirstBatch = fixedFirstBatchJson;
  onboardingIntro = onboardingIntroJson;
  topics = topicsJson;
  tasks = tasksJson;
}

export const ConfigManager = {
  get economy(): EconomyConfig {
    return economy;
  },
  get rewards(): RewardsConfig {
    return rewards;
  },
  get rank(): RankConfig {
    return rank;
  },
  get npc(): NpcConfig {
    return npc;
  },
  get regions(): RegionsConfig {
    return regions;
  },
  get dailyTasks(): DailyTasksConfig {
    return dailyTasks;
  },
  get ageBand(): AgeBandConfig {
    return ageBand;
  },
  get abilityLayer(): AbilityLayerConfig {
    return abilityLayer;
  },
  get explorationLicense(): ExplorationLicenseConfig {
    return explorationLicense;
  },
  get fixedFirstBatch(): FixedFirstBatchConfig {
    return fixedFirstBatch;
  },
  get onboardingIntro(): OnboardingIntroConfig {
    return onboardingIntro;
  },
  get topics(): TopicsConfig {
    return topics;
  },
  get tasks(): TasksConfig {
    return tasks;
  },
};
