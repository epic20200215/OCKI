import type { ReactNode } from 'react';
import type { ScrollViewProps } from 'react-native';

import { OckiTopStatusBar } from '@/components/ui/OckiTopStatusBar';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  scrollViewProps?: Omit<ScrollViewProps, 'children' | 'style' | 'contentContainerStyle'>;
};

export function TabScreenScaffold({
  children,
  scroll = true,
  scrollViewProps,
}: Props) {
  return (
    <ScreenScaffold
      scroll={scroll}
      topSlot={<OckiTopStatusBar />}
      topSlotEdgeToEdge
      topSlotEntranceAnimation={false}
      homeBackground
      scrollViewProps={scrollViewProps}
      entranceAnimation>
      {children}
    </ScreenScaffold>
  );
}
