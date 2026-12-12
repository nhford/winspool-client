export type Sport = "mlb" | "nba" | "nfl" | "wnba" | "fantasy" | "traitors";

export type SortDir = "asc" | "desc";

export type SortedState = {
  key: string;
  dir: SortDir;
};

export type StandingRow = {
  year: number;
  pick: number | string;
  pick_int?: number;
  price?: number | string | null;
  owner: string;
  team: string;
  abbrev: string;
  wins: number | string;
  games: number | string;
  record?: string;
  pct?: number | string;
  wins_pace?: number | string;
  ou?: number | string;
  wins_exp?: number | string;
  logo_scale?: number | string;
  [key: string]: unknown;
};

export type H2HRow = {
  year: number;
  owner: string;
  role: "owner" | "team" | string;
  abbrev?: string;
  recent_record?: string | null;
  recent_n?: number | null;
  recent_window?: number | null;
  recent_wins?: number | null;
  [key: string]: unknown;
};

export type UpdateTimeRow = {
  sport: string;
  update_time: string;
};

export type AllNBAPlayer = {
  name: string;
  id?: string;
  team?: string;
  owner?: string;
  pick?: number;
  mvp?: number | null;
  probs?: number[];
  direct?: boolean[];
  history: (number | null)[];
  games?: number;
  qualifying?: number;
  appearances?: number;
  cup?: boolean;
  gamesAsOf?: string;
  injury?: string | null;
  points?: number;
};

export type AllNBASnapshot = {
  rows: AllNBAPlayer[];
  source: string;
  updated: string;
  final: boolean;
  injuriesAvailable?: boolean;
};

export type PoolDataPayload = {
  allNBA?: AllNBASnapshot;
  nfl_standings: StandingRow[];
  nfl_h2h: H2HRow[];
  nba_standings: StandingRow[];
  nba_h2h: H2HRow[];
  mlb_standings: StandingRow[];
  mlb_h2h: H2HRow[];
  wnba_standings: StandingRow[];
  wnba_h2h: H2HRow[];
  fantasy_standings: StandingRow[];
  fantasy_h2h: H2HRow[];
  traitors_standings: StandingRow[];
  traitors_h2h: H2HRow[];
  updated: UpdateTimeRow[];
};
