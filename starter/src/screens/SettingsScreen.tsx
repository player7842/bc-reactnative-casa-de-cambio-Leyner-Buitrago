import React, { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PIN_LENGTH, useLocalPin } from '../hooks/useLocalPin';
import { usePreferences } from '../hooks/usePreferences';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

interface PreferenceChoiceProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

function PreferenceChoice({ label, selected, onPress }: PreferenceChoiceProps): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.choice, selected && styles.choiceSelected]}
    >
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function LocalPinSettings(): React.JSX.Element {
  const { hasPin, isBusy, hasError, checkPin, savePin, deletePin } = useLocalPin();
  const [pin, setPin] = useState('');
  const canSave = pin.length === PIN_LENGTH && !isBusy;

  let status = hasPin ? 'PIN guardado' : 'Sin PIN guardado';
  if (hasPin === null) status = isBusy ? 'Comprobando PIN…' : 'Estado del PIN no disponible';

  async function handleSave(): Promise<void> {
    if (await savePin(pin)) {
      setPin('');
      Keyboard.dismiss();
    }
  }

  function submitPin(): void {
    if (canSave) void handleSave();
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>Seguridad local</Text>
      <Text style={styles.description}>PIN de caja de demostración, guardado en este dispositivo.</Text>
      <Text accessibilityLiveRegion="polite" style={styles.label}>{status}</Text>

      {hasError && (
        <Text accessibilityLiveRegion="polite" style={styles.pinError}>
          No se pudo completar la operación con el PIN.
        </Text>
      )}
      {hasPin === null && hasError && (
        <Pressable accessibilityRole="button" onPress={() => { void checkPin(); }}>
          <Text style={styles.pinAction}>Reintentar comprobación</Text>
        </Pressable>
      )}
      {hasPin === false && (
        <>
          <TextInput
            accessibilityLabel="PIN de caja"
            style={styles.pinInput}
            placeholder={`PIN de ${PIN_LENGTH} dígitos`}
            placeholderTextColor={COLORS.textSecondary}
            value={pin}
            onChangeText={(value) => setPin(value.replace(/\D/g, ''))}
            maxLength={PIN_LENGTH}
            keyboardType="number-pad"
            returnKeyType="done"
            onSubmitEditing={submitPin}
            secureTextEntry
            autoComplete="off"
            editable={!isBusy}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!canSave}
            onPress={submitPin}
            style={[styles.savePinButton, !canSave && styles.actionDisabled]}
          >
            <Text style={styles.savePinText}>Guardar PIN</Text>
          </Pressable>
        </>
      )}
      {hasPin === true && (
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={() => { void deletePin(); }}
          style={[styles.deletePinButton, isBusy && styles.actionDisabled]}
        >
          <Text style={styles.pinError}>Borrar PIN</Text>
        </Pressable>
      )}
    </View>
  );
}

export function SettingsScreen(): React.JSX.Element {
  const { sortBy, setSortBy, sortOrder, setSortOrder, compactMode, setCompactMode } =
    usePreferences();

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>Lista de divisas</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Ordenar por</Text>
            <View style={styles.choices}>
              <PreferenceChoice
                label="Nombre"
                selected={sortBy === 'name'}
                onPress={() => setSortBy('name')}
              />
              <PreferenceChoice
                label="Precio de venta"
                selected={sortBy === 'sellRate'}
                onPress={() => setSortBy('sellRate')}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Dirección</Text>
            <View style={styles.choices}>
              <PreferenceChoice
                label="Ascendente"
                selected={sortOrder === 'asc'}
                onPress={() => setSortOrder('asc')}
              />
              <PreferenceChoice
                label="Descendente"
                selected={sortOrder === 'desc'}
                onPress={() => setSortOrder('desc')}
              />
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.label}>Modo compacto</Text>
            <Switch
              accessibilityLabel="Modo compacto"
              value={compactMode}
              onValueChange={setCompactMode}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.textPrimary}
            />
          </View>
        </View>
        <LocalPinSettings />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.base, gap: SPACING.base },
  section: {
    gap: SPACING.base,
    padding: SPACING.base,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  field: { gap: SPACING.sm },
  label: { color: COLORS.textPrimary, fontSize: TYPOGRAPHY.size.base },
  choices: { flexDirection: 'row', gap: SPACING.sm },
  choice: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    padding: SPACING.sm,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    backgroundColor: COLORS.background,
  },
  choiceSelected: { borderColor: COLORS.primary },
  choiceText: { color: COLORS.textSecondary, textAlign: 'center' },
  choiceTextSelected: { color: COLORS.primary, fontWeight: TYPOGRAPHY.weight.semibold },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  description: { color: COLORS.textSecondary, fontSize: TYPOGRAPHY.size.sm },
  pinInput: {
    color: COLORS.textPrimary,
    fontSize: TYPOGRAPHY.size.base,
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
  savePinButton: {
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
  },
  savePinText: { color: COLORS.background, fontWeight: TYPOGRAPHY.weight.bold },
  deletePinButton: { alignSelf: 'flex-start', paddingVertical: SPACING.sm },
  actionDisabled: { opacity: 0.5 },
  pinAction: { color: COLORS.primary, fontWeight: TYPOGRAPHY.weight.semibold },
  pinError: { color: COLORS.error },
});
