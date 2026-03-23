import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import ModeSelector from '../screens/ModeSelector';
import ParentDashboard from '../screens/parent/ParentDashboard';
import ParentSchedule from '../screens/parent/ParentSchedule';
import ChildHome from '../screens/child/ChildHome';
import Settings from '../screens/Settings';
import { Colors } from '../theme/colors';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function ParentTabs() {
  const C = Colors.parent;
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.cardBorder, height: 80, paddingBottom: 12 },
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = { Dashboard: focused ? 'pulse' : 'pulse-outline', Schedule: focused ? 'calendar' : 'calendar-outline', Settings: focused ? 'settings' : 'settings-outline' };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={ParentDashboard} />
      <Tab.Screen name="Schedule" component={ParentSchedule} />
      <Tab.Screen name="Settings" component={Settings} />
    </Tab.Navigator>
  );
}

function ChildTabs() {
  const C = Colors.child;
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: '#E0E0E0', height: 80, paddingBottom: 12 },
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ focused, color }) => {
          const icons = { 'My Day': focused ? 'sunny' : 'sunny-outline', Settings: focused ? 'settings' : 'settings-outline' };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="My Day" component={ChildHome} />
      <Tab.Screen name="Settings" component={Settings} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="ModeSelector">
        <Stack.Screen name="ModeSelector" component={ModeSelector} />
        <Stack.Screen name="ParentTabs" component={ParentTabs} />
        <Stack.Screen name="ChildTabs" component={ChildTabs} />
        <Stack.Screen name="ParentSchedule" component={ParentSchedule} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
