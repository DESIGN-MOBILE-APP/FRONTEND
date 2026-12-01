// Navigation — auth gate → role-based bottom tabs → pushed screens.
// Design Head: Dashboard, Design Requests, Approvals, More. Design Team: Dashboard, My Tasks, More.
// Notifications is reached from the header bell (no bottom tab).
import React from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../auth/AuthContext';
import { colors } from '../theme';
import { Loader } from '../components/ui';
import HeaderBell from '../components/HeaderBell';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import RequestsScreen from '../screens/RequestsScreen';
import RequestDetailScreen from '../screens/RequestDetailScreen';
import NewRequestScreen from '../screens/NewRequestScreen';
import PendingApprovalsScreen from '../screens/PendingApprovalsScreen';
import DesignTeamScreen from '../screens/DesignTeamScreen';
import TeamAccountsScreen from '../screens/TeamAccountsScreen';
import CreateAccountScreen from '../screens/CreateAccountScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MoreScreen from '../screens/MoreScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ICONS = { Dashboard: 'grid-outline', Requests: 'documents-outline', Team: 'people-outline', Tasks: 'brush-outline', Approvals: 'checkmark-done-outline', More: 'ellipsis-horizontal' };

function MainTabs() {
  const insets = useSafeAreaInsets();
  const { isHead } = useAuth();
  const bottom = Math.max(insets.bottom, 8);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '800' },
        headerRight: () => <HeaderBell />,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.lineSoft, height: 56 + bottom, paddingBottom: bottom, paddingTop: 7 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name] || 'ellipse-outline'} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
      {isHead ? (
        <>
          <Tab.Screen name="Requests" component={RequestsScreen} options={{ title: 'Design Requests' }} />
          <Tab.Screen name="Team" component={DesignTeamScreen} options={{ title: 'Design Team' }} />
          <Tab.Screen name="Approvals" component={PendingApprovalsScreen} options={{ title: 'Pending Approvals' }} />
        </>
      ) : (
        <Tab.Screen name="Tasks" component={RequestsScreen} options={{ title: 'My Tasks' }} />
      )}
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, booting } = useAuth();
  if (booting) return <View style={{ flex: 1, backgroundColor: colors.bg }}><Loader label="Loading…" /></View>;
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.navy }, headerTintColor: colors.white, headerTitleStyle: { fontWeight: '800' } }}>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="RequestDetail" component={RequestDetailScreen} options={{ title: 'Request' }} />
          <Stack.Screen name="NewRequest" component={NewRequestScreen} options={{ title: 'New Design Request' }} />
          <Stack.Screen name="TeamAccounts" component={TeamAccountsScreen} options={{ title: 'Team Accounts' }} />
          <Stack.Screen name="CreateAccount" component={CreateAccountScreen} options={{ title: 'Create Account' }} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Account' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
