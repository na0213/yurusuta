import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { CategoryIcon } from '@/components/mandala/MandalaGrid';
import { Colors } from '@/constants/colors';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { Fonts } from '@/constants/fonts';
import { useMandalaStore } from '@/store/useMandalaStore';
import type { CategoryPreset, MandalaCategory } from '@/types';

function getInputValue(category: MandalaCategory, preset: CategoryPreset): string {
  return category.custom_name ?? preset.name;
}

function normalizeCategoryName(value: string, presetName: string): string | null {
  const trimmed = value.trim();

  if (!trimmed || trimmed === presetName) {
    return null;
  }

  return trimmed;
}

export default function MandalaEditScreen() {
  const insets = useSafeAreaInsets();
  const categories = useMandalaStore((s) => s.categories);
  const setCategoryCustomName = useMandalaStore((s) => s.setCategoryCustomName);
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const nextDrafts = categories.reduce<Record<string, string>>((acc, category) => {
      const preset = CATEGORY_PRESETS.find((item) => item.id === category.preset_id);
      if (!preset) {
        return acc;
      }

      acc[category.id] = getInputValue(category, preset);
      return acc;
    }, {});

    setDraftNames(nextDrafts);
  }, [categories]);

  const handleChangeText = (categoryId: string, value: string) => {
    setDraftNames((current) => ({
      ...current,
      [categoryId]: value,
    }));
  };

  const handleSave = (categoryId: string, presetName: string) => {
    const currentValue = draftNames[categoryId] ?? presetName;
    const normalized = normalizeCategoryName(currentValue, presetName);

    setCategoryCustomName(categoryId, normalized);
    setDraftNames((current) => ({
      ...current,
      [categoryId]: normalized ?? presetName,
    }));
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader title="マンダラを編集" showBack onBack={() => router.back()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.introCard}>
            <Text style={styles.introTitle}>カテゴリ名を見直す</Text>
            <Text style={styles.introText}>
              8つすべてのカテゴリ名を、今の気分に合わせて調整できます。
            </Text>
            <Text style={styles.introSubtext}>
              元の名前に戻したいときは、欄を空にするか初期名に戻してみてください。
            </Text>
          </View>

          <View style={styles.list}>
            {categories.map((category, index) => {
              const preset = CATEGORY_PRESETS.find((item) => item.id === category.preset_id);
              if (!preset) {
                return null;
              }

              return (
                <View key={category.id} style={styles.row}>
                  <View style={styles.rowHeader}>
                    <View style={styles.labelWrap}>
                      <CategoryIcon iconName={preset.iconName} color={preset.color} size={18} />
                      <View style={styles.labelTextWrap}>
                        <Text style={styles.label}>{`カテゴリ ${index + 1}`}</Text>
                        <Text style={styles.defaultName}>{`初期名: ${preset.name}`}</Text>
                      </View>
                    </View>
                    <Text style={[styles.status, category.is_active === 1 ? styles.statusActive : styles.statusInactive]}>
                      {category.is_active === 1 ? '使用中' : '未使用'}
                    </Text>
                  </View>

                  <TextInput
                    style={[styles.input, { borderColor: preset.color }]}
                    value={draftNames[category.id] ?? getInputValue(category, preset)}
                    onChangeText={(value) => handleChangeText(category.id, value)}
                    onBlur={() => handleSave(category.id, preset.name)}
                    onSubmitEditing={() => handleSave(category.id, preset.name)}
                    placeholder={preset.name}
                    placeholderTextColor={Colors.textLight}
                    returnKeyType="done"
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  introCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  introTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 16,
    color: Colors.text,
  },
  introText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    lineHeight: 20,
  },
  introSubtext: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.textLight,
    lineHeight: 16,
  },
  list: {
    gap: 12,
  },
  row: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  labelWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  labelTextWrap: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
  },
  defaultName: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.textLight,
  },
  status: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  statusActive: {
    color: Colors.green,
    backgroundColor: Colors.greenLight,
  },
  statusInactive: {
    color: Colors.textLight,
    backgroundColor: Colors.border,
  },
  input: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.text,
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
