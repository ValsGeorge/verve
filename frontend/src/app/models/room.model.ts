export interface Room {
  id: string;
  name: string;
  code: string;
  host: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}
