export type ShagaiSide = "mori" | "khoni" | "temee" | "yamaa";

export type LifeCategory = "general" | "career" | "love" | "travel" | "health";

export interface FortuneResponse {
  usingFallback: boolean;
  rollSummary: {
    mori: number;
    khoni: number;
    temee: number;
    yamaa: number;
  };
  titleMn: string;
  titleEn: string;
  interpretation: string;
  apiError?: boolean;
}

export interface ShagaiPiece {
  id: number;
  side: ShagaiSide;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  targetAngle: number;
  isRolling: boolean;
}
