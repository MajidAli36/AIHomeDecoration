import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import type { RenovationEstimate } from '@/types/estimate';
import { migrateEstimate } from '@/utils/migrateEstimate';

export const CURRENT_STORAGE_VERSION = 2;
export { migrateEstimate };

export async function runStorageMigrations(): Promise<void> {
  try {
    const version =
      (await asyncStorage.getItem<number>(STORAGE_KEYS.STORAGE_VERSION)) ?? 1;

    if (version < 2) {
      const raw =
        (await asyncStorage.getItem<Parameters<typeof migrateEstimate>[0][]>(
          STORAGE_KEYS.ESTIMATES,
        )) ?? [];
      const migrated: RenovationEstimate[] = raw.map(migrateEstimate);
      await asyncStorage.setItem(STORAGE_KEYS.ESTIMATES, migrated);
      await asyncStorage.setItem(STORAGE_KEYS.STORAGE_VERSION, CURRENT_STORAGE_VERSION);
    }
  } catch {
    // Never crash boot on migration — keep previous data.
  }
}
