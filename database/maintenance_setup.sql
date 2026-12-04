-- Run once against the existing database before using /maintenance.
-- Existing IDs and records are preserved; MySQL generates IDs for new records.
USE autoinsight;
ALTER TABLE MAINTENANCE
    MODIFY COLUMN maintenance_id INT NOT NULL AUTO_INCREMENT;

-- Inspect available saved vehicles. The page needs VEHICLE rows, not just models.
SELECT v.vehicle_id, v.model_id, v.vin, v.created_by_user_id
FROM VEHICLE v ORDER BY v.vehicle_id;
