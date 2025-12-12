// src/app/workers/image-compress.worker.ts
/// <reference lib="webworker" />

type Incoming = {
  bitmap: ImageBitmap;
  maxSize: number;
  quality: number;
};

type WorkerResult =
  | { ok: true; buffer: ArrayBuffer; mime: string }
  | { ok: false; error: string };

addEventListener('message', async (event: MessageEvent<Incoming>) => {
  try {
    const { bitmap, maxSize, quality } = event.data;

    if (typeof OffscreenCanvas === 'undefined') {
      const res: WorkerResult = { ok: false, error: 'OffscreenCanvas not supported' };
      postMessage(res);
      return;
    }

    const width = bitmap.width;
    const height = bitmap.height;

    const scale = Math.min(maxSize / width, maxSize / height, 1);
    const newW = Math.max(1, Math.round(width * scale));
    const newH = Math.max(1, Math.round(height * scale));

    const canvas = new OffscreenCanvas(newW, newH);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      const res: WorkerResult = { ok: false, error: '2D context not available' };
      postMessage(res);
      return;
    }

    ctx.drawImage(bitmap, 0, 0, newW, newH);

    const mime = 'image/jpeg';
    const blob = await canvas.convertToBlob({ type: mime, quality });

    const buffer = await blob.arrayBuffer();

    const res: WorkerResult = { ok: true, buffer, mime };
    postMessage(res, [buffer]);
  } catch (e: any) {
    const res: WorkerResult = { ok: false, error: e?.message ?? 'Compression failed' };
    postMessage(res);
  }
});
