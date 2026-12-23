import { TurboModuleRegistry, type TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  /** A `durationMs` of -1 plays until `stopTone()`. */
  startTone(key: string, durationMs: number, volume: number): void;
  stopTone(): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DialpadTones');
