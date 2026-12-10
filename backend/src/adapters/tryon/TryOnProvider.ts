export interface ImageEditResult {
  image: Buffer;
  costUsd: number;
}

export interface ImageTryOnProvider {
  readonly configured: boolean;
  readonly model: string;
  edit(
    personImage: Buffer,
    garmentImage: Buffer,
    safetyIdentifier: string,
    layerOnTop?: boolean,
  ): Promise<ImageEditResult>;
}