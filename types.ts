export interface Department {
  id: string;
  name: string;
}

export enum AlertCode {
  RED = 'Code Đỏ',
  BLUE = 'Code Xanh',
}

export interface AlertLog {
  id: string;
  timestamp: number;
  code: AlertCode;
  triggeredBy: Department;
  sentTo: Department[];
}

export type SoundOption = 'voice' | 'alarm' | 'beep' | 'vibrate' | 'silent';
