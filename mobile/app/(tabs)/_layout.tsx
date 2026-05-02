import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
        }}
      />
      <Tabs.Screen
        name="pickup"
        options={{
          title: 'My Pickup',
        }}
      />
      {/* Space for the FAB */}
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notification',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
        }}
      />
      <Tabs.Screen
        name="manager"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="worker"
        options={{
          href: null,
        }}
      />
      {/* Hide the explore tab if it still exists but we don't want it in the bottom bar */}
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
