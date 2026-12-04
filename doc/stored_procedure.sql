USE autoinsight;

-- stored procedure for vehicle analytics
-- used in /api/analytics/by-year
-- and /api/analytics/manufacturers

DELIMITER //

CREATE PROCEDURE GetVehicleAnalytics(
    IN report_type VARCHAR(30),
    IN search_pattern VARCHAR(205)
)
BEGIN

    -- get recall data by year
    IF report_type = 'by-year' THEN
        SELECT vm.model_year,
               COUNT(DISTINCT r.recall_id) AS recall_count,
               COUNT(DISTINCT vm.model_id) AS model_count,
               COUNT(DISTINCT m.make_id) AS make_count
        FROM MAKE m
        JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
        JOIN RECALL_MODEL rm ON vm.model_id = rm.model_id
        JOIN RECALL r ON rm.recall_id = r.recall_id
        WHERE r.report_date >= '2020-01-01'
          AND vm.model_year <> 9999
        GROUP BY vm.model_year
        ORDER BY vm.model_year DESC
        LIMIT 15;

    -- get top 15 manufacturers by model count
    ELSEIF report_type = 'manufacturers' THEN
        SELECT mf.name AS manufacturer,
               COUNT(vm.model_id) AS model_count,
               COUNT(DISTINCT m.make_id) AS make_count
        FROM MANUFACTURER mf
        JOIN MAKE m ON mf.manufacturer_id = m.manufacturer_id
        JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id

        -- filter by manufacturer name if provided
        WHERE search_pattern IS NULL
           OR LOWER(mf.name) LIKE LOWER(search_pattern) ESCAPE '!'
        GROUP BY mf.manufacturer_id, mf.name
        ORDER BY model_count DESC, mf.name, mf.manufacturer_id
        LIMIT 15;

    -- invalid input
    ELSE
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid report type';
    END IF;

END //

DELIMITER ;

-- test 1: recall statistics by year
-- passed, returned 15 rows
-- CALL GetVehicleAnalytics('by-year', NULL);

-- test 2: manufacturer ranking
-- passed, returned 15 rows
-- CALL GetVehicleAnalytics('manufacturers', NULL);

-- test 3: manufacturer search
-- passed, returned 4 rows for Toyota
-- CALL GetVehicleAnalytics('manufacturers', '%Toyota%');
