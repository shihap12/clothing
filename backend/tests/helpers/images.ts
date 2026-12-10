import sharp from 'sharp';

/** Solid-color test images generated in memory. */
export const png = (width = 900, height = 1100, color = { r: 40, g: 70, b: 140 }) =>
  sharp({ create: { width, height, channels: 3, background: color } }).png().toBuffer();

export const jpeg = (width = 640, height = 480) =>
  sharp({ create: { width, height, channels: 3, background: { r: 200, g: 180, b: 160 } } }).jpeg().toBuffer();
