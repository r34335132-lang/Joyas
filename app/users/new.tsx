import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { Field, FilterChip, GoldButton, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/lib/errors';
import { createStaffUser } from '@/src/services/users';

const schema = z.object({
  fullName: z.string().min(3, 'Escribe el nombre completo.'),
  email: z.string().email('Correo inválido.'),
  phone: z.string(),
  password: z.string().min(8, 'Usa al menos 8 caracteres.'),
  role: z.enum(['admin', 'seller']),
});

export default function NewUserScreen() {
  const { control, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', phone: '', password: '', role: 'seller' as const },
  });
  const role = useWatch({ control, name: 'role' });

  const submit = handleSubmit(async (values) => {
    try {
      await createStaffUser(values);
      Alert.alert('Usuario creado', 'El nuevo integrante ya puede iniciar sesión.');
      router.back();
    } catch (error) {
      Alert.alert('No pudimos crear el usuario', getErrorMessage(error));
    }
  });

  const field = (name: 'fullName' | 'email' | 'phone' | 'password', label: string, secure = false) => (
    <Controller control={control} name={name} render={({ field: { value, onChange } }) => (
      <Field label={label} value={value} onChangeText={onChange} secureTextEntry={secure} autoCapitalize={name === 'email' ? 'none' : undefined} keyboardType={name === 'email' ? 'email-address' : name === 'phone' ? 'phone-pad' : 'default'} error={errors[name]?.message} />
    )} />
  );

  return (
    <Screen>
      <Text style={styles.title}>Nuevo integrante</Text>
      <Text style={styles.copy}>Crea la cuenta sin cerrar tu sesión de administrador.</Text>
      {field('fullName', 'Nombre completo')}
      {field('email', 'Correo electrónico')}
      {field('phone', 'Teléfono')}
      {field('password', 'Contraseña temporal', true)}
      <Text style={styles.label}>Rol</Text>
      <View style={styles.roles}>
        <FilterChip label="Vendedor" selected={role === 'seller'} onPress={() => setValue('role', 'seller')} />
        <FilterChip label="Administrador" selected={role === 'admin'} onPress={() => setValue('role', 'admin')} />
      </View>
      <GoldButton title="Crear usuario" icon="person-add-outline" loading={isSubmitting} onPress={submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.ink, fontSize: 28, fontWeight: '900' },
  copy: { color: colors.muted, fontSize: 13, marginTop: -10 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  roles: { flexDirection: 'row', gap: 9 },
});
