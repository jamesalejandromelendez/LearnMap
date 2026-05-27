import React from 'react';
import { TouchableOpacity } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import RoadmapScreen from '../screens/RoadmapScreen';
import RoadmapDetailScreen from '../screens/RoadmapDetailScreen';
import EvaluationScreen from '../screens/EvaluationScreen';

const Stack = createNativeStackNavigator();

function ThemeToggleButton() {
  const { theme, toggleTheme, colors } = useAppContext();

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      style={{ marginRight: 8, padding: 4 }}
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

function StackNavigator() {
  const { colors } = useAppContext();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: '700', color: colors.text, fontSize: 17 },
        headerBackTitle: 'Atrás',
      }}
    >
      <Stack.Screen
        name="RoadmapList"
        component={RoadmapScreen}
        options={{
          title: 'Rutas',
          headerRight: () => <ThemeToggleButton />,
        }}
      />
      <Stack.Screen
        name="RoadmapDetail"
        component={RoadmapDetailScreen}
        options={({ route }) => ({
          title: route.params?.roadmap?.title ?? 'Detalle',
          headerRight: () => <ThemeToggleButton />,
        })}
      />
      <Stack.Screen
        name="Evaluation"
        component={EvaluationScreen}
        options={{
          title: 'Evaluación',
          headerRight: () => <ThemeToggleButton />,
        }}
      />
    </Stack.Navigator>
  );
}

export default function RoadmapStackNavigator() {
  return <StackNavigator />;
}
