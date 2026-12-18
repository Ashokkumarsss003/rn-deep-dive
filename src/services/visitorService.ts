import { VisitorInput } from '../types/visitor';
import * as repo from '../db/visitorRepository';
import { persistPhoto, deletePhoto } from './imageStorage';

export async function createVisitor(input: VisitorInput, tempPhotoPath: string) {
  const photoFile = await persistPhoto(tempPhotoPath);
  try {
    return await repo.insertVisitor(input, photoFile);
  } catch (e) {
    await deletePhoto(photoFile);   // rollback the file if the DB insert fails
    throw e;
  }
}

export async function editVisitor(
  id: number, input: VisitorInput, oldPhotoFile: string, newTempPhotoPath?: string,
) {
  let photoFile = oldPhotoFile;
  if (newTempPhotoPath) photoFile = await persistPhoto(newTempPhotoPath);
  try {
    await repo.updateVisitor(id, input, photoFile);
  } catch (e) {
    if (newTempPhotoPath) await deletePhoto(photoFile);
    throw e;
  }
  if (newTempPhotoPath) await deletePhoto(oldPhotoFile); // only after DB succeeds
}

export async function removeVisitor(id: number) {
  const v = await repo.getVisitorById(id);
  if (!v) return;
  await repo.deleteVisitorRow(id);
  await deletePhoto(v.photoFile);
}