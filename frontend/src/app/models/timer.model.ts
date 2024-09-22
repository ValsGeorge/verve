export interface Timer {
  id: string;
  workHours: number;
  workMinutes: number;
  workSeconds: number;
  breakHours: number;
  breakMinutes: number;
  breakSeconds: number;
  user: string;
  autoRestart: boolean;
}
