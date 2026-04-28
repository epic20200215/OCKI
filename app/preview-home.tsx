import HomeTab from '@/app/(db)/(tabs)/index';
import { initDatabase } from '@/lib/db/database';
import { SQLiteProvider } from 'expo-sqlite';
import { StyleSheet, View } from 'react-native';

const BG = '#652fe7';

export default function PreviewHomeScreen() {
  return (
    <View style={styles.root}>
      <SQLiteProvider
        databaseName="ocki.db"
        onInit={initDatabase}
        useSuspense={false}
        onError={(e) => {
          console.error('[OCKI] SQLiteProvider init failed in preview-home', e);
        }}>
        <HomeTab />
      </SQLiteProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
});
