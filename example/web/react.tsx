// A plain React app, without React Native or react-native-web.
import { createRoot } from 'react-dom/client';
import { Dialer } from 'react-native-dialpad-tones';

createRoot(document.getElementById('root')!).render(
  <main style={{ textAlign: 'center', paddingTop: 60 }}>
    <Dialer />
  </main>
);
