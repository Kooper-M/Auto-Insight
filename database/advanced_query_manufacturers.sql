
-- Advanced Query: Top 15 Manufacturers by Vehicle Model Count

USE autoinsight;

SELECT mf.name AS manufacturer,
       COUNT(vm.model_id) AS model_count,
       COUNT(DISTINCT m.make_id) AS make_count
FROM MANUFACTURER mf
JOIN MAKE m ON mf.manufacturer_id = m.manufacturer_id
JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
GROUP BY mf.manufacturer_id, mf.name
ORDER BY model_count DESC
LIMIT 15;