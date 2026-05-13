import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OckiTheme } from '@/constants/OckiTheme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: '页面不存在' }} />
      <View style={styles.container}>
        <Text style={styles.title}>这个页面暂时不存在。</Text>
        <Text style={styles.description}>请返回首页继续探索。</Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>返回首页</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: OckiTheme.color.surfaceBackground,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: OckiTheme.color.outlineStrong,
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    color: OckiTheme.color.textSecondary,
  },
  link: {
    marginTop: 24,
    minHeight: OckiTheme.touchTarget.minHeight,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: OckiTheme.radius.button,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.brandPrimary,
  },
  linkText: {
    fontSize: 16,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
});
