import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: {
      'react-native': 'react-native-web',
      // Use the library's source, so that changes show up without a build.
      'react-native-dialpad-tones': path.resolve(
        import.meta.dirname,
        '../src/index.tsx'
      ),
    },
    dedupe: ['react', 'react-dom'],
  },
  build: {
    rollupOptions: { input: ['index.html', 'react.html', 'custom.html'] },
  },
});
