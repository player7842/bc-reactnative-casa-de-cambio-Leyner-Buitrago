import React from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormField } from '../components/FormField';
import { loginSchema } from '../schemas/authSchema';
import type { LoginFields } from '../schemas/authSchema';
import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

export function LoginScreen(): React.JSX.Element {
  const login = useAuthStore((state) => state.login);
  const error = useAuthStore((state) => state.error);
  const isBusy = useAuthStore((state) => state.isBusy);
  const { control, handleSubmit, formState: { errors } } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = handleSubmit(async ({ username, password }) => {
    Keyboard.dismiss();
    await login(username, password);
  });

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Ionicons name="swap-horizontal" size={36} color={COLORS.primary} />
          <Text accessibilityRole="header" style={styles.title}>Casa de Cambio</Text>
          <Text style={styles.subtitle}>Inicia sesión para consultar las divisas.</Text>
          <FormField
            control={control}
            name="username"
            label="Usuario"
            accessibilityLabel="Usuario"
            autoCapitalize="none"
            autoComplete="username"
            editable={!isBusy}
            errorMessage={errors.username?.message}
          />
          <FormField
            control={control}
            name="password"
            label="Contraseña"
            accessibilityLabel="Contraseña"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            editable={!isBusy}
            returnKeyType="go"
            onSubmitEditing={() => { void submit(); }}
            errorMessage={errors.password?.message}
          />
          {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Iniciar sesión"
            disabled={isBusy}
            onPress={() => { void submit(); }}
            style={[styles.button, isBusy && styles.disabled]}
          >
            {isBusy ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.buttonText}>Iniciar sesión</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  body: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: SPACING.xl, gap: SPACING.md },
  title: { color: COLORS.textPrimary, fontSize: TYPOGRAPHY.size.xxl, fontWeight: TYPOGRAPHY.weight.bold },
  subtitle: { color: COLORS.textSecondary, marginBottom: SPACING.md },
  error: { color: COLORS.error },
  button: { alignItems: 'center', padding: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, minHeight: 48 },
  buttonText: { color: COLORS.background, fontWeight: TYPOGRAPHY.weight.bold, fontSize: TYPOGRAPHY.size.base },
  disabled: { opacity: 0.65 },
});
