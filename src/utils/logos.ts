import { z } from 'zod';
import { getStorage } from './storage';
import { TypeGuard } from './types';

export const LogoSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  src: z.string().startsWith('data:image/'),
});
export type Logo = z.infer<typeof LogoSchema>;

export const LogoListSchema = z.array(LogoSchema);
export type LogoList = z.infer<typeof LogoListSchema>;

const schemaGuard =
  <T>(schema: z.ZodType<T>): TypeGuard<T> =>
  (val: unknown): val is T =>
    schema.safeParse(val).success;

export const isLogoList = schemaGuard(LogoListSchema);
export const isLogoId = schemaGuard(z.string().min(1));

export const logosStorage = getStorage<LogoList>({ key: 'qr:logos', guard: isLogoList });
export const selectedLogoStorage = getStorage<string>({ key: 'qr:logo-selected', guard: isLogoId });

export const genLogoId = (): string => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const addLogo = (list: LogoList, logo: Logo): LogoList => [...list.filter(itm => itm.id !== logo.id), logo];

export const removeLogo = (list: LogoList, id: string): LogoList => list.filter(itm => itm.id !== id);

/** Keep the selected id if it still exists, otherwise fall back to the first logo (if any) */
export const resolveSelectedLogoId = (list: LogoList, selectedId?: string): string | undefined =>
  selectedId && list.some(itm => itm.id === selectedId) ? selectedId : list[0]?.id;

export const getLogoSrc = (list: LogoList, selectedId?: string): string | undefined =>
  selectedId ? list.find(itm => itm.id === selectedId)?.src : undefined;
