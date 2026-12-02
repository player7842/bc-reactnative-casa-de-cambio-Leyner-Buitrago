import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

export function ProfileScreen(): React.JSX.Element | null {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const error = useAuthStore((state) => state.error);
  const isBusy = useAuthStore((state) => state.isBusy);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  useFocusEffect(useCallback(() => {
    void restoreSession();
  }, [restoreSession]));

  if (!user) return null;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Ionicons name="person-circle-outline" size={44} color={COLORS.primary} />
        <Text accessibilityRole="header" style={styles.name}>{user.firstName} {user.lastName}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>
      {error && (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>
          <Pressable accessibilityRole="button" disabled={isBusy} onPress={() => { void restoreSession(); }} style={styles.button}>
            <Text style={styles.retryText}>Reintentar perfil</Text>
          </Pressable>
        </>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={isBusy}
        onPress={() => { void logout(); }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Cerrar sesión</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: SPACING.base, gap: SPACING.base },
  card: {
    backgroundColor: COLORS.surface,
    padding: SPACING.base,
    gap: SPACING.sm,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  name: { color: COLORS.textPrimary, fontWeight: TYPOGRAPHY.weight.bold, fontSize: TYPOGRAPHY.size.xl },
  email: { color: COLORS.textSecondary, fontSize: TYPOGRAPHY.size.base },
  error: { color: COLORS.error },
  button: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48, paddingHorizontal: SPACING.base, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md },
  buttonText: { color: COLORS.error, fontWeight: TYPOGRAPHY.weight.semibold },
  retryText: { color: COLORS.primary, fontWeight: TYPOGRAPHY.weight.semibold },
});
