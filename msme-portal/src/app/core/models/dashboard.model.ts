export interface DrilldownRequest {
  district: string;
  mandal: string;
}

export interface District {
  districtId: number;
  districtName: string;
}

export interface Mandal {
  mandalId: number;
  mandalName: string;
}

export interface DrilldownRow {
  district: string;
  mandal: string;
  village: string;
  target: number;
  completedMsmes: number;
  pendingMsmes: number;
  newMsmes: number;
  duplicatedMsmes: number;
  yetToBegin: number;
  user: string | null;
}
