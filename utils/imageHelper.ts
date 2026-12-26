// utils/imageHelper.ts
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { getExercises } from '../store/exerciseStore';
import { getAllSessions } from '../store/sessionStore';
import { getTemplates } from '../store/templateStore';

export async function persistImageToSandbox(tempUri: string): Promise<string> {
  try {
    const docDir = FileSystem.documentDirectory;
    if (!docDir) return tempUri;
    const suffix = Math.random().toString(36).slice(2, 6);
    const fileName = `gymbook_ex_${Date.now()}_${suffix}.jpg`;
    const permanentUri = `${docDir}${fileName}`;
    await FileSystem.copyAsync({
      from: tempUri,
      to: permanentUri,
    });
    return permanentUri;
  } catch (error) {
    console.error('Failed to save permanent image copy:', error);
    return tempUri;
  }
}

export async function pickExerciseImage(): Promise<string | undefined> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Permission to access photos is required to attach an image.');
      return undefined;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      return await persistImageToSandbox(result.assets[0].uri);
    }
    return undefined;
  } catch (error) {
    console.error('Failed to pick image:', error);
    Alert.alert('Image error', 'Could not open your photo library. Please try again.');
    return undefined;
  }
}

export async function deleteImageIfUnused(uri?: string): Promise<void> {
  if (!uri) return;
  const docDir = FileSystem.documentDirectory;
  if (!docDir || !uri.startsWith(docDir)) return;

  try {
    const inLibrary = getExercises().some((e) => e.imageUri === uri);
    if (inLibrary) return;

    const inTemplates = getTemplates().some((t) =>
      t.exercises.some((e) => e.imageUri === uri)
    );
    if (inTemplates) return;

    const sessions = getAllSessions();
    const inSessions = Object.values(sessions).some((s) =>
      s.exercises.some((e) => e.imageUri === uri)
    );
    if (inSessions) return;

    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch (error) {
    console.error('Failed to clean up unused image:', error);
  }
}
