import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleProp,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { colors, radii, shadows } from '@/src/constants/theme';

type CardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, style }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.white,
          borderRadius: radii.lg,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: colors.line,
          padding: 16,
          ...shadows.card,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function ScreenHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text selectable style={{ color: colors.goldDark, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' }}>
        BD Buenísimo Joyería & Accesorios
      </Text>
      <Text selectable style={{ color: colors.ink, fontSize: 34, fontWeight: '900', lineHeight: 38 }}>
        {title}
      </Text>
      <Text selectable style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}>
        {subtitle}
      </Text>
    </View>
  );
}

export function SectionTitle({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text selectable style={{ color: colors.ink, fontSize: 19, fontWeight: '900' }}>
        {title}
      </Text>
      {action ? (
        <Pressable onPress={onPress} style={{ padding: 4 }}>
          <Text style={{ color: colors.goldDark, fontSize: 13, fontWeight: '800' }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  tone = 'light',
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tone?: 'dark' | 'gold' | 'light' | 'danger';
}) {
  const background = tone === 'dark' ? colors.ink : tone === 'gold' ? colors.gold : tone === 'danger' ? colors.dangerSoft : colors.white;
  const color = tone === 'dark' ? colors.goldBright : tone === 'gold' ? colors.ink : tone === 'danger' ? colors.danger : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        alignItems: 'center',
        backgroundColor: background,
        borderColor: tone === 'light' ? colors.line : 'transparent',
        borderRadius: radii.md,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 8,
        justifyContent: 'center',
        minHeight: 46,
        paddingHorizontal: 14,
      }}>
      <Ionicons name={icon} color={color} size={18} />
      <Text style={{ color, fontSize: 14, fontWeight: '900' }}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Text selectable style={{ color: colors.muted, fontSize: 12, fontWeight: '800' }}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor="#A59B8A"
        {...props}
        style={[
          {
            backgroundColor: colors.soft,
            borderColor: colors.line,
            borderRadius: radii.md,
            borderWidth: 1,
            color: colors.ink,
            fontSize: 15,
            minHeight: 48,
            paddingHorizontal: 14,
          },
          props.style,
        ]}
      />
    </View>
  );
}

export function SegmentedChips<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={{
              backgroundColor: selected ? colors.ink : colors.white,
              borderColor: selected ? colors.ink : colors.line,
              borderRadius: radii.pill,
              borderWidth: 1,
              paddingHorizontal: 13,
              paddingVertical: 9,
            }}>
            <Text style={{ color: selected ? colors.goldBright : colors.ink, fontSize: 12, fontWeight: '900' }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProductPhoto({ uri, source }: { uri?: string; source?: ImageSourcePropType }) {
  return (
    <Image
      source={uri ? { uri } : source}
      style={{ backgroundColor: colors.line, borderRadius: radii.lg, height: 118, width: 118 }}
    />
  );
}
