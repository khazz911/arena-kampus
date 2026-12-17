export type MatchStatus = 'LIVE' | 'Akan Datang' | 'Selesai';
export type Cabor = 'Futsal' | 'Pingpong' | 'MLBB' | 'Basket';

export interface Match {
  id: number;
  turnamen: string;
  cabor: Cabor;
  babak: string;
  tim_a: string;
  tim_b: string;
  skor_a: number;
  skor_b: number;
  status: MatchStatus;
  waktu: string;
  venue: string;
  created_by?: string | null;
  created_at?: string;
}

export type NewMatch = Omit<Match, 'id' | 'created_at' | 'created_by'>;
