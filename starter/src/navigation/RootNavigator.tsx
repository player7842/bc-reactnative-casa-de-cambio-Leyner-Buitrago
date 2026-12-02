import React, { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { HomeScreen } from '../screens/HomeScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { CreateScreen } from '../screens/CreateScreen';
import { EditScreen } from '../screens/EditScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useAuthStore } from '../stores/authStore';
import { useSavedStore } from '../stores/savedStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import type { HomeStackParamList, RootTabParamList, SessionStackParamList } from './types';

// ============================================
// STACK INTERNO — para la pestaña Home
// ============================================
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function HomeStackNavigator(): React.JSX.Element {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: { fontWeight: TYPOGRAPHY.weight.semibold },
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <HomeStack.Screen
        name="HomeList"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: 'Casa de Cambio',
          // Botón + para abrir el formulario de creación
          headerRight: () => (
            <Pressable
              onPress={() => navigation.navigate('CreateCurrency')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Agregar divisa"
            >
              <Ionicons name="add" size={28} color={COLORS.primary} />
            </Pressable>
          ),
        })}
      />
      <HomeStack.Screen
        name="HomeDetail"
        component={DetailScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
      <HomeStack.Screen
        name="CreateCurrency"
        component={CreateScreen}
        options={{ title: 'Nueva divisa', presentation: 'modal' }}
      />
      <HomeStack.Screen
        name="EditCurrency"
        component={EditScreen}
        options={{ title: 'Editar divisa', presentation: 'modal' }}
      />
    </HomeStack.Navigator>
  );
}

// ============================================
// TAB NAVIGATOR — raíz de la app
// ============================================
const Tab = createBottomTabNavigator<RootTabParamList>();

function AppNavigator(): React.JSX.Element {
  // Selector específico: solo se re-renderiza cuando cambia la CANTIDAD de guardadas
  const savedCount = useSavedStore((state) => state.savedIds.length);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Home: ['swap-horizontal', 'swap-horizontal-outline'],
            Saved: ['bookmark', 'bookmark-outline'],
            Settings: ['settings', 'settings-outline'],
            Profile: ['person-circle', 'person-circle-outline'],
          } as const;
          const [activeIcon, inactiveIcon] = icons[route.name];
          return <Ionicons name={focused ? activeIcon : inactiveIcon} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: { fontWeight: TYPOGRAPHY.weight.semibold },
        sceneStyle: { backgroundColor: COLORS.background },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{ tabBarLabel: 'Divisas', headerShown: false }}
      />
      <Tab.Screen
        name="Saved"
        component={SavedScreen}
        options={{
          tabBarLabel: 'Guardadas',
          title: 'Divisas guardadas',
          // Badge en tiempo real: undefined oculta el círculo cuando no hay guardadas
          tabBarBadge: savedCount > 0 ? savedCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.primary,
            color: COLORS.background,
          },
        }}
      />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ajustes' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}

const SessionStack = createNativeStackNavigator<SessionStackParamList>();

export function RootNavigator(): React.JSX.Element {
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  if (status === 'restoring' || status === 'restoreError') {
    return (
      <SafeAreaView style={styles.sessionStatus}>
        {status === 'restoring' ? (
          <>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.statusText}>Restaurando sesión…</Text>
          </>
        ) : (
          <>
            <Text accessibilityLiveRegion="polite" style={styles.statusText}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={() => { void restoreSession(); }} style={styles.retry}>
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          </>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SessionStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
      {status === 'signedIn' ? (
        <SessionStack.Screen name="App" component={AppNavigator} />
      ) : (
        <SessionStack.Screen name="Login" component={LoginScreen} />
      )}
    </SessionStack.Navigator>
  );
}

const styles = StyleSheet.create({
  sessionStatus: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.base,
    backgroundColor: COLORS.background,
  },
  statusText: { color: COLORS.textPrimary, textAlign: 'center', fontSize: TYPOGRAPHY.size.base },
  retry: { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md },
  retryText: { color: COLORS.background, fontWeight: TYPOGRAPHY.weight.bold },
});
