import { Slot } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StyleSheet, View } from 'react-native';

import { initDatabase } from '@/lib/db/database';
import { getOckiDatabaseName } from '@/lib/db/databaseName';

const BG = '#652fe7';

/**
 * SQLite 仅包裹需要数据库的路由。根级 index / onboarding 不经过此处。
 * 使用 useSuspense={false}：部分机型上 openDatabaseAsync + Suspense 会长时间停在
 * 与门禁相同的 fallback 图，看起来像「永远启动页」。非 Suspense 模式在就绪前由下方底色垫住。
 */
export default function DbLayout() {
  return (
    <View style={styles.root}>
      <SQLiteProvider
        databaseName={getOckiDatabaseName()}
        onInit={initDatabase}
        useSuspense={false}
        onError={(e) => {
          console.error('[OCKI] SQLiteProvider init failed', e);
        }}>
        <Slot />
      </SQLiteProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
});

