export interface Session {
  id: string;
  session_type: string;
  session_start: Date;
  session_end: Date;
  session_hours: number;
  session_minutes: number;
  session_seconds: number;
}
