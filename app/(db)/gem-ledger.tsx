import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { listGemTransactions, type GemTransactionRow } from '@/lib/db/gemTransactionRepository';

function humanizeSource(source: string) {
  return source.replace(/_/g, ' ');
}

export default function GemLedgerScreen() {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const [rows, setRows] = useState<GemTransactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const result = await listGemTransactions(db, 100);
    setRows(result);
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load])
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('gemLedger.title')} />
        <OckiCard tone="white" style={styles.heroCard}>
          <Text style={styles.heroTitle}>{t('gemLedger.title')}</Text>
          <Text style={styles.heroBody}>{t('gemLedger.hint')}</Text>
        </OckiCard>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
          </View>
        ) : rows.length === 0 ? (
          <OckiCard tone="white" style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t('gemLedger.empty')}</Text>
          </OckiCard>
        ) : (
          <View style={styles.list}>
            {rows.map((row) => {
              const positive = row.amount > 0;
              return (
                <OckiCard key={row.tx_id} tone={positive ? 'mint' : 'warm'} style={styles.itemCard}>
                  <View style={styles.itemTopRow}>
                    <View style={styles.amountWrap}>
                      <Ionicons name={positive ? 'add-outline' : 'remove-outline'} size={18} color={OckiTheme.color.outlineStrong} />
                      <Text style={styles.amountText}>{positive ? '+' : ''}{row.amount}</Text>
                    </View>
                    <Text style={styles.dateText}>{row.created_at.slice(0, 16).replace('T', ' ')}</Text>
                  </View>
                  <Text style={styles.sourceText}>{humanizeSource(row.source)}</Text>
                  <Text style={styles.typeText}>{row.type}</Text>
                </OckiCard>
              );
            })}
          </View>
        )}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 16,
    gap: 6,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  loadingWrap: {
    minHeight: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    gap: 6,
  },
  emptyText: {
    textAlign: 'center',
    color: OckiTheme.color.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  list: {
    gap: 12,
    paddingBottom: 12,
  },
  itemCard: {
    gap: 8,
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  amountText: {
    fontSize: 24,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  sourceText: {
    fontSize: 15,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
    textTransform: 'capitalize',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
});
