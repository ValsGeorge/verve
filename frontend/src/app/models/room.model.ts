export interface Room {
  id: string;
  name: string;
  code: string;
  host: string;
  members: string[];
  created_at: Date;
  updated_at: Date;
}
