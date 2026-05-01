import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';

const { width } = Dimensions.get('window');

const TABS = [
  {
    id: 'home',
    label: 'Home',
    route: '/(tabs)',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    id: 'reports',
    label: 'Reports',
    route: '/(tabs)/explore',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
  },
  {
    id: 'saved',
    label: 'Saved',
    route: '/saved',
    icon: 'heart-outline',
    activeIcon: 'heart',
  },
  {
    id: 'settings',
    label: 'Settings',
    route: '/settings',
    icon: 'ellipsis-horizontal-outline',
    activeIcon: 'ellipsis-horizontal',
  },
];

export default function BottomNavBar({ activeTab = 'home' }) {
  const router = useRouter();
  const pathname = usePathname();
  const [currentTab, setCurrentTab] = useState(activeTab);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Determine active tab based on current route
  useEffect(() => {
    if (pathname.includes('explore')) {
      setCurrentTab('reports');
    } else if (pathname.includes('saved')) {
      setCurrentTab('saved');
    } else if (pathname.includes('settings')) {
      setCurrentTab('settings');
    } else {
      setCurrentTab('home');
    }
  }, [pathname]);

  // Trigger scale animation when tab changes
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab]);

  const handleTabPress = (tab) => {
    setCurrentTab(tab.id);
    Animated.spring(scaleAnim, {
      toValue: 1.05,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }).start();
    });

    // Navigate to route
    try {
      router.push(tab.route);
    } catch {
      console.warn(`Navigation to ${tab.route} failed`);
    }
  };

  return (
    <View style={styles.navBarContainer}>
      <View style={styles.navBarPill}>
        {TABS.map((tab) => {
          const isActive = currentTab === tab.id;
          const iconName = isActive ? tab.activeIcon : tab.icon;

          return (
            <Pressable
              key={tab.id}
              onPress={() => handleTabPress(tab)}
              style={styles.tabButton}
              android_ripple={{ color: 'rgba(255,255,255,0.1)', radius: 30 }}>
              {isActive ? (
                <Animated.View
                  style={[
                    styles.activeCircle,
                    {
                      transform: [{ scale: scaleAnim }],
                    },
                  ]}>
                  <Ionicons name={iconName} size={24} color="#1a1a1a" />
                </Animated.View>
              ) : (
                <Ionicons name={iconName} size={24} color="rgba(255,255,255,0.5)" />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navBarContainer: {
    position: 'absolute',
    bottom: 28,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
  },
  navBarPill: {
    width: width * 0.75,
    height: 64,
    backgroundColor: '#1a1a1a',
    borderRadius: 40,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  tabButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
});