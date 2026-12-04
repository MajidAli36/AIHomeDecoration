import * as ImagePicker from 'expo-image-picker';

import { createAppError } from '@/utils/errors';

export type MediaPickResult = {
  uri: string;
  width?: number;
  height?: number;
  fileName?: string | null;
};

async function ensureLibraryPermission(): Promise<void> {
  const current = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (current.granted) return;
  const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!requested.granted) {
    throw createAppError('FORBIDDEN', 'Photo library permission is required.');
  }
}

async function ensureCameraPermission(): Promise<void> {
  const current = await ImagePicker.getCameraPermissionsAsync();
  if (current.granted) return;
  const requested = await ImagePicker.requestCameraPermissionsAsync();
  if (!requested.granted) {
    throw createAppError('FORBIDDEN', 'Camera permission is required.');
  }
}

function mapAsset(asset: ImagePicker.ImagePickerAsset): MediaPickResult {
  return {
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
    fileName: asset.fileName,
  };
}

/**
 * Gallery / camera helpers for room photos.
 * Compression uses Expo ImagePicker quality options (no remote upload).
 */
export const mediaService = {
  async pickFromGallery(allowMultiple = false): Promise<MediaPickResult[]> {
    await ensureLibraryPermission();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: allowMultiple,
      quality: 0.7,
      exif: false,
    });
    if (result.canceled) {
      return [];
    }
    return result.assets.map(mapAsset);
  },

  async captureWithCamera(): Promise<MediaPickResult | null> {
    await ensureCameraPermission();
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      exif: false,
    });
    if (result.canceled || !result.assets[0]) {
      return null;
    }
    return mapAsset(result.assets[0]);
  },
};
