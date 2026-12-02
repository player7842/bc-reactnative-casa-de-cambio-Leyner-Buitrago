import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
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

export function SettingsScreen(): React.JSX.Element {
  const { sortBy, setSortBy, sortOrder, setSortOrder, compactMode, setCompactMode } =
    usePreferences();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>Lista de divisas</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Ordenar por</Text>
          <View style={styles.choices}>
            <PreferenceChoice label="Nombre" selected={sortBy === 'name'} onPress={() => setSortBy('name')} />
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
});
