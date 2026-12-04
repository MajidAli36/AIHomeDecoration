import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Redirect, Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { LoadingState } from '@/components';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useTheme } from '@/theme';

function tabIcon(
  name: keyof typeof Ionicons.glyphMap,
  focusedName: keyof typeof Ionicons.glyphMap,
  focused: boolean,
  color: string,
  size: number,
) {
  return <Ionicons name={focused ? focusedName : name} size={size} color={color} />;
}

/**
 * Always keep Tabs mounted to avoid unhandled ROUTE_NAMES_CHANGED (SDK 58).
 */
export default function TabsLayout() {
  const { isLoading, isAuthenticated, needsProfileSetup } = useRequireAuth();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: true,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: {
            fontSize: 17,
            fontWeight: '600',
            color: colors.textPrimary,
          },
          headerTintColor: colors.accent,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textTertiary,
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: Platform.OS === 'ios' ? 'transparent' : colors.tabBar,
            borderTopColor: colors.border,
            borderTopWidth: StyleSheet.hairlineWidth,
            height: Platform.OS === 'ios' ? 88 : 64,
            paddingTop: 6,
            elevation: 0,
          },
          tabBarBackground: () =>
            Platform.OS === 'ios' ? (
              <BlurView
                intensity={64}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBar }]} />
            ),
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            headerShown: false,
            tabBarIcon: ({ color, size, focused }) =>
              tabIcon('home-outline', 'home', focused, String(color), size),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Explore',
            tabBarIcon: ({ color, size, focused }) =>
              tabIcon('compass-outline', 'compass', focused, String(color), size),
          }}
        />
        <Tabs.Screen
          name="studio"
          options={{
            title: 'Studio',
            tabBarLabel: 'Studio',
            headerTitle: 'Property & Project Studio',
            // Keep the route mounted; hide the tab when Studio is flagged off.
            href: features.propertyStudio ? undefined : null,
            tabBarIcon: ({ color, size, focused }) =>
              tabIcon('business-outline', 'business', focused, String(color), size),
          }}
        />
        <Tabs.Screen
          name="projects"
          options={{
            title: 'Projects',
            tabBarIcon: ({ color, size, focused }) =>
              tabIcon('folder-outline', 'folder', focused, String(color), size),
          }}
        />
        <Tabs.Screen
          name="designs"
          options={{
            title: 'Designs',
            href: null,
            tabBarIcon: ({ color, size, focused }) =>
              tabIcon('color-palette-outline', 'color-palette', focused, String(color), size),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            headerShown: false,
            tabBarIcon: ({ color, size, focused }) =>
              tabIcon('person-outline', 'person', focused, String(color), size),
          }}
        />
      </Tabs>

      {isLoading ? (
        <View style={styles.overlay}>
          <LoadingState fullScreen message="Checking session…" />
        </View>
      ) : null}

      {!isLoading && !isAuthenticated ? <Redirect href={routes.login} /> : null}
      {!isLoading && isAuthenticated && needsProfileSetup ? (
        <Redirect href={routes.profileSetup} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
  },
});
