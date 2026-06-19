export function getPublicAppUrl() {
  const url = process.env.EXPO_PUBLIC_APP_URL;
  if (!url) {
    throw new Error('Falta EXPO_PUBLIC_APP_URL con el dominio publicado de la app.');
  }
  return url.replace(/\/$/, '');
}
