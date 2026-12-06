import {
  addLogo,
  fetchImageAsDataUrl,
  genLogoId,
  getLogoSrc,
  Logo,
  LogoList,
  logosStorage,
  normalizeImage,
  readFileAsDataUrl,
  removeLogo,
  resolveSelectedLogoId,
  selectedLogoStorage,
} from '@/utils';
import { useState } from 'react';

const QuotaErrorMsg = 'Not enough browser storage to save this icon. Remove some icons and try again.';
const FileErrorMsg = 'Unable to read this image file.';
const UrlErrorMsg = "Couldn't load an image from this URL (the site may block access). Download it and upload the file instead.";

const nameFromUrl = (url: string): string => {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop() || '') || url;
  } catch {
    return url;
  }
};

interface LogosData {
  logos: LogoList;
  selectedId?: string;
}

const readInitialState = (): LogosData => {
  const logos = logosStorage.get() ?? [];
  return { logos, selectedId: resolveSelectedLogoId(logos, selectedLogoStorage.get()) };
};

export const useLogos = () => {
  const [state, setState] = useState(readInitialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const { logos, selectedId } = state;

  const persist = (nextLogos: LogoList, nextSelectedId?: string): boolean => {
    try {
      logosStorage.set(nextLogos);
      if (nextSelectedId) selectedLogoStorage.set(nextSelectedId);
      else selectedLogoStorage.remove();
    } catch {
      setError(QuotaErrorMsg);
      return false;
    }
    setState({ logos: nextLogos, selectedId: nextSelectedId });
    return true;
  };

  const select = (id: string) => {
    setError(undefined);
    persist(logos, resolveSelectedLogoId(logos, id));
  };

  const remove = (id: string) => {
    setError(undefined);
    const nextLogos = removeLogo(logos, id);
    persist(nextLogos, resolveSelectedLogoId(nextLogos, selectedId));
  };

  const addFromSource = async (name: string, load: () => Promise<string>, errorMsg: string): Promise<boolean> => {
    setError(undefined);
    setLoading(true);
    try {
      const logo: Logo = { id: genLogoId(), name, src: await load() };
      return persist(addLogo(logos, logo), logo.id);
    } catch {
      setError(errorMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const addFile = (file: File) =>
    addFromSource(file.name, async () => normalizeImage(await readFileAsDataUrl(file)), FileErrorMsg);

  const addUrl = (url: string) => addFromSource(nameFromUrl(url), () => fetchImageAsDataUrl(url), UrlErrorMsg);

  return {
    logos,
    selectedId,
    selectedSrc: getLogoSrc(logos, selectedId),
    loading,
    error,
    select,
    remove,
    addFile,
    addUrl,
  };
};

export type LogosState = ReturnType<typeof useLogos>;
