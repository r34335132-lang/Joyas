import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { BrandMark, Card, Field, GoldButton, Screen } from '@/src/components/ui';
import { colors, radii, shadows } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { getErrorMessage } from '@/src/lib/errors';

const schema = z.object({
  email: z.string().email('Escribe un correo válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export default function LoginScreen() {
  const { signIn, configured } = useAuth();
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await signIn(values.email, values.password);
    } catch (error) {
      Alert.alert('No pudimos iniciar sesión', getErrorMessage(error));
    }
  });

  return (
    <Screen scroll={false} style={{ padding: 0 }}>
      <LinearGradient colors={['#FFFDF7', '#F8EDC8', colors.cream]} style={styles.background}>
        <View style={styles.orbOne} />
        <View style={styles.orbTwo} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.content}>
          <View style={styles.hero}>
            <BrandMark />
            <Text style={styles.headline}>Tu joyería,{'\n'}bajo control.</Text>
            <Text style={styles.copy}>Inventario, ventas y resultados en una experiencia hecha para brillar.</Text>
          </View>
          <Card style={styles.loginCard}>
            <Text style={styles.welcome}>Bienvenido</Text>
            <Text style={styles.loginCopy}>Ingresa a tu espacio de trabajo</Text>
            {!configured ? (
              <View style={styles.configAlert}>
                <Text style={styles.configText}>Falta configurar Supabase en el archivo .env.</Text>
              </View>
            ) : null}
            <Controller control={control} name="email" render={({ field: { onChange, value } }) => (
              <Field icon="mail-outline" placeholder="correo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" value={value} onChangeText={onChange} error={errors.email?.message} />
            )} />
            <Controller control={control} name="password" render={({ field: { onChange, value } }) => (
              <Field icon="lock-closed-outline" placeholder="Contraseña" secureTextEntry value={value} onChangeText={onChange} error={errors.password?.message} />
            )} />
            <Link href="/(auth)/forgot-password" style={styles.forgot}>¿Olvidaste tu contraseña?</Link>
            <GoldButton title="Entrar a BD Buenísimo" icon="arrow-forward" onPress={submit} loading={isSubmitting} />
          </Card>
        </KeyboardAvoidingView>
      </LinearGradient>
    </Screen>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, padding: 20, overflow: 'hidden' },
  content: { flex: 1, justifyContent: 'space-between', paddingTop: 50, paddingBottom: 20 },
  hero: { gap: 20, paddingHorizontal: 4 },
  headline: { color: colors.ink, fontSize: 43, lineHeight: 48, fontWeight: '900', letterSpacing: -1.5, marginTop: 10 },
  copy: { color: colors.muted, fontSize: 15, lineHeight: 22, maxWidth: 315 },
  loginCard: { padding: 22, gap: 14, borderRadius: radii.xl, ...shadows.floating },
  welcome: { color: colors.ink, fontSize: 24, fontWeight: '900' },
  loginCopy: { color: colors.muted, fontSize: 13, marginTop: -8, marginBottom: 3 },
  forgot: { color: colors.goldDark, textAlign: 'right', fontSize: 12, fontWeight: '800' },
  configAlert: { backgroundColor: colors.warningSoft, padding: 10, borderRadius: 10 },
  configText: { color: colors.warning, fontSize: 11, fontWeight: '700' },
  orbOne: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(212,175,55,0.11)', top: -100, right: -100 },
  orbTwo: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.65)', top: 260, left: -100 },
});
