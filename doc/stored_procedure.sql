USE autoinsight;

-- Replaces the existing definition. Run with an account allowed to drop and
-- create routines, then ensure the application account has EXECUTE permission.
DROP PROCEDURE IF EXISTS GetVehicleAnalytics;

DELIMITER //

-- stored procedure for vehicle analytics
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
        SELECT mf.manufacturer_id, mf.name AS manufacturer,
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

    -- Manufacturer report. The second argument is a manufacturer ID.
    ELSEIF report_type = 'manufacturer-report' THEN
        SELECT mf.manufacturer_id, mf.name AS manufacturer,
               totals.make_count, totals.model_count, totals.recall_count AS total_recall_count,
               m.make_name, vm.model_id, vm.model, vm.model_year,
               COUNT(DISTINCT r.recall_id) AS recall_count
        FROM MANUFACTURER mf
        JOIN (
            SELECT mf2.manufacturer_id,
                   COUNT(DISTINCT m2.make_id) AS make_count,
                   COUNT(DISTINCT vm2.model_id) AS model_count,
                   COUNT(DISTINCT r2.recall_id) AS recall_count
            FROM MANUFACTURER mf2
            LEFT JOIN MAKE m2 ON m2.manufacturer_id = mf2.manufacturer_id
            LEFT JOIN VEHICLE_MODEL vm2 ON vm2.make_id = m2.make_id
            LEFT JOIN RECALL_MODEL rm2 ON rm2.model_id = vm2.model_id
            LEFT JOIN RECALL r2 ON r2.recall_id = rm2.recall_id
                AND r2.report_date >= '2020-01-01'
            WHERE mf2.manufacturer_id = CAST(search_pattern AS UNSIGNED)
            GROUP BY mf2.manufacturer_id
        ) totals ON totals.manufacturer_id = mf.manufacturer_id
        LEFT JOIN MAKE m ON m.manufacturer_id = mf.manufacturer_id
        LEFT JOIN VEHICLE_MODEL vm ON vm.make_id = m.make_id
        LEFT JOIN RECALL_MODEL rm ON rm.model_id = vm.model_id
        LEFT JOIN RECALL r ON r.recall_id = rm.recall_id AND r.report_date >= '2020-01-01'
        WHERE mf.manufacturer_id = CAST(search_pattern AS UNSIGNED)
        GROUP BY mf.manufacturer_id, mf.name, totals.make_count, totals.model_count,
                 totals.recall_count, m.make_id, m.make_name, vm.model_id, vm.model, vm.model_year
        ORDER BY m.make_name, vm.model, vm.model_year DESC, vm.model_id;

    -- invalid input
    ELSE
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid report type';
    END IF;

END //

DELIMITER ;

-- Examples (replace 123 with an existing manufacturer ID):
-- CALL GetVehicleAnalytics('by-year', NULL);
-- CALL GetVehicleAnalytics('manufacturers', '%Toyota%');
-- CALL GetVehicleAnalytics('manufacturer-report', '123');
-- Report totals count distinct recalls reported since 2020, even when a recall
-- applies to multiple models. Each model row has its own distinct recall count.
