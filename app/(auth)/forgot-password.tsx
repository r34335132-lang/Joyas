import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { BrandMark, Card, Field, GoldButton, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/lib/errors';
import { requireSupabase, supabase } from '@/src/lib/supabase';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    try {
      setLoading(true);
      requireSupabase();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: 'joyeria://reset-password' });
      if (error) throw error;
      Alert.alert('Correo enviado', 'Revisa tu bandeja para continuar con la recuperación.', [
        { text: 'Entendido', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('No pudimos enviar el correo', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen style={styles.screen}>
      <BrandMark />
      <Text style={styles.title}>Recupera tu acceso</Text>
      <Text style={styles.copy}>Te enviaremos un enlace seguro al correo asociado con tu cuenta.</Text>
      <Card style={{ gap: 16 }}>
        <Field label="Correo electrónico" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <GoldButton title="Enviar enlace" icon="paper-plane-outline" loading={loading} onPress={send} />
        <GoldButton title="Volver al login" variant="outline" onPress={() => router.back()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { justifyContent: 'center', flexGrow: 1 },
  title: { color: colors.ink, fontSize: 34, fontWeight: '900', marginTop: 30 },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 21, marginBottom: 15 },
});
