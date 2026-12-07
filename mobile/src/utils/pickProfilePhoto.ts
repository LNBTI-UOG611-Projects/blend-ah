import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export type PhotoSource = 'library' | 'camera';

/**
 * Lets the user pick (or take) a photo, crops it square and shrinks it to
 * 512 x 512 JPEG so the upload is small. Returns the local file uri,
 * or null if the user cancelled.
 * Throws an Error with a friendly message if permission is denied.
 */
export async function pickProfilePhoto(source: PhotoSource): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      throw new Error('Camera permission is needed to take a photo. You can allow it in Settings.');
    }
  } else {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      throw new Error('Photo library permission is needed to choose a photo. You can allow it in Settings.');
    }
  }

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true, // lets the user crop
    aspect: [1, 1], // square
    quality: 1,
  };

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  // Resize to 512 px wide and save as JPEG (about 50-150 KB)
  const context = ImageManipulator.manipulate(result.assets[0].uri);
  context.resize({ width: 512 });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  return saved.uri;
}
