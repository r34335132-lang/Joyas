import { Link } from 'expo-router';
import { ScrollView, Text } from 'react-native';

import { Card, IconButton } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';

export default function PagoError() {
  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', flexGrow: 1, justifyContent: 'center', padding: 22 }}>
      <Card style={{ gap: 14, maxWidth: 460 }}>
        <Text selectable style={{ color: colors.danger, fontSize: 28, fontWeight: '900' }}>No se completo el pago</Text>
        <Text selectable style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>Mercado Pago no aprobo la operacion. La app actualizara el estado cuando reciba el webhook.</Text>
        <Link href="/" asChild>
          <IconButton icon="home-outline" label="Volver" onPress={() => {}} tone="dark" />
        </Link>
      </Card>
    </ScrollView>
  );
}
