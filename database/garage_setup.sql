-- Run against the existing database before saving vehicles from the frontend.
-- Existing rows, primary key values, and foreign key associations are preserved.
USE autoinsight;
-- Scope the temporary suspension to this connection; do not write data between
-- these statements. Restore checks even if ALTER reports an error.
SET @garage_previous_fk_checks = @@SESSION.foreign_key_checks;
SET SESSION foreign_key_checks = 0;
ALTER TABLE VEHICLE
    MODIFY COLUMN vehicle_id INT NOT NULL AUTO_INCREMENT;
SET SESSION foreign_key_checks = @garage_previous_fk_checks;

SHOW CREATE TABLE VEHICLE;
