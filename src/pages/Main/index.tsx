import { PageFooter } from '@/components/Page';
import { mc, StyleProps } from '@/styles';
import React, { FC, useRef, useState, MouseEvent, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { OnResultFunction, QrReader } from 'react-qr-reader';

type Props = StyleProps;

type Tab = 'create' | 'read';

const Tabs: { id: Tab; label: string }[] = [
  { id: 'create', label: 'Create' },
  { id: 'read', label: 'Read' },
];

const QrTilePadding = 24;
const LogoSrc = '/logo.png';
const LogoSizeRatio = 0.3;

const downloadStringAsFile = (data: string, filename: string) => {
  const a = document.createElement('a');
  a.download = filename;
  a.href = data;
  a.click();
};

export const MainPage: FC<Props> = ({ className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardBodyRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<Tab>('create');
  const [value, setValue] = useState<string>('');
  const [qrSize, setQrSize] = useState(200);
  const [withLogo, setWithLogo] = useState(false);

  useEffect(() => {
    const el = cardBodyRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setQrSize(Math.floor(entry.contentRect.width) - QrTilePadding);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSaveClick = (e: MouseEvent) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    downloadStringAsFile(canvasRef.current.toDataURL('image/png'), 'qr.png');
  };

  const handleCopyClick = (e: MouseEvent) => {
    e.preventDefault();
    if (value) navigator.clipboard.writeText(value);
  };

  const handleRead: OnResultFunction = (result, err) => {
    if (err) return;
    const text = result?.getText();
    if (text) setValue(text);
  };

  const renderTextarea = (rows: number, readOnly: boolean) => (
    <textarea
      placeholder={readOnly ? 'Scanned text appears here' : 'Your text or link'}
      className={mc(
        'w-full resize-none rounded-xl px-3.5 py-3',
        'text-sm leading-relaxed',
        'bg-well border border-line text-ink placeholder:text-muted',
        'transition-colors outline-none focus:border-accent-text',
      )}
      rows={rows}
      readOnly={readOnly}
      value={value}
      onChange={readOnly ? undefined : e => setValue(e.currentTarget.value)}
    />
  );

  const renderCreate = () => {
    const curVal = value.trim() || 'https://qr.husky-dev.me/';
    const size = Math.max(qrSize, 100);
    const logoSize = Math.round(size * LogoSizeRatio);
    return (
      <div className="flex flex-col gap-4">
        {renderTextarea(4, false)}
        <label className={mc('flex cursor-pointer items-center justify-between', 'text-sm text-ink')}>
          {'Logo'}
          <input
            type="checkbox"
            className="toggle toggle-primary toggle-sm"
            checked={withLogo}
            onChange={e => setWithLogo(e.currentTarget.checked)}
          />
        </label>
        <div className="flex justify-center rounded-xl bg-white p-3">
          <QRCodeCanvas
            ref={canvasRef}
            value={curVal}
            size={size}
            level={withLogo ? 'H' : 'M'}
            marginSize={0}
            imageSettings={
              withLogo ? { src: LogoSrc, width: logoSize, height: logoSize, excavate: true } : undefined
            }
          />
        </div>
        <button className="btn btn-primary w-full" onClick={handleSaveClick}>
          {'Save PNG'}
        </button>
      </div>
    );
  };

  const renderRead = () => (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-line bg-well">
        <QrReader constraints={{ facingMode: 'environment' }} onResult={handleRead} />
      </div>
      {renderTextarea(3, true)}
      <button className="btn btn-primary w-full" disabled={!value} onClick={handleCopyClick}>
        {'Copy'}
      </button>
    </div>
  );

  return (
    <div className={mc('min-h-dvh flex flex-col', className)}>
      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-10">
        <p className={mc('font-mono text-xs uppercase tracking-[0.14em] text-muted')}>
          <span className="text-accent-text">{'QR'}</span>
          {' / Toolkit'}
        </p>
        <div className="w-full max-w-sm rounded-[14px] border border-line bg-panel">
          <div ref={cardBodyRef} className="flex flex-col gap-5 p-5">
            <div role="tablist" className="flex gap-1 rounded-full border border-line bg-well p-1">
              {Tabs.map(tab => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={mc(
                    'flex-1 rounded-full py-1.5',
                    'text-sm font-semibold',
                    'transition-colors',
                    activeTab === tab.id ? 'bg-accent text-white' : 'text-muted hover:text-ink',
                  )}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {activeTab === 'create' && renderCreate()}
            {activeTab === 'read' && renderRead()}
          </div>
        </div>
      </main>
      <PageFooter className="px-4 py-6" />
    </div>
  );
};

export default MainPage;
