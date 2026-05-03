import type { SquareMessageIconId } from '@/components/ui/SecondBatchIcon';

export type SquareMockUser = {
  id: string;
  nickname: string;
  avatarEmoji: string;
  avatarColor: string;
  rankNameKey: string;
  starCount: number;
};

export type SquareMessageTemplate = {
  id: string;
  iconId: SquareMessageIconId;
  zh: string;
  en: string;
};

export type SquareMockMessage = {
  id: string;
  userId: string;
  templateId: string;
  createdAt: string;
  congratCount: number;
};

export const SQUARE_MOCK_USERS: SquareMockUser[] = [
  { id: 'u_ink_master', nickname: 'Ink_Master_99', avatarEmoji: '🧠', avatarColor: '#A5E4FF', rankNameKey: 'rank_researcher', starCount: 3 },
  { id: 'u_art_whiz', nickname: 'Art_Whiz', avatarEmoji: '🎨', avatarColor: '#FFE46A', rankNameKey: 'rank_analyst', starCount: 1 },
  { id: 'u_moon_farm', nickname: 'Moon_Farm', avatarEmoji: '🌙', avatarColor: '#D9D3FF', rankNameKey: 'rank_assistant', starCount: 3 },
  { id: 'u_tide_lab', nickname: 'Tide_Lab', avatarEmoji: '🌊', avatarColor: '#BEEBFF', rankNameKey: 'rank_investigator', starCount: 2 },
  { id: 'u_pixel_fox', nickname: 'Pixel_Fox', avatarEmoji: '🦊', avatarColor: '#FFD0A8', rankNameKey: 'rank_researcher', starCount: 1 },
  { id: 'u_star_gear', nickname: 'Star_Gear', avatarEmoji: '⚙️', avatarColor: '#C9F3D2', rankNameKey: 'rank_architect', starCount: 2 },
  { id: 'u_logic_bean', nickname: 'Logic_Bean', avatarEmoji: '🫘', avatarColor: '#F6D2FF', rankNameKey: 'rank_assistant', starCount: 3 },
  { id: 'u_rocket_mint', nickname: 'Rocket_Mint', avatarEmoji: '🚀', avatarColor: '#C4E9FF', rankNameKey: 'rank_navigator', starCount: 1 },
  { id: 'u_cloud_spark', nickname: 'Cloud_Spark', avatarEmoji: '☁️', avatarColor: '#D8DCFF', rankNameKey: 'rank_analyst', starCount: 4 },
  { id: 'u_shell_guard', nickname: 'Shell_Guard', avatarEmoji: '🐚', avatarColor: '#FFE0C5', rankNameKey: 'rank_inventor', starCount: 2 },
  { id: 'u_mayor_kid', nickname: '小市长_必达', avatarEmoji: '🧑‍✈️', avatarColor: '#C8F19D', rankNameKey: 'rank_investigator', starCount: 4 },
  { id: 'u_octi_fan', nickname: 'Octi_Fan', avatarEmoji: '🐙', avatarColor: '#A8E9D6', rankNameKey: 'rank_apprentice', starCount: 2 },
];

export const SQUARE_MESSAGE_TEMPLATES: SquareMessageTemplate[] = [
  { id: 'rank_up', iconId: 'square_rank_up', zh: '完成段位进化，晋升到 {rank}！', en: 'Rank evolved to {rank}!' },
  { id: 'star_up', iconId: 'square_star_up', zh: '星级进化 +{star}，节奏稳住了！', en: 'Star level +{star}.' },
  { id: 'achievement', iconId: 'square_achievement', zh: '解锁成就「{achievement}」！', en: 'Unlocked achievement: {achievement}.' },
  { id: 'event_done', iconId: 'square_event_done', zh: '完成活动「{event}」，拿下关键进度。', en: 'Finished event: {event}.' },
];

export const SQUARE_MOCK_MESSAGES: SquareMockMessage[] = [
  { id: 'm_1', userId: 'u_mayor_kid', templateId: 'star_up', createdAt: '2026-03-31T08:12:00.000Z', congratCount: 29 },
  { id: 'm_2', userId: 'u_ink_master', templateId: 'rank_up', createdAt: '2026-03-31T06:40:00.000Z', congratCount: 13 },
  { id: 'm_3', userId: 'u_tide_lab', templateId: 'achievement', createdAt: '2026-03-30T13:28:00.000Z', congratCount: 17 },
  { id: 'm_4', userId: 'u_art_whiz', templateId: 'event_done', createdAt: '2026-03-30T10:55:00.000Z', congratCount: 9 },
  { id: 'm_5', userId: 'u_pixel_fox', templateId: 'star_up', createdAt: '2026-03-29T11:05:00.000Z', congratCount: 5 },
  { id: 'm_6', userId: 'u_cloud_spark', templateId: 'rank_up', createdAt: '2026-03-29T08:10:00.000Z', congratCount: 11 },
  { id: 'm_7', userId: 'u_shell_guard', templateId: 'achievement', createdAt: '2026-03-28T09:30:00.000Z', congratCount: 6 },
  { id: 'm_8', userId: 'u_moon_farm', templateId: 'event_done', createdAt: '2026-03-27T12:12:00.000Z', congratCount: 7 },
  { id: 'm_9', userId: 'u_logic_bean', templateId: 'star_up', createdAt: '2026-03-27T04:36:00.000Z', congratCount: 4 },
  { id: 'm_10', userId: 'u_rocket_mint', templateId: 'rank_up', createdAt: '2026-03-26T06:36:00.000Z', congratCount: 10 },
];

export const SQUARE_MESSAGE_PAYLOADS: Record<string, Record<string, string | number>> = {
  m_1: { star: 2 },
  m_2: { rank: '分析师' },
  m_3: { achievement: '节奏王者' },
  m_4: { event: '周末探索' },
  m_5: { star: 1 },
  m_6: { rank: '架构师' },
  m_7: { achievement: '海岸追风者' },
  m_8: { event: '每日挑战' },
  m_9: { star: 3 },
  m_10: { rank: '领航员' },
};
