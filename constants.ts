import { Department, SoundOption } from './types';

export const DEPARTMENTS: Department[] = [
  { id: 'er', name: 'Phòng Cấp Cứu' },
  { id: 'icu', name: 'Khu Chăm Sóc Tích Cực (ICU)' },
  { id: 'surgery', name: 'Khoa Ngoại' },
  { id: 'pediatrics', name: 'Khoa Nhi' },
  { id: 'cardiology', name: 'Khoa Tim Mạch' },
  { id: 'neurology', name: 'Khoa Thần Kinh' },
  { id: 'radiology', name: 'Khoa Chẩn Đoán Hình Ảnh' },
  { id: 'pharmacy', name: 'Nhà Thuốc' },
  { id: 'lab', name: 'Phòng Xét Nghiệm' },
];

export const ALERT_LOG_KEY = 'hospitalAlertLog';

export const RED_CODE_SOUND_PREFERENCE_KEY = 'redCodeSoundPreference';
export const BLUE_CODE_SOUND_PREFERENCE_KEY = 'blueCodeSoundPreference';

export const SOUND_OPTIONS_MAP: Record<SoundOption, string> = {
  voice: 'Giọng nói (Mặc định)',
  alarm: 'Báo động khẩn cấp',
  beep: 'Tiếng bíp cao',
  vibrate: 'Rung (Chỉ di động)',
  silent: 'Im lặng',
};
