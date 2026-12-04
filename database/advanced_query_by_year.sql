
-- Advanced Query: Recall Statistics by Vehicle Model Year Since 2020

USE autoinsight;

SELECT vm.model_year,
       COUNT(DISTINCT r.recall_id) AS recall_count,
       COUNT(DISTINCT vm.model_id) AS model_count,
       COUNT(DISTINCT m.make_id) AS make_count
FROM MAKE m
JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
JOIN RECALL_MODEL rm ON vm.model_id = rm.model_id
JOIN RECALL r ON rm.recall_id = r.recall_id
WHERE r.report_date >= '2020-01-01' AND vm.model_year <> 9999
GROUP BY vm.model_year
ORDER BY vm.model_year DESC
LIMIT 15;
