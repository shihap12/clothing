import { createContext, useContext, useState, type ReactNode } from 'react';
import { tryonApi } from '@/services/tryon.api';
import type { ProductCard } from '@/types/catalog';

export interface MannequinPreset {
  id: string;
  label: string;
  skinTone: string;
  imageUrl: string;
}

export const MANNEQUIN_PRESETS: MannequinPreset[] = [
  { id: 'classic', label: 'ملكان كلاسيك', skinTone: '#e8c4a8', imageUrl: '/mannequins/classic.jpg' },
  { id: 'warm', label: 'ملكان دافئ', skinTone: '#c69369', imageUrl: '/mannequins/warm.jpg' },
  { id: 'deep', label: 'ملكان داكن', skinTone: '#7a5036', imageUrl: '/mannequins/deep.jpg' },
];

interface FittingRoomContextValue {
  uploadedFile: File | null;
  uploadedPreviewUrl: string | null;
  selectedMannequin: MannequinPreset;
  isPanelOpen: boolean;
  picks: ProductCard[];
  activeProduct: ProductCard | null;
  resultUrl: string | null;
  isGenerating: boolean;
  error: string | null;
  setUploadedPhoto: (file: File | null) => void;
  setMannequinId: (id: string) => void;
  openPanel: () => void;
  closePanel: () => void;
  tryProduct: (product: ProductCard) => Promise<void>;
  startOver: () => void;
}

const FittingRoomContext = createContext<FittingRoomContextValue | null>(null);

export function FittingRoomProvider({ children }: { children: ReactNode }) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [mannequinId, setMannequinId] = useState<string>('classic');
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(true);
  const [picks, setPicks] = useState<ProductCard[]>([]);
  const [activeProduct, setActiveProduct] = useState<ProductCard | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const selectedMannequin = MANNEQUIN_PRESETS.find((m) => m.id === mannequinId) ?? MANNEQUIN_PRESETS[0];

  const clearResult = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultBlob(null);
  };

  const setUploadedPhoto = (file: File | null) => {
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    clearResult();
    setPicks([]);
    setActiveProduct(null);
    setUploadedFile(file);
    setUploadedPreviewUrl(file ? URL.createObjectURL(file) : null);
    setError(null);
    if (file) setIsPanelOpen(true);
  };

  const handleSetMannequin = (id: string) => {
    setMannequinId(id);
    clearResult();
    setPicks([]);
    setActiveProduct(null);
    setError(null);
  };

  const tryProduct = async (product: ProductCard) => {
    setIsPanelOpen(true);
    setActiveProduct(product);
    const alreadyPicked = picks.some((p) => p.id === product.id);
    const nextPicks = alreadyPicked ? picks : [...picks, product];
    setPicks(nextPicks);
    setError(null);
    setIsGenerating(true);

    try {
      const layerOnTop = !alreadyPicked && picks.length > 0 && Boolean(resultBlob);
      let personBlob: File | Blob | null = layerOnTop ? resultBlob : uploadedFile;

      if (!personBlob) {
        const res = await fetch(selectedMannequin.imageUrl);
        if (!res.ok) throw new Error('تعذر تحميل صورة الملكان');
        personBlob = await res.blob();
      }

      const generated = await tryonApi.generateImage(product.id, personBlob, {
        mannequinId: uploadedFile ? undefined : selectedMannequin.id,
        comboKey: uploadedFile ? undefined : nextPicks.map((p) => p.id).join(','),
        layerOnTop,
      });

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(generated.url);
      setResultBlob(generated.blob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر توليد صورة التجربة');
    } finally {
      setIsGenerating(false);
    }
  };

  const startOver = () => {
    clearResult();
    setPicks([]);
    setActiveProduct(null);
    setError(null);
  };

  return (
    <FittingRoomContext.Provider
      value={{
        uploadedFile,
        uploadedPreviewUrl,
        selectedMannequin,
        isPanelOpen,
        picks,
        activeProduct,
        resultUrl,
        isGenerating,
        error,
        setUploadedPhoto,
        setMannequinId: handleSetMannequin,
        openPanel: () => setIsPanelOpen(true),
        closePanel: () => setIsPanelOpen(false),
        tryProduct,
        startOver,
      }}
    >
      {children}
    </FittingRoomContext.Provider>
  );
}

export function useFittingRoom() {
  const ctx = useContext(FittingRoomContext);
  if (!ctx) {
    throw new Error('useFittingRoom must be used within FittingRoomProvider');
  }
  return ctx;
}
