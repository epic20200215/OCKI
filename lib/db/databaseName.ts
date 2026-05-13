import { Platform } from 'react-native';

const NATIVE_DB_NAME = 'ocki.db';
const WEB_DB_NAME = 'ocki-web.db';
const WEB_PREVIEW_DB_NAME = ':memory:';

const OCKI_DATABASE_NAME =
  Platform.OS === 'web'
    ? __DEV__ || process.env.EXPO_PUBLIC_UI_EDITOR === '1'
      ? WEB_PREVIEW_DB_NAME
      : WEB_DB_NAME
    : NATIVE_DB_NAME;

export function getOckiDatabaseName() {
  return OCKI_DATABASE_NAME;
}
