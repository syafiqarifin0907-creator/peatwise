export type BlockStatus = 'ideal' | 'kering' | 'basah' | 'tanpa_data';

export type SensorStatus = 'aktif' | 'terlambat' | 'mati';

export type UserRole = 'Penyuluh' | 'Ketua Kelompok Tani' | 'Admin Desa';

export type DeliveryChannel = 'WhatsApp' | 'SMS';

export type DeliveryStatus = 'terkirim' | 'gagal' | 'ditunda';

export type AdviceExecution = 'Ya' | 'Sebagian' | 'Tidak';

export type CanalGatePosition = 'ditutup' | 'dibuka sebagian' | 'dibuka';

export type AppView =
  | 'beranda'
  | 'detail_blok'
  | 'rekomendasi'
  | 'laporan'
  | 'sensor'
  | 'riwayat'
  | 'data'
  | 'profil';

export interface HistoryPoint {
  dateLabel: string;
  depth: number;
  isPrediction?: boolean;
}

export interface Block {
  id: string; // 'A'..'I'
  name: string; // 'Blok A'..'Blok I'
  commodity: string;
  areaHa: number;
  wetLimitM: number; // batas basah, misal 0.20 m
  dryLimitM: number; // batas kering, misal 0.40 m
  waterLevelM: number | null; // di bawah permukaan, null jika sensor mati & belum ada manual
  predicted3DaysM: number | null;
  status: BlockStatus;
  predictedStatus: BlockStatus | null;
  rainTodayMm: number;
  bmkgForecast: string;
  satelliteTrend: string;
  canalDry: boolean; // kondisi khusus: kanal kering
  weakSignal: boolean; // kondisi khusus: sinyal lemah
  sensorDead: boolean; // kondisi khusus: sensor mati
  lastUpdated: string; // contoh: '22 Des 2026, 08:15 WIB'
  predictionNote?: string;
  adviceText: string;
  adviceReason: string;
  defaultMessage: string;
  history14Days: HistoryPoint[];
  prediction3DaysSeries: HistoryPoint[];
}

export interface SensorDevice {
  id: string;
  blockId: string;
  status: SensorStatus;
  lastDataAt: string;
  nextCalibration: string;
  note?: string;
}

export interface ManualReading {
  id: string;
  blockId: string;
  recordedAt: string;
  waterLevelM: number;
  recorderName: string;
  sourceLabel: 'Manual';
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  blockId: string;
  consent: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  village: string;
}

export interface RecipientDelivery {
  farmerId: string;
  farmerName: string;
  phone: string;
  channel: DeliveryChannel;
  status: 'terkirim' | 'gagal';
  failReason?: string;
}

export interface RecommendationLog {
  id: string;
  date: string; // ISO YYYY-MM-DD
  monthKey: string; // YYYY-MM
  timeLabel: string;
  blockId: string;
  predictionStatus: string;
  advice: string;
  messageText: string;
  channel: DeliveryChannel;
  deliverySummary: DeliveryStatus;
  recipients: RecipientDelivery[];
  postponeReason?: string;
  executed?: AdviceExecution;
  measuredLevelM?: number;
  predictedLevelM?: number;
}

export interface FieldReport {
  id: string;
  blockId: string;
  date: string;
  executed: AdviceExecution;
  reasonIfNo?: string;
  manualWaterLevelM: number;
  gatePosition: CanalGatePosition;
  notes: string;
  photoDataUrl?: string;
  photoName?: string;
  reporterName: string;
  createdAt: string;
}

export interface AppState {
  isLoggedIn: boolean;
  currentUser: UserAccount;
  villageName: string;
  lastSyncLabel: string;
  blocks: Block[];
  sensors: SensorDevice[];
  manualReadings: ManualReading[];
  farmers: Farmer[];
  accounts: UserAccount[];
  logs: RecommendationLog[];
  reports: FieldReport[];
}
