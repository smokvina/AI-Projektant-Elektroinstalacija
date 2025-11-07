export interface ElectricalPlan {
  analizaProstorije: RoomAnalysis;
  elementi: ElectricalElement[];
}

export interface RoomAnalysis {
  tipSobe: string;
  preporucenaVisinaZidaCm: number;
  detalji: string;
}

export interface ElectricalElement {
  id: string;
  tip: 'UTICNICA' | 'PREKIDAC' | 'RASVJETA_IZVOD' | 'MEDIJA_PORT';
  podTip: string;
  opis: string;
  standardVisinaCm: number;
  preporuceniHorizontalniPolozaj: 'SREDINA_ZIDA' | 'KUT_LIJEVI' | 'KUT_DESNI' | 'UZ_VRATA_LIJEVO' | 'UZ_VRATA_DESNO' | string;
  napomenaZanat: string | null;
  napomenaTrend: string | null;
}
