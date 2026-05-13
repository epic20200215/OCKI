export function profileNumber(seed: number) {
  return 900 + (seed % 900);
}

export function buildUserNickname({
  gems,
  lifetimeTaskCompletes,
  streak,
}: {
  gems: number;
  lifetimeTaskCompletes: number;
  streak: number;
}) {
  return `OCKI #${profileNumber(streak * 5 + lifetimeTaskCompletes * 9 + gems)}`;
}
