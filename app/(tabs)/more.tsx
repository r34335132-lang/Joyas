import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';

import { Card, IconButton, ScreenHeader, SectionTitle } from '@/src/components/ui';
import { colors, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';
import { useJewelryStore } from '@/src/store/jewelry-store';

export default function MoreScreen() {
  const branches = useJewelryStore((state) => state.branches);
  const selectedBranchId = useJewelryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useJewelryStore((state) => state.setSelectedBranchId);
  const addBranch = useJewelryStore((state) => state.addBranch);
  const createStaffUser = useJewelryStore((state) => state.createStaffUser);
  const loadBranches = useJewelryStore((state) => state.loadBranches);
  const { profile, branch, isAdmin, signOut } = useAuth();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<'admin' | 'seller'>('seller');
  const [staffBranchId, setStaffBranchId] = useState<string | null>(selectedBranchId);

  const createBranch = async () => {
    if (!name.trim()) {
      Alert.alert('Falta nombre', 'Agrega el nombre de la sucursal.');
      return;
    }
    try {
      await addBranch(name, address, phone);
      await loadBranches(isAdmin, profile?.branch_id ?? null);
      setName('');
      setAddress('');
      setPhone('');
    } catch (error) {
      Alert.alert('No se pudo crear', error instanceof Error ? error.message : 'Revisa permisos de Supabase.');
    }
  };

  const createUser = async () => {
    if (!staffName.trim() || !staffEmail.trim() || !staffPassword) {
      Alert.alert('Faltan datos', 'Nombre, correo y contrasena son obligatorios.');
      return;
    }
    if (staffRole === 'seller' && !staffBranchId) {
      Alert.alert('Falta sucursal', 'Asigna una sucursal al vendedor.');
      return;
    }
    try {
      await createStaffUser({
        fullName: staffName,
        email: staffEmail,
        password: staffPassword,
        role: staffRole,
        phone: staffPhone,
        branchId: staffRole === 'admin' ? null : staffBranchId,
      });
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
      setStaffPhone('');
      Alert.alert('Perfil creado', 'El usuario ya puede iniciar sesion.');
    } catch (error) {
      Alert.alert('No se pudo crear', error instanceof Error ? error.message : 'Revisa la Edge Function.');
    }
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
      <ScreenHeader title="Operacion" subtitle={`${profile?.full_name ?? 'Usuario'} - ${isAdmin ? 'Admin' : 'Vendedor'} - ${branch?.name ?? 'Sin sucursal'}`} />
      {isAdmin ? (
        <Card style={{ gap: 12 }}>
          <SectionTitle title="Sucursales" />
          {branches.map((item) => (
            <IconButton key={item.id} icon="business-outline" label={item.name} onPress={() => setSelectedBranchId(item.id)} tone={item.id === selectedBranchId ? 'gold' : 'light'} />
          ))}
          <TextInput placeholder="Nueva sucursal" value={name} onChangeText={setName} placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <TextInput placeholder="Direccion" value={address} onChangeText={setAddress} placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <TextInput placeholder="Telefono" value={phone} onChangeText={setPhone} placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <IconButton icon="add-circle-outline" label="Crear sucursal" onPress={createBranch} tone="dark" />
        </Card>
      ) : null}
      {isAdmin ? (
        <Card style={{ gap: 12 }}>
          <SectionTitle title="Crear perfil" />
          <TextInput placeholder="Nombre completo" value={staffName} onChangeText={setStaffName} placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Correo" value={staffEmail} onChangeText={setStaffEmail} placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <TextInput placeholder="Contrasena temporal" value={staffPassword} onChangeText={setStaffPassword} secureTextEntry placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <TextInput placeholder="Telefono" value={staffPhone} onChangeText={setStaffPhone} placeholderTextColor="#A59B8A" style={{ backgroundColor: colors.soft, borderColor: colors.line, borderRadius: radii.md, borderWidth: 1, color: colors.ink, minHeight: 48, paddingHorizontal: 14 }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <IconButton icon="shield-checkmark-outline" label="Admin" onPress={() => setStaffRole('admin')} tone={staffRole === 'admin' ? 'gold' : 'light'} />
            <IconButton icon="person-outline" label="Vendedor" onPress={() => setStaffRole('seller')} tone={staffRole === 'seller' ? 'gold' : 'light'} />
          </View>
          {staffRole === 'seller' ? (
            <View style={{ gap: 8 }}>
              <Text selectable style={{ color: colors.muted, fontSize: 12, fontWeight: '800' }}>Sucursal del vendedor</Text>
              {branches.map((item) => (
                <IconButton key={item.id} icon="business-outline" label={item.name} onPress={() => setStaffBranchId(item.id)} tone={item.id === staffBranchId ? 'gold' : 'light'} />
              ))}
            </View>
          ) : null}
          <IconButton icon="person-add-outline" label="Crear perfil" onPress={createUser} tone="dark" />
        </Card>
      ) : null}
      <Card style={{ gap: 12 }}>
        <SectionTitle title="Preparado para Supabase" />
        <Text selectable style={{ color: colors.muted, fontSize: 14, lineHeight: 21 }}>
          La app ya usa Supabase para login, roles, sucursales, productos, ventas y movimientos.
        </Text>
      </Card>
      <IconButton icon="log-out-outline" label="Cerrar sesion" onPress={signOut} tone="danger" />
      <View style={{ backgroundColor: colors.ink, borderRadius: 22, gap: 8, padding: 18 }}>
        <Text selectable style={{ color: colors.goldBright, fontSize: 18, fontWeight: '900' }}>BD Buenísimo Joyería & Accesorios</Text>
        <Text selectable style={{ color: colors.beige, fontSize: 13, lineHeight: 20 }}>
          Control movil de stock, movimientos y ventas para una joyeria premium.
        </Text>
      </View>
    </ScrollView>
  );
}
