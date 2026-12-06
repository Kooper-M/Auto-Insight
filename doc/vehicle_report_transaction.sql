-- Vehicle report transaction used by GET /api/garage/[id]/report.
-- Execute all statements on one connection, binding the same vehicle ID to
-- each ? placeholder. This is an application template, not a mysql CLI script.
-- The caller must roll back and stop if the first SELECT returns no rows, or
-- if any statement fails. Commit only after both report queries succeed.
-- The tables must use a transactional engine such as InnoDB.

SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
START TRANSACTION;

SELECT vehicle_id FROM VEHICLE WHERE vehicle_id = ?;

SELECT c.component_id, c.component_name, COUNT(DISTINCT r.recall_id) AS recall_count
FROM VEHICLE v
JOIN RECALL_MODEL rm ON rm.model_id = v.model_id
JOIN RECALL r ON r.recall_id = rm.recall_id
JOIN RECALL_COMPONENT rc ON rc.recall_id = r.recall_id
JOIN COMPONENT c ON c.component_id = rc.component_id
WHERE v.vehicle_id = ?
GROUP BY c.component_id, c.component_name
ORDER BY recall_count DESC, c.component_name, c.component_id;

SELECT c.component_id, c.component_name, COUNT(m.maintenance_id) AS service_count,
       DATE_FORMAT(MAX(m.maintenance_date), '%Y-%m-%d') AS latest_service_date
FROM VEHICLE v
JOIN MAINTENANCE m ON m.vehicle_id = v.vehicle_id
LEFT JOIN COMPONENT c ON c.component_id = m.component_id
WHERE v.vehicle_id = ?
GROUP BY c.component_id, c.component_name
ORDER BY service_count DESC, c.component_name, c.component_id;

COMMIT;
-- On a missing vehicle or any error, execute ROLLBACK instead of continuing.
