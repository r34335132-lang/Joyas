export const colors = {
  gold: '#C8A34A',
  goldBright: '#F7D77A',
  goldDark: '#8A6822',
  cream: '#F6F0E5',
  beige: '#E8D9C3',
  white: '#FFFFFF',
  ink: '#181512',
  muted: '#756E63',
  line: '#E4D8C6',
  soft: '#FBF7EF',
  success: '#2E7D5B',
  successSoft: '#E8F4EE',
  warning: '#B7791F',
  warningSoft: '#FFF5D6',
  danger: '#B34040',
  dangerSoft: '#FCEAEA',
  info: '#3D6B8C',
  black: '#111111',
};

export const shadows = {
  card: {
    boxShadow: '0 10px 24px rgba(58, 45, 21, 0.10)',
  },
  floating: {
    boxShadow: '0 14px 30px rgba(0, 0, 0, 0.18)',
  },
};

export const radii = { sm: 8, md: 12, lg: 18, xl: 24, pill: 999 };
export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };

export const formatMoney = (value: number | string | null | undefined) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
