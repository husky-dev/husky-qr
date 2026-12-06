import { LogoPicker } from '@/components/LogoPicker';
import { useLogos } from '@/components/LogoPicker/useLogos';
import { mc, StyleProps } from '@/styles';
import React, { FC, MouseEvent, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface Props extends StyleProps {
  value: string;
  size: number;
  disabled?: boolean;
}

const LogoSizeRatio = 0.3;
const LabelFontSize = 18;
const LabelMinFontSize = 8;
const LabelGap = 8;
const LabelLineHeight = 1.4;
const LabelFont = (px: number) => `700 ${px}px system-ui, -apple-system, sans-serif`;

// Matches the `p-3` padding of the white preview tile
const TilePadding = 12;

const composeQrImage = (qrCanvas: HTMLCanvasElement, label: string, scale: number): string => {
  const width = qrCanvas.width;
  const padding = TilePadding * scale;
  let fontSize = LabelFontSize * scale;
  let labelHeight = 0;

  if (label) {
    const measureCtx = document.createElement('canvas').getContext('2d');
    if (!measureCtx) return qrCanvas.toDataURL('image/png');
    measureCtx.font = LabelFont(fontSize);
    while (measureCtx.measureText(label).width > width && fontSize > LabelMinFontSize * scale) {
      fontSize -= 0.5 * scale;
      measureCtx.font = LabelFont(fontSize);
    }
    labelHeight = LabelGap * scale + fontSize * LabelLineHeight;
  }

  const out = document.createElement('canvas');
  out.width = width + padding * 2;
  out.height = qrCanvas.height + labelHeight + padding * 2;
  const ctx = out.getContext('2d');
  if (!ctx) return qrCanvas.toDataURL('image/png');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(qrCanvas, padding, padding);
  if (label) {
    const lineHeight = fontSize * LabelLineHeight;
    ctx.fillStyle = '#000000';
    ctx.font = LabelFont(fontSize);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const y = padding + qrCanvas.height + LabelGap * scale + lineHeight / 2;
    ctx.fillText(label, out.width / 2, y, width);
  }
  return out.toDataURL('image/png');
};

const downloadStringAsFile = (data: string, filename: string) => {
  const a = document.createElement('a');
  a.download = filename;
  a.href = data;
  a.click();
};

export const QrPreview: FC<Props> = ({ className, value, size, disabled }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [withLogo, setWithLogo] = useState(false);
  const [withLabel, setWithLabel] = useState(false);
  const [label, setLabel] = useState('');
  const [showAdditional, setShowAdditional] = useState(false);
  const logos = useLogos();

  const activeLabel = withLabel ? label.trim() : '';
  const logoSrc = withLogo ? logos.selectedSrc : undefined;
  const logoSize = Math.round(size * LogoSizeRatio);

  const handleSaveClick = (e: MouseEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadStringAsFile(composeQrImage(canvas, activeLabel, canvas.width / size), 'qr.png');
  };

  const renderToggle = (text: string, checked: boolean, onChange: (checked: boolean) => void) => (
    <label className={mc('flex cursor-pointer items-center justify-between', 'text-sm text-ink')}>
      {text}
      <input
        type="checkbox"
        className="toggle toggle-primary toggle-sm"
        checked={checked}
        onChange={e => onChange(e.currentTarget.checked)}
      />
    </label>
  );

  return (
    <div className={mc('flex flex-col gap-4', className)}>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          aria-expanded={showAdditional}
          className={mc(
            'flex items-center gap-1.5 self-start',
            'text-sm font-semibold',
            'text-muted transition-colors hover:text-ink',
          )}
          onClick={() => setShowAdditional(v => !v)}
        >
          <span
            aria-hidden
            className={mc(
              'inline-block w-4 text-center',
              'text-base leading-none',
              'transition-transform',
              showAdditional && 'rotate-45',
            )}
          >
            {'+'}
          </span>
          {'Additional'}
        </button>
        {showAdditional && (
          <div className="flex flex-col gap-3">
            {renderToggle('Logo', withLogo, setWithLogo)}
            {withLogo && <LogoPicker logos={logos} />}
            {renderToggle('Label', withLabel, setWithLabel)}
            {withLabel && (
              <input
                type="text"
                placeholder="Label text"
                maxLength={64}
                className={mc(
                  'w-full rounded-xl px-3.5 py-2.5',
                  'text-sm',
                  'bg-well border border-line text-ink placeholder:text-muted',
                  'transition-colors outline-none focus:border-accent-text',
                )}
                value={label}
                onChange={e => setLabel(e.currentTarget.value)}
              />
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-3">
        <QRCodeCanvas
          ref={canvasRef}
          value={value}
          size={size}
          level={logoSrc ? 'H' : 'M'}
          marginSize={0}
          imageSettings={logoSrc ? { src: logoSrc, width: logoSize, height: logoSize, excavate: true } : undefined}
        />
        {!!activeLabel && (
          <p className={mc('text-center', 'text-lg font-bold break-words', 'text-black')} style={{ maxWidth: size }}>
            {activeLabel}
          </p>
        )}
      </div>
      <button className="btn btn-primary w-full" disabled={disabled} onClick={handleSaveClick}>
        {'Save PNG'}
      </button>
    </div>
  );
};

export default QrPreview;
