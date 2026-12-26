import * as SecureStore from 'expo-secure-store';

const INSTALLATION_KEY = 'blendah.installationId';

let pendingInstallationId: Promise<string> | null = null;

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
    /[xy]/g,
    (character) => {
      const random = Math.floor(Math.random() * 16);

      const value =
        character === 'x' ? random : (random & 0x3) | 0x8;

      return value.toString(16);
    }
  );
}

async function loadOrCreateInstallationId(): Promise<string> {
  const existingId = await SecureStore.getItemAsync(
    INSTALLATION_KEY
  );

  if (existingId) {
    return existingId;
  }

  const installationId = generateUUID();

  await SecureStore.setItemAsync(
    INSTALLATION_KEY,
    installationId
  );

  return installationId;
}

export function getInstallationId(): Promise<string> {
  if (!pendingInstallationId) {
    pendingInstallationId = loadOrCreateInstallationId()
      .catch((error) => {
        pendingInstallationId = null;
        throw error;
      });
  }

  return pendingInstallationId;
}