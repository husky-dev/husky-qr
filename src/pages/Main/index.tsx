import { PageFooter } from '@/components/Page';
import { QrPreview } from '@/components/QrPreview';
import { mc, StyleProps } from '@/styles';
import { buildWifiQrValue, WifiEncryption, WifiEncryptionOptions } from '@/utils';
import React, { FC, useState, MouseEvent, useEffect, useRef } from 'react';
import { OnResultFunction, QrReader } from 'react-qr-reader';

type Props = StyleProps;

type Tab = 'text' | 'wifi' | 'read';

const Tabs: { id: Tab; label: string }[] = [
  { id: 'text', label: 'Text' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'read', label: 'Read' },
];

const QrTilePadding = 24;
const TextFallback = 'https://qr.husky-dev.me/';

export const MainPage: FC<Props> = ({ className }) => {
  const cardBodyRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<Tab>('text');
  const [value, setValue] = useState<string>('');
  const [qrSize, setQrSize] = useState(200);
  const [ssid, setSsid] = useState('');
  const [encryption, setEncryption] = useState<WifiEncryption>('WPA');
  const [wifiPassword, setWifiPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hidden, setHidden] = useState(false);

  const qrDisplaySize = Math.max(qrSize, 100);

  useEffect(() => {
    const el = cardBodyRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setQrSize(Math.floor(entry.contentRect.width) - QrTilePadding);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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

  const renderText = () => (
    <div className="flex flex-col gap-4">
      {renderTextarea(4, false)}
      <QrPreview value={value.trim() || TextFallback} size={qrDisplaySize} />
    </div>
  );

  const renderWifi = () => {
    const wifiValue = buildWifiQrValue({ ssid, encryption, password: wifiPassword, hidden });
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="SSID (network name)"
            autoComplete="off"
            className={mc(
              'w-full rounded-xl px-3.5 py-2.5',
              'text-sm',
              'bg-well border border-line text-ink placeholder:text-muted',
              'transition-colors outline-none focus:border-accent-text',
            )}
            value={ssid}
            onChange={e => setSsid(e.currentTarget.value)}
          />
          <div className="flex flex-col gap-1.5">
            <span className={mc('text-xs font-semibold', 'text-muted')}>{'Encryption'}</span>
            <div role="radiogroup" className="flex gap-1 rounded-full border border-line bg-well p-1">
              {WifiEncryptionOptions.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={encryption === opt.id}
                  className={mc(
                    'flex-1 rounded-full py-1',
                    'text-xs font-semibold',
                    'transition-colors',
                    encryption === opt.id ? 'bg-accent text-white' : 'text-muted hover:text-ink',
                  )}
                  onClick={() => setEncryption(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          {encryption !== 'nopass' && (
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                autoComplete="off"
                className={mc(
                  'w-full rounded-xl py-2.5 pr-16 pl-3.5',
                  'text-sm',
                  'bg-well border border-line text-ink placeholder:text-muted',
                  'transition-colors outline-none focus:border-accent-text',
                )}
                value={wifiPassword}
                onChange={e => setWifiPassword(e.currentTarget.value)}
              />
              <button
                type="button"
                className={mc(
                  'absolute top-1/2 right-3 -translate-y-1/2',
                  'text-xs font-semibold',
                  'text-muted transition-colors hover:text-ink',
                )}
                onClick={() => setShowPassword(v => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          )}
          <label className={mc('flex cursor-pointer items-center gap-2', 'text-sm text-ink')}>
            <input
              type="checkbox"
              className="checkbox checkbox-primary checkbox-sm"
              checked={hidden}
              onChange={e => setHidden(e.currentTarget.checked)}
            />
            {'Hidden'}
          </label>
        </div>
        <QrPreview value={wifiValue} size={qrDisplaySize} disabled={!ssid.trim()} />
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
            {activeTab === 'text' && renderText()}
            {activeTab === 'wifi' && renderWifi()}
            {activeTab === 'read' && renderRead()}
          </div>
        </div>
      </main>
      <PageFooter className="px-4 py-6" />
    </div>
  );
};

export default MainPage;
