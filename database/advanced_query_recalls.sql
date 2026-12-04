
-- Advanced Query: Top 15 Vehicle Models by Recall Count Since 2020

USE autoinsight;

SELECT m.make_name, vm.model, vm.model_year,
       COUNT(*) AS recall_count
FROM MAKE m
JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
JOIN RECALL_MODEL rm ON vm.model_id = rm.model_id
JOIN RECALL r ON rm.recall_id = r.recall_id
WHERE r.report_date >= '2020-01-01'
GROUP BY m.make_name, vm.model, vm.model_year
ORDER BY recall_count DESC
LIMIT 15;
