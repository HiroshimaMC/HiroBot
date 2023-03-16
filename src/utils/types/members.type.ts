export type IncreaseMessagesResponse = {
  level: number;
  upLevel: boolean;
};

export type GetRankResponse = {
  xp: number;
  requiredXp: number;
  level: number;
  rank: number;
};

export type Invite = {
  userId: string;
  createdAt: string;
}