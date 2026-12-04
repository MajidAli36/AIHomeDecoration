import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

import { createAppError } from '@/utils/errors';

/**
 * Share / export helpers for design images.
 * Downloads land in the app cache directory (not a device gallery album).
 */
export const shareService = {
  async shareRemoteImage(uri: string, title: string): Promise<void> {
    if (await Sharing.isAvailableAsync()) {
      const local = await cacheRemoteImage(uri);
      await Sharing.shareAsync(local, {
        dialogTitle: title,
        mimeType: 'image/jpeg',
      });
      return;
    }

    await Share.share({
      message: `${title}\n${uri}`,
      url: Platform.OS === 'ios' ? uri : undefined,
      title,
    });
  },

  async downloadToCache(uri: string): Promise<string> {
    return cacheRemoteImage(uri);
  },
};

async function cacheRemoteImage(uri: string): Promise<string> {
  if (uri.startsWith('file://')) {
    return uri;
  }

  try {
    const destination = new File(Paths.cache, `AIHomeDecoration-${Date.now()}.jpg`);
    const output = await File.downloadFileAsync(uri, destination);
    return output.uri;
  } catch {
    throw createAppError('UNKNOWN', 'Unable to cache image for sharing on this platform.');
  }
}
