import { buildWifiQrValue, escapeWifiValue } from './wifi';

describe('escapeWifiValue', () => {
  it('should escape special characters', () => {
    expect(escapeWifiValue('a\\b;c,d:e"f')).toBe('a\\\\b\\;c\\,d\\:e\\"f');
  });
});

describe('buildWifiQrValue', () => {
  it('should build WPA string', () => {
    expect(buildWifiQrValue({ ssid: 'Home', encryption: 'WPA', password: 'secret' })).toBe(
      'WIFI:T:WPA;S:Home;P:secret;;',
    );
  });

  it('should omit password for open networks', () => {
    expect(buildWifiQrValue({ ssid: 'Cafe', encryption: 'nopass', password: 'ignored' })).toBe(
      'WIFI:T:nopass;S:Cafe;;',
    );
  });

  it('should add hidden flag', () => {
    expect(buildWifiQrValue({ ssid: 'Home', encryption: 'WEP', password: 'p', hidden: true })).toBe(
      'WIFI:T:WEP;S:Home;P:p;H:true;;',
    );
  });

  it('should escape ssid and password', () => {
    expect(buildWifiQrValue({ ssid: 'My;Net', encryption: 'WPA', password: 'a:b' })).toBe(
      'WIFI:T:WPA;S:My\\;Net;P:a\\:b;;',
    );
  });
});
