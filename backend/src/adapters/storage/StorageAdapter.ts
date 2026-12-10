/** Abstraction over file storage so S3-compatible storage can be added later. */
export interface StorageAdapter {
  /** Saves bytes under a relative key (e.g. "garments/12/cutout.png") and returns the key. */
  put(key: string, data: Buffer): Promise<string>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  /** Public URL that the browser can use to fetch the file. */
  publicUrl(key: string): string;
}
