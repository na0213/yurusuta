import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import {
  HomeIcon,
  TargetIcon,
  SproutIcon,
  FlowerIcon,
  ChartIcon,
} from '@/components/icons';

type TabBarProps = BottomTabBarProps;

const TAB_CONFIG = [
  { name: 'index', label: 'ホーム', Icon: HomeIcon },
  { name: 'challenge', label: 'チャレンジ', Icon: TargetIcon },
  { name: 'done-log', label: '記録', Icon: FlowerIcon },
  { name: 'garden', label: '進捗', Icon: SproutIcon },
  { name: 'review', label: '振り返り', Icon: ChartIcon },
];

interface TabItemProps {
  config: (typeof TAB_CONFIG)[number];
  isActive: boolean;
  onPress: () => void;
}

function TabItem({ config, isActive, onPress }: TabItemProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(1.08, { duration: 75 }),
      withTiming(1.0, { duration: 75 })
    );
    onPress();
  };

  const color = isActive ? Colors.tabBarActive : Colors.tabBarInactive;
  const { Icon } = config;

  return (
    <TouchableOpacity style={styles.tabItem} onPress={handlePress} activeOpacity={1}>
      <Animated.View style={[styles.tabContent, animatedStyle]}>
        <Icon width={22} height={22} color={color} />
        {isActive && <View style={styles.activeIndicator} />}
        <Text style={[styles.tabLabel, { color }]}>{config.label}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export function CustomTabBar({ state, descriptors: _descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const config = TAB_CONFIG.find((t) => t.name === route.name);
        if (!config) return null;

        const isActive = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isActive && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TabItem
            key={route.key}
            config={config}
            isActive={isActive}
            onPress={onPress}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.tabBarBg,
    borderTopWidth: 1,
    borderTopColor: Colors.tabBarBorder,
    height: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    gap: 2,
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginTop: 2,
  },
  tabLabel: {
    fontFamily: Fonts.body,
    fontSize: 9,
  },
});
