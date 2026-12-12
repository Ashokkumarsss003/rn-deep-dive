import RNFS from 'react-native-fs';

const PHOTO_DIR = `${RNFS.DocumentDirectoryPath}/visitor_photos`;

/** Copies the camera's temp file into app storage. Returns the file NAME. */
export async function persistPhoto(tempPath: string): Promise<string> {
  await RNFS.mkdir(PHOTO_DIR);
  const src = tempPath.replace(/^file:\/\//, '');
  const fileName = `visitor_${Date.now()}.jpg`;
  await RNFS.copyFile(src, `${PHOTO_DIR}/${fileName}`);
  return fileName;
}

/** Full URI for <Image source={{ uri }} /> */
export const photoUri = (fileName: string) => `file://${PHOTO_DIR}/${fileName}`;

export async function photoExists(fileName: string): Promise<boolean> {
  try { return await RNFS.exists(`${PHOTO_DIR}/${fileName}`); } catch { return false; }
}

export async function deletePhoto(fileName: string): Promise<void> {
  try {
    const p = `${PHOTO_DIR}/${fileName}`;
    if (await RNFS.exists(p)) await RNFS.unlink(p);
  } catch { /* best effort cleanup, never crash */ }
}