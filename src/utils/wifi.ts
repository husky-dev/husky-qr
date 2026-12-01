export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export const WifiEncryptionOptions: { id: WifiEncryption; label: string }[] = [
  { id: 'WPA', label: 'WPA/WPA2/WPA3' },
  { id: 'WEP', label: 'WEP' },
  { id: 'nopass', label: 'None' },
];

export interface WifiConfig {
  ssid: string;
  encryption: WifiEncryption;
  password?: string;
  hidden?: boolean;
}

export const escapeWifiValue = (s: string): string => s.replace(/([\\;,:"])/g, '\\$1');

export const buildWifiQrValue = ({ ssid, encryption, password, hidden }: WifiConfig): string => {
  const parts = [`T:${encryption}`, `S:${escapeWifiValue(ssid)}`];
  if (encryption !== 'nopass') parts.push(`P:${escapeWifiValue(password ?? '')}`);
  if (hidden) parts.push('H:true');
  return `WIFI:${parts.join(';')};;`;
};
