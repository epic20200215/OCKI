import { Image, type ImageStyle, type StyleProp } from 'react-native';

export type RankIconId =
  | 'rank_apprentice'
  | 'rank_assistant'
  | 'rank_investigator'
  | 'rank_researcher'
  | 'rank_analyst'
  | 'rank_inventor'
  | 'rank_architect'
  | 'rank_navigator'
  | 'rank_pioneer';

export type AchievementIconId =
  | 'ach_tasks_1'
  | 'ach_tasks_20'
  | 'ach_region_town_10'
  | 'ach_region_beach_10'
  | 'ach_rank_1'
  | 'ach_rank_8'
  | 'ach_login_7'
  | 'ach_login_30'
  | 'ach_streak_7'
  | 'ach_streak_21'
  | 'ach_six_total_90'
  | 'ach_six_total_180';

export type SquareMessageIconId =
  | 'square_rank_up'
  | 'square_star_up'
  | 'square_achievement'
  | 'square_event_done'
  | 'square_task_result'
  | 'square_task_feedback'
  | 'square_region_unlock'
  | 'square_license_upgrade';

export type SecondBatchIconId = RankIconId | AchievementIconId | SquareMessageIconId;

const ICON_SOURCE: Record<SecondBatchIconId, number> = {
  rank_apprentice: require('../../assets/images/second-batch/icons/ranks/rank_apprentice.png'),
  rank_assistant: require('../../assets/images/second-batch/icons/ranks/rank_assistant.png'),
  rank_investigator: require('../../assets/images/second-batch/icons/ranks/rank_investigator.png'),
  rank_researcher: require('../../assets/images/second-batch/icons/ranks/rank_researcher.png'),
  rank_analyst: require('../../assets/images/second-batch/icons/ranks/rank_analyst.png'),
  rank_inventor: require('../../assets/images/second-batch/icons/ranks/rank_inventor.png'),
  rank_architect: require('../../assets/images/second-batch/icons/ranks/rank_architect.png'),
  rank_navigator: require('../../assets/images/second-batch/icons/ranks/rank_navigator.png'),
  rank_pioneer: require('../../assets/images/second-batch/icons/ranks/rank_pioneer.png'),
  ach_tasks_1: require('../../assets/images/second-batch/icons/achievements/ach_tasks_1.png'),
  ach_tasks_20: require('../../assets/images/second-batch/icons/achievements/ach_tasks_20.png'),
  ach_region_town_10: require('../../assets/images/second-batch/icons/achievements/ach_region_town_10.png'),
  ach_region_beach_10: require('../../assets/images/second-batch/icons/achievements/ach_region_beach_10.png'),
  ach_rank_1: require('../../assets/images/second-batch/icons/achievements/ach_rank_1.png'),
  ach_rank_8: require('../../assets/images/second-batch/icons/achievements/ach_rank_8.png'),
  ach_login_7: require('../../assets/images/second-batch/icons/achievements/ach_login_7.png'),
  ach_login_30: require('../../assets/images/second-batch/icons/achievements/ach_login_30.png'),
  ach_streak_7: require('../../assets/images/second-batch/icons/achievements/ach_streak_7.png'),
  ach_streak_21: require('../../assets/images/second-batch/icons/achievements/ach_streak_21.png'),
  ach_six_total_90: require('../../assets/images/second-batch/icons/achievements/ach_six_total_90.png'),
  ach_six_total_180: require('../../assets/images/second-batch/icons/achievements/ach_six_total_180.png'),
  square_rank_up: require('../../assets/images/second-batch/icons/square/square_rank_up.png'),
  square_star_up: require('../../assets/images/second-batch/icons/square/square_star_up.png'),
  square_achievement: require('../../assets/images/second-batch/icons/square/square_achievement.png'),
  square_event_done: require('../../assets/images/second-batch/icons/square/square_event_done.png'),
  square_task_result: require('../../assets/images/second-batch/icons/square/square_task_result.png'),
  square_task_feedback: require('../../assets/images/second-batch/icons/square/square_task_feedback.png'),
  square_region_unlock: require('../../assets/images/second-batch/icons/square/square_region_unlock.png'),
  square_license_upgrade: require('../../assets/images/second-batch/icons/square/square_license_upgrade.png'),
};

export function SecondBatchIcon({
  id,
  size = 32,
  style,
}: {
  id: SecondBatchIconId;
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={ICON_SOURCE[id]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}
