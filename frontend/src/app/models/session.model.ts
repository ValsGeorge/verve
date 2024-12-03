export interface Session {
  id: string;
  sessionType: string;
  sessionStart: Date;
  sessionEnd: Date;
  sessionHours: number;
  sessionMinutes: number;
  sessionSeconds: number;
}
