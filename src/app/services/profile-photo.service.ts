// src/app/services/profile-photo.service.ts
import { Injectable } from '@angular/core';
import { Firestore, doc, setDoc, docData } from '@angular/fire/firestore';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';
import { Observable, map } from 'rxjs';

type WorkerResult =
  | { ok: true; buffer: ArrayBuffer; mime: string }
  | { ok: false; error: string };

@Injectable({
  providedIn: 'root',
})
export class ProfilePhotoService {
  constructor(
    private firestore: Firestore,
    private storage: Storage
  ) {}

  // ✅ Web Worker compression (fallback если что-то не поддерживается)
  private async compressInWorker(file: File, maxSize = 512, quality = 0.85): Promise<Blob> {
    try {
      const worker = new Worker(
        new URL('../workers/image-compress.worker', import.meta.url),
        { type: 'module' }
      );

      const bitmap = await createImageBitmap(file);

      const result: WorkerResult = await new Promise((resolve) => {
        worker.onmessage = (ev: MessageEvent<WorkerResult>) => {
          resolve(ev.data);
          worker.terminate();
        };

        worker.onerror = () => {
          resolve({ ok: false, error: 'Worker error' });
          worker.terminate();
        };

        worker.postMessage(
          { bitmap, maxSize, quality },
          // transfer ownership
          [bitmap as unknown as Transferable]
        );
      });

      if (!result.ok) {
        throw new Error(result.error);
      }

      return new Blob([result.buffer], { type: result.mime });
    } catch (e) {
      // fallback: без worker (на всякий)
      return this.resizeImageFallback(file, maxSize);
    }
  }

  // fallback — твой старый canvas подход
  private async resizeImageFallback(file: File, maxSize = 512): Promise<Blob> {
    const img = document.createElement('img');
    const reader = new FileReader();

    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });

    img.src = dataUrl;

    await new Promise((resolve, reject) => {
      img.onload = () => resolve(null);
      img.onerror = (e) => reject(e);
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    const { width, height } = img;
    const scale = Math.min(maxSize / width, maxSize / height, 1);

    const newWidth = Math.round(width * scale);
    const newHeight = Math.round(height * scale);

    canvas.width = newWidth;
    canvas.height = newHeight;

    ctx.drawImage(img, 0, 0, newWidth, newHeight);

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob || file), 'image/jpeg', 0.85);
    });
  }

  /**
   * ✅ Upload: compress in Web Worker → upload to Storage → return URL
   */
  async uploadProfilePhoto(uid: string, file: File): Promise<string> {
    const compressed = await this.compressInWorker(file, 512, 0.85);

    const path = `avatars/${uid}.jpg`;
    const storageRef = ref(this.storage, path);

    await uploadBytes(storageRef, compressed);
    return await getDownloadURL(storageRef);
  }

  async savePhotoUrlToUser(uid: string, photoURL: string): Promise<void> {
    const userDoc = doc(this.firestore, 'users', uid);

    await setDoc(
      userDoc,
      {
        photoURL,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  }

  getPhotoUrl(uid: string): Observable<string | null> {
    const userDoc = doc(this.firestore, 'users', uid);
    return docData(userDoc).pipe(
      map((data: any) => (data?.photoURL as string) ?? null)
    );
  }
}
