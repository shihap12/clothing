const FRAME_WIDTH = 1280;
const FRAME_HEIGHT = 720;

export async function captureTryOnScreenshot(video: HTMLVideoElement, fileName: string, mirror = false) {
  if (!video.videoWidth || !video.videoHeight) throw new Error('الفيديو غير جاهز لالتقاط الصورة');
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_WIDTH;
  canvas.height = FRAME_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('تعذّر تجهيز الصورة');

  context.fillStyle = '#111111';
  context.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(FRAME_WIDTH / video.videoWidth, FRAME_HEIGHT / video.videoHeight);
  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;
  if (mirror) {
    context.translate(FRAME_WIDTH, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, (FRAME_WIDTH - width) / 2, (FRAME_HEIGHT - height) / 2, width, height);

  const image = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('تعذّر حفظ الصورة')), 'image/jpeg', 0.94);
  });
  const url = URL.createObjectURL(image);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}-try-on.jpg`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
