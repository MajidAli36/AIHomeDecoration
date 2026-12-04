import type { MeasurementSet } from '@/types/measurement';

export type ScanSurface = 'walls' | 'floor' | 'ceiling' | 'doors' | 'windows';

export interface ScanProgress {
  step: number;
  totalSteps: number;
  currentSurface: ScanSurface;
  message: string;
  percent: number;
}

export interface ScanResult {
  scanId: string;
  simulated: true;
  unsupportedDevice: boolean;
  surfacesDetected: ScanSurface[];
  measurements: MeasurementSet;
  notes: string;
}

/**
 * Future native scanning integration (ARCore / ARKit) will implement this.
 * Do not claim metric accuracy until a development build with native AR exists.
 */
export interface RoomScanningService {
  isSupported(): Promise<boolean>;
  startSimulatedScan(input: {
    roomId: string;
    widthM: number;
    lengthM: number;
    heightM: number;
    onProgress?: (progress: ScanProgress) => void;
  }): Promise<ScanResult>;
}
