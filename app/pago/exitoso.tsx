import { Link } from 'expo-router';
import { ScrollView, Text } from 'react-native';

import { Card, IconButton } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';

export default function PagoExitoso() {
  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', flexGrow: 1, justifyContent: 'center', padding: 22 }}>
      <Card style={{ gap: 14, maxWidth: 460 }}>
        <Text selectable style={{ color: colors.success, fontSize: 28, fontWeight: '900' }}>Pago exitoso</Text>
        <Text selectable style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>Estamos confirmando tu pago con Mercado Pago. Puedes volver a la app y actualizar el estado de la venta.</Text>
        <Link href="/" asChild>
          <IconButton icon="home-outline" label="Volver" onPress={() => {}} tone="dark" />
        </Link>
      </Card>
    </ScrollView>
  );
}
