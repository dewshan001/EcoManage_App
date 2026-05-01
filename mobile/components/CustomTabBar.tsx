import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

const { width } = Dimensions.get('window');

const BAR_BG = '#1a1a1a';
const FAB_BG = '#2a2a2a';
const ACTIVE = '#00e64d';
const INACTIVE = '#ffffff';
const BAR_RADIUS = 28;
const BAR_HEIGHT = 72;
const NOTCH_RADIUS = 34;
const NOTCH_DEPTH = 18;
const FAB_SIZE = 58;
const FAB_GAP = 76;

type IconProps = { color: string; size?: number };

function HomeIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6H9.5v6h-5a1 1 0 0 1-1-1v-9.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function GridIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 4h7v7H4z" stroke={color} strokeWidth={1.8} />
      <Path d="M13 4h7v7h-7z" stroke={color} strokeWidth={1.8} />
      <Path d="M4 13h7v7H4z" stroke={color} strokeWidth={1.8} />
      <Path d="M13 13h7v7h-7z" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

function BellIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 17h12c-1.5-1.6-2.5-3-2.5-6a3.5 3.5 0 1 0-7 0c0 3-1 4.4-2.5 6Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M9.5 19a2.5 2.5 0 0 0 5 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function PersonIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" stroke={color} strokeWidth={1.8} />
      <Path d="M5 20a7 7 0 0 1 14 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function PlusIcon({ color, size = 26 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const barWidth = width - 32;
  const centerX = barWidth / 2;

  const barPath = `
    M ${BAR_RADIUS} 0
    H ${centerX - NOTCH_RADIUS}
    C ${centerX - NOTCH_RADIUS * 0.6} 0 ${centerX - NOTCH_RADIUS * 0.6} ${NOTCH_DEPTH} ${centerX} ${NOTCH_DEPTH}
    C ${centerX + NOTCH_RADIUS * 0.6} ${NOTCH_DEPTH} ${centerX + NOTCH_RADIUS * 0.6} 0 ${centerX + NOTCH_RADIUS} 0
    H ${barWidth - BAR_RADIUS}
    A ${BAR_RADIUS} ${BAR_RADIUS} 0 0 1 ${barWidth} ${BAR_RADIUS}
    V ${BAR_HEIGHT - BAR_RADIUS}
    A ${BAR_RADIUS} ${BAR_RADIUS} 0 0 1 ${barWidth - BAR_RADIUS} ${BAR_HEIGHT}
    H ${BAR_RADIUS}
    A ${BAR_RADIUS} ${BAR_RADIUS} 0 0 1 0 ${BAR_HEIGHT - BAR_RADIUS}
    V ${BAR_RADIUS}
    A ${BAR_RADIUS} ${BAR_RADIUS} 0 0 1 ${BAR_RADIUS} 0
    Z
  `;

  // Filter out the 'explore' tab or any tab with href: null
  const visibleRoutes = state.routes.filter((route) => {
    const { options } = descriptors[route.key];
    return options.href !== null;
  });

  const leftRoutes = visibleRoutes.slice(0, 2);
  const rightRoutes = visibleRoutes.slice(2, 4);

  const renderIcon = (name: string, focused: boolean) => {
    const color = focused ? ACTIVE : INACTIVE;
    if (name === 'index') {
      return <HomeIcon color={color} />;
    }
    if (name === 'pickup') {
      return <GridIcon color={color} />;
    }
    if (name === 'notifications') {
      return <BellIcon color={color} />;
    }
    if (name === 'profile') {
      return <PersonIcon color={color} />;
    }
    return null;
  };

  const renderTab = (route: (typeof visibleRoutes)[number]) => {
    const { options } = descriptors[route.key];
    const label = options.title !== undefined ? options.title : route.name;
    const isFocused = state.index === state.routes.findIndex((r) => r.key === route.key);

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TouchableOpacity
        key={route.key}
        onPress={onPress}
        style={styles.tabItem}
        activeOpacity={0.7}
      >
        {renderIcon(route.name, isFocused)}
        <Text style={[styles.label, { color: isFocused ? ACTIVE : INACTIVE }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom > 0 ? insets.bottom : 10 }]}>
      <View style={styles.tabBarMain}>
        <Svg width={barWidth} height={BAR_HEIGHT} style={styles.tabBarBackground}>
          <Path d={barPath} fill={BAR_BG} />
        </Svg>

        <View style={[styles.tabRow, { width: barWidth, height: BAR_HEIGHT }]}>
          <View style={styles.tabGroup}>{leftRoutes.map(renderTab)}</View>
          <View style={styles.fabPlaceholder} />
          <View style={styles.tabGroup}>{rightRoutes.map(renderTab)}</View>
        </View>
      </View>

      <View style={styles.fabContainer}>
        <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
          <PlusIcon color={ACTIVE} size={28} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  tabBarMain: {
    height: BAR_HEIGHT,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarBackground: {
    position: 'absolute',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  tabGroup: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  fabPlaceholder: {
    width: FAB_GAP,
    height: BAR_HEIGHT,
  },
  label: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
    textAlign: 'center',
  },
  fabContainer: {
    position: 'absolute',
    top: -28,
    left: width / 2 - FAB_SIZE / 2,
    width: FAB_SIZE,
    height: FAB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    backgroundColor: FAB_BG,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
});
