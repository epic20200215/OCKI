import type { SQLiteDatabase } from 'expo-sqlite';

export type GemTransactionRow = {
  tx_id: string;
  amount: number;
  type: string;
  source: string;
  created_at: string;
};

export async function insertGemTransaction(
  db: SQLiteDatabase,
  row: { amount: number; type: string; source: string; created_at?: string }
): Promise<void> {
  const txId = `gtx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const created = row.created_at ?? new Date().toISOString();
  await db.runAsync(
    `INSERT INTO gem_transactions (tx_id, amount, type, source, created_at) VALUES (?, ?, ?, ?, ?)`,
    [txId, row.amount, row.type, row.source, created]
  );
}

export async function listGemTransactions(db: SQLiteDatabase, limit: number): Promise<GemTransactionRow[]> {
  return db.getAllAsync<GemTransactionRow>(
    `SELECT tx_id, amount, type, source, created_at FROM gem_transactions
     ORDER BY datetime(created_at) DESC LIMIT ?`,
    [limit]
  );
}

export async function sumGemTransactionsBetween(
  db: SQLiteDatabase,
  startIso: string,
  endIsoExclusive: string
): Promise<number> {
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) AS total FROM gem_transactions WHERE created_at >= ? AND created_at < ?`,
    [startIso, endIsoExclusive]
  );
  return row?.total ?? 0;
}

