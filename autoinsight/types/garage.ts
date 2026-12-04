export interface GarageVehicle {
  vehicle_id: number;
  model_id: number | null;
  created_by_user_id: number | null;
  vin: string | null;
  make_name: string | null;
  model: string | null;
  model_year: number | null;
}

export interface VehicleReport {
  recalls: { component_id: number; component_name: string | null; recall_count: number }[];
  maintenance: { component_id: number | null; component_name: string | null; service_count: number; latest_service_date: string | null }[];
}
