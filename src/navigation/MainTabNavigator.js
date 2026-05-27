import React from 'react';
import { TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useAppContext } from '../context/AppContext';
import HomeScreen from '../screens/HomeScreen';
import RoadmapStackNavigator from './RoadmapStackNavigator';
import NotebookScreen from '../screens/NotebookScreen';

const Tab = createBottomTabNavigator();

function ThemeToggleButton() {
  const { theme, toggleTheme, colors } = useAppContext();

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      style={{ marginRight: 16, padding: 4 }}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <MaterialCommunityIcons
        name={theme === 'dark' ? 'white-balance-sunny' : 'moon-waning-crescent'}
        size={22}
        color={colors.text}
      />
    </TouchableOpacity>
  );
}

export default function MainTabNavigator() {
  const { colors, theme } = useAppContext();

  return (
    <>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.tabBarBorder,
            borderTopWidth: 1,
            height: 72,
            paddingBottom: 10,
            paddingTop: 10,
            elevation: 12,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textTertiary,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Inicio',
            headerShown: true,
            headerTitle: '',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '800', color: colors.text },
            headerRight: () => <ThemeToggleButton />,
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="home-outline" color={color} size={26} />
            ),
          }}
        />
        <Tab.Screen
          name="RoadmapTab"
          component={RoadmapStackNavigator}
          options={{
            tabBarLabel: 'Rutas',
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="map-outline" color={color} size={26} />
            ),
          }}
        />
        <Tab.Screen
          name="Notebook"
          component={NotebookScreen}
          options={{
            tabBarLabel: 'Notebook',
            headerShown: true,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '800', color: colors.text },
            headerRight: () => <ThemeToggleButton />,
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="notebook-outline" color={color} size={26} />
            ),
          }}
        />
      </Tab.Navigator>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}
