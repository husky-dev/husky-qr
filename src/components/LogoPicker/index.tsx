import { mc, StyleProps } from '@/styles';
import React, { ChangeEvent, FC, FormEvent, useState } from 'react';
import { LogosState } from './useLogos';

interface Props extends StyleProps {
  logos: LogosState;
}

interface TileProps {
  src: string;
  name: string;
  selected: boolean;
  onSelect: () => void;
  onRemove?: () => void;
}

const LogoTile: FC<TileProps> = ({ src, name, selected, onSelect, onRemove }) => (
  <div className="relative">
    <button
      type="button"
      title={name}
      aria-label={`Use ${name}`}
      aria-pressed={selected}
      className={mc(
        'flex size-12 items-center justify-center overflow-hidden rounded-lg p-1',
        'bg-white border-2',
        'transition-colors',
        selected ? 'border-accent' : 'border-line hover:border-muted',
      )}
      onClick={onSelect}
    >
      <img src={src} alt={name} className="max-h-full max-w-full object-contain" />
    </button>
    {onRemove && (
      <button
        type="button"
        aria-label={`Remove ${name}`}
        className={mc(
          'absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full',
          'text-xs leading-none',
          'bg-panel border border-line text-muted transition-colors hover:text-ink',
        )}
        onClick={onRemove}
      >
        {'×'}
      </button>
    )}
  </div>
);

export const LogoPicker: FC<Props> = ({ className, style, logos }) => {
  const { logos: list, selectedId, loading, error, select, remove, addFile, addUrl } = logos;
  const [url, setUrl] = useState('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (file) addFile(file);
  };

  const handleUrlSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed || loading) return;
    if (await addUrl(trimmed)) setUrl('');
  };

  return (
    <div className={mc('flex flex-col gap-3', className)} style={style}>
      <div className="flex flex-wrap gap-2 pt-1.5 pr-1.5">
        {list.map(logo => (
          <LogoTile
            key={logo.id}
            src={logo.src}
            name={logo.name}
            selected={selectedId === logo.id}
            onSelect={() => select(logo.id)}
            onRemove={() => remove(logo.id)}
          />
        ))}
        <label
          title="Upload from computer"
          className={mc(
            'relative flex size-12 cursor-pointer items-center justify-center rounded-lg',
            'text-xl leading-none',
            'border-2 border-dashed border-line text-muted transition-colors hover:border-muted hover:text-ink',
            loading && 'pointer-events-none opacity-50',
          )}
        >
          <input type="file" accept="image/*" className="sr-only" disabled={loading} onChange={handleFileChange} />
          {'+'}
        </label>
      </div>
      {!list.length && <p className={mc('text-xs', 'text-muted')}>{'Upload an icon from your computer or add one by URL.'}</p>}
      <form className="flex gap-2" onSubmit={handleUrlSubmit}>
        <input
          type="url"
          placeholder="Image URL"
          autoComplete="off"
          className={mc(
            'min-w-0 flex-1 rounded-xl px-3.5 py-2',
            'text-sm',
            'bg-well border border-line text-ink placeholder:text-muted',
            'transition-colors outline-none focus:border-accent-text',
          )}
          value={url}
          onChange={e => setUrl(e.currentTarget.value)}
        />
        <button type="submit" className="btn btn-primary btn-sm h-auto" disabled={!url.trim() || loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : 'Add'}
        </button>
      </form>
      {!!error && <p className={mc('text-xs', 'text-error')}>{error}</p>}
    </div>
  );
};

export default LogoPicker;
