export interface MaintenanceRecord {
  maintenance_id: number;
  vehicle_id: number;
  component_id: number | null;
  mileage: number;
  maintenance_date: string;
  description: string;
}

export interface MaintenanceOptions {
  vehicles: { vehicle_id: number; label: string }[];
  components: { component_id: number; component_name: string }[];
}
