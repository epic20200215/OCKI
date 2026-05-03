import { Platform } from 'react-native';

const NATIVE_DB_NAME = 'ocki.db';
const WEB_DB_NAME = 'ocki-web.db';

function createWebPreviewDatabaseName() {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `ocki-web-preview-${suffix}.db`;
}

const OCKI_DATABASE_NAME =
  Platform.OS === 'web'
    ? __DEV__ || process.env.EXPO_PUBLIC_UI_EDITOR === '1'
      ? createWebPreviewDatabaseName()
      : WEB_DB_NAME
    : NATIVE_DB_NAME;

export function getOckiDatabaseName() {
  return OCKI_DATABASE_NAME;
}
