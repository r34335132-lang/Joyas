import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing } from '@/src/constants/theme';

export function Screen({
  children,
  scroll = true,
  style,
}: PropsWithChildren<{ scroll?: boolean; style?: StyleProp<ViewStyle> }>) {
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.screenContent, style]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenContent, { flex: 1 }, style]}>{children}</View>
  );
  return <SafeAreaView style={styles.safe}>{body}</SafeAreaView>;
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.brandRow}>
      <LinearGradient colors={[colors.goldBright, colors.goldDark]} style={styles.brandGem}>
        <Ionicons name="diamond-outline" size={compact ? 20 : 30} color={colors.white} />
      </LinearGradient>
      <View>
        <Text style={[styles.brandTitle, compact && { fontSize: 17 }]}>BD BUENÍSIMO</Text>
        <Text style={styles.brandSubtitle}>JOYERÍA & ACCESORIOS</Text>
      </View>
    </View>
  );
}

export function Header({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.eyebrow}>BD BUENÍSIMO</Text>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function GoldButton({
  title,
  onPress,
  icon,
  loading,
  disabled,
  variant = 'gold',
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'gold' | 'dark' | 'outline' | 'danger';
  style?: StyleProp<ViewStyle>;
}) {
  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.goldDark : colors.white} />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={19}
              color={variant === 'outline' ? colors.goldDark : colors.white}
            />
          ) : null}
          <Text style={[styles.buttonText, variant === 'outline' && { color: colors.goldDark }]}>
            {title}
          </Text>
        </>
      )}
    </>
  );

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'dark' && { backgroundColor: colors.ink },
        variant === 'outline' && styles.buttonOutline,
        variant === 'danger' && { backgroundColor: colors.danger },
        (pressed || disabled) && { opacity: 0.65 },
        style,
      ]}>
      {variant === 'gold' ? (
        <LinearGradient
          colors={[colors.goldBright, colors.gold, colors.goldDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.buttonGradient}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

export function Field({
  label,
  error,
  icon,
  ...props
}: TextInputProps & {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.fieldWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <View style={[styles.inputWrap, error && { borderColor: colors.danger }]}>
        {icon ? <Ionicons name={icon} size={19} color={colors.goldDark} /> : null}
        <TextInput
          placeholderTextColor="#9B988F"
          {...props}
          style={[styles.input, props.multiline && { minHeight: 92, textAlignVertical: 'top' }, props.style]}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function SearchBar(props: TextInputProps) {
  return (
    <View style={styles.search}>
      <Ionicons name="search-outline" size={21} color={colors.goldDark} />
      <TextInput
        placeholder="Buscar producto, SKU, material..."
        placeholderTextColor="#9B988F"
        {...props}
        style={[styles.searchInput, props.style]}
      />
      {props.value ? (
        <Pressable onPress={() => props.onChangeText?.('')}>
          <Ionicons name="close-circle" size={20} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({
  icon = 'diamond-outline',
  title,
  message,
  action,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.goldDark} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{message}</Text>
      {action}
    </View>
  );
}

export function LoadingState({ label = 'Preparando tu experiencia...' }: { label?: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={colors.gold} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  screenContent: { padding: spacing.md, paddingBottom: 120, gap: spacing.md },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandGem: {
    width: 54,
    height: 54,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '6deg' }],
  },
  brandTitle: { color: colors.ink, fontSize: 23, fontWeight: '900', letterSpacing: 0.8 },
  brandSubtitle: { color: colors.goldDark, fontSize: 9, fontWeight: '800', letterSpacing: 2.1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 6, marginBottom: 2 },
  eyebrow: { fontSize: 10, color: colors.goldDark, fontWeight: '900', letterSpacing: 2 },
  headerTitle: { fontSize: 30, lineHeight: 36, color: colors.ink, fontWeight: '900', marginTop: 3 },
  headerSubtitle: { fontSize: 14, color: colors.muted, marginTop: 3 },
  button: {
    minHeight: 54,
    borderRadius: radii.md,
    backgroundColor: colors.gold,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
  },
  buttonGradient: {
    minHeight: 54,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 20,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.gold,
    paddingHorizontal: 18,
  },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  fieldWrap: { gap: 7 },
  fieldLabel: { color: colors.ink, fontSize: 13, fontWeight: '800', marginLeft: 2 },
  inputWrap: {
    minHeight: 54,
    borderRadius: radii.md,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  input: { color: colors.ink, fontSize: 15, flex: 1, paddingVertical: 14 },
  error: { fontSize: 12, color: colors.danger, marginLeft: 2 },
  search: {
    minHeight: 54,
    borderRadius: radii.lg,
    paddingHorizontal: 16,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  searchInput: { flex: 1, color: colors.ink, fontSize: 14 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  sectionTitle: { color: colors.ink, fontSize: 19, fontWeight: '900' },
  sectionAction: { color: colors.goldDark, fontSize: 13, fontWeight: '800' },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  chipSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.muted, fontWeight: '700', fontSize: 12 },
  empty: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 25,
    backgroundColor: colors.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontWeight: '900', color: colors.ink },
  emptyText: { fontSize: 13, lineHeight: 19, color: colors.muted, textAlign: 'center', marginBottom: 10 },
  loading: { flex: 1, minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: 14 },
  loadingText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    ...shadows.card,
  },
});

export const uiStyles = styles;
