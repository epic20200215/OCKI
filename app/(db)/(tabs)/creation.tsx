import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';
import { OckiTheme } from '@/constants/OckiTheme';

const CREATION_BODY_COPY =
  '你可以用生活案例结合AI应用场景来创作委托任务，OCKI大模型会生成由你创作的全新委托任务。其他玩家体验后可以点赞，点赞达到阶段会给创作者晶币奖励。';

export default function CreationTab() {
  return (
    <TabScreenScaffold>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name="create" size={42} color={OckiTheme.color.outlineStrong} />
        </View>
        <Text style={styles.kicker}>即将开放</Text>
        <Text style={styles.title}>创作自己的委托</Text>
        <Text style={styles.body}>{CREATION_BODY_COPY}</Text>
      </View>

      <View style={styles.steps}>
        {['写下创意', '生成委托', '玩家体验', '点赞奖励'].map((item, index) => (
          <View key={item} style={styles.step}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{item}</Text>
          </View>
        ))}
      </View>
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF4D9',
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFC222',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  kicker: {
    fontSize: 14,
    fontWeight: '900',
    color: '#E8662A',
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '800',
    color: '#684626',
    textAlign: 'center',
  },
  steps: {
    marginTop: 16,
    gap: 10,
  },
  step: {
    minHeight: 58,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
  },
  stepBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#8FD5FF',
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  stepText: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
