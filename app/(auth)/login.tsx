import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ImageBackground, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';

import { colors, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';

const heroImage = {
  uri: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=1400&auto=format&fit=crop',
};

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Faltan datos', 'Ingresa correo y contrasena.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('No se pudo iniciar sesion', error instanceof Error ? error.message : 'Revisa tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={heroImage} resizeMode="cover" style={{ flex: 1 }}>
      <LinearGradient colors={['rgba(0,0,0,0.18)', 'rgba(18,14,9,0.72)', colors.ink]} style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end', padding: 22 }}>
          <View style={{ gap: 18 }}>
            <View style={{ gap: 8 }}>
              <Text selectable style={{ color: colors.goldBright, fontSize: 14, fontWeight: '900', textTransform: 'uppercase' }}>BD Buenísimo Joyería & Accesorios</Text>
              <Text selectable style={{ color: colors.white, fontSize: 42, fontWeight: '900', lineHeight: 46 }}>Inventario con brillo</Text>
              <Text selectable style={{ color: colors.beige, fontSize: 15, lineHeight: 22 }}>Controla sucursales, stock y ventas con una experiencia premium.</Text>
            </View>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: radii.xl, gap: 12, padding: 18 }}>
              <TextInput
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="Correo"
                placeholderTextColor="#A59B8A"
                value={email}
                onChangeText={setEmail}
                style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 50, paddingHorizontal: 14 }}
              />
              <TextInput
                placeholder="Contrasena"
                placeholderTextColor="#A59B8A"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 50, paddingHorizontal: 14 }}
              />
              <Pressable onPress={submit} disabled={loading} style={{ alignItems: 'center', backgroundColor: colors.ink, borderRadius: radii.md, minHeight: 50, justifyContent: 'center', opacity: loading ? 0.7 : 1 }}>
                <Text style={{ color: colors.goldBright, fontSize: 15, fontWeight: '900' }}>{loading ? 'Entrando...' : 'Entrar'}</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </ImageBackground>
  );
}
