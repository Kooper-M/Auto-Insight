export interface GarageVehicle {
  vehicle_id: number;
  model_id: number | null;
  created_by_user_id: number | null;
  vin: string | null;
  make_name: string | null;
  model: string | null;
  model_year: number | null;
}
