-- Allows IDs to be auto generated for mileage history
ALTER TABLE MILEAGE_HISTORY
MODIFY mileage_id INT NOT NULL AUTO_INCREMENT;

-- Automatically records mileage when maintenance is added
-- Prevents duplicate mileage readings for same vehicle and date
DELIMITER //

CREATE TRIGGER trigger_maintenance_mileage
AFTER INSERT ON MAINTENANCE
FOR EACH ROW
BEGIN
    IF NEW.mileage IS NOT NULL
       AND NEW.mileage >= 0
       AND NEW.vehicle_id IS NOT NULL
       AND NOT EXISTS (
           SELECT 1
           FROM MILEAGE_HISTORY
           WHERE vehicle_id = NEW.vehicle_id
             AND mileage = NEW.mileage
             AND recorded_date = NEW.maintenance_date
       )
    THEN
        INSERT INTO MILEAGE_HISTORY
            (vehicle_id, created_by_user_id, mileage, recorded_date)
        VALUES
            (NEW.vehicle_id, NEW.created_by_user_id,
             NEW.mileage, NEW.maintenance_date);
    END IF;
END //

DELIMITER ;