// The same dialer with its own colors, shapes and texts.
import { createRoot } from 'react-dom/client';
import { Dialer } from 'react-native-dialpad-tones';

createRoot(document.getElementById('root')!).render(
  <main style={{ textAlign: 'center', paddingTop: 60 }}>
    <Dialer
      theme="dark"
      keySize={84}
      columnGap={14}
      rowGap={14}
      colors={{
        key: '#251d4a',
        keyPressed: '#5b45c9',
        keyBorder: '#3a2f6e',
        letters: '#a99cf0',
        deleteButton: '#3a2f6e',
      }}
      styles={{
        key: { borderRadius: 24 },
        digit: { fontWeight: '300' },
      }}
      letters={{ '1': 'VM' }}
      formatNumber={(number) => number.replace(/(\d{3})(?=\d)/g, '$1 ')}
    />
  </main>
);
