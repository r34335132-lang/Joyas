import { Link } from 'expo-router';
import { ScrollView, Text } from 'react-native';

import { Card, IconButton } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';

export default function PagoPendiente() {
  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', flexGrow: 1, justifyContent: 'center', padding: 22 }}>
      <Card style={{ gap: 14, maxWidth: 460 }}>
        <Text selectable style={{ color: colors.warning, fontSize: 28, fontWeight: '900' }}>Pago pendiente</Text>
        <Text selectable style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>El pago quedo pendiente. Vuelve a la app y usa Actualizar estado para consultar la confirmacion.</Text>
        <Link href="/" asChild>
          <IconButton icon="home-outline" label="Volver" onPress={() => {}} tone="dark" />
        </Link>
      </Card>
    </ScrollView>
  );
}
