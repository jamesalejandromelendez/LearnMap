import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MainTabNavigator from './src/navigation/MainTabNavigator';
import ProgressInsightsScreen from './src/screens/ProgressInsightsScreen';
import LoginScreen from './src/screens/LoginScreen';
import { AppProvider, useAppContext } from './src/context/AppContext';

const RootStack = createNativeStackNavigator();

function LoadingScreen() {
  const { colors } = useAppContext();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={{ color: colors.textSecondary, marginTop: 14, fontSize: 15, fontWeight: '500' }}>
        Cargando base de datos...
      </Text>
    </View>
  );
}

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

function RootNavigator() {
  const { isDbReady, isAuthenticated, colors } = useAppContext();

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {!isDbReady ? (
        <RootStack.Screen name="Loading" component={LoadingScreen} />
      ) : !isAuthenticated ? (
        <RootStack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <RootStack.Screen name="Main" component={MainTabNavigator} />
          <RootStack.Screen
            name="ProgressInsights"
            component={ProgressInsightsScreen}
            options={{
              headerShown: true,
              headerTitle: 'Progreso IA',
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '800', color: colors.text },
              headerRight: () => <ThemeToggleButton />,
            }}
          />
        </>
      )}
    </RootStack.Navigator>
  );
}

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AppProvider>
  );
}
