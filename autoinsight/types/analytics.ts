export interface RecallStat {
  model_id: number;
  make_name: string | null;
  model: string | null;
  model_year: number | null;
  recall_count: number;
}

export interface YearStat {
  model_year: number;
  recall_count: number;
  model_count: number;
  make_count: number;
}

export interface ManufacturerStat {
  manufacturer_id: number;
  manufacturer: string | null;
  model_count: number;
  make_count: number;
}

export interface ManufacturerReport {
  manufacturer: string | null;
  make_count: number;
  model_count: number;
  recall_count: number;
  models: { model_id: number; make_name: string | null; model: string | null; model_year: number | null; recall_count: number }[];
}

export interface ApiError {
  error: string;
}
