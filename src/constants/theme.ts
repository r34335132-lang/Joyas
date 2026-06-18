export const colors = {
  gold: '#D4AF37',
  goldBright: '#F4C542',
  goldDark: '#9D7C19',
  cream: '#FAF8F3',
  white: '#FFFFFF',
  ink: '#1F1F1F',
  muted: '#6B6B6B',
  line: '#EAE5D8',
  soft: '#EFEFEF',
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
    shadowColor: '#7B6321',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 4,
  },
  floating: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
};

export const radii = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 };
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
