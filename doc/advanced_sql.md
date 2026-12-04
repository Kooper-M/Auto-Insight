# Advanced database programs

## Vehicle report transaction

The My Garage report executes the following SQL on one pooled connection, binding the saved vehicle ID to each `?`. It checks that the vehicle exists, then returns model-level recall counts and that individual vehicle's maintenance counts. See `autoinsight/app/api/garage/[id]/report/route.ts` for error handling and frontend integration.

```sql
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
-- On an error or missing vehicle, ROLLBACK instead.
```

Each aggregate independently uses both multiple-relation joins and GROUP BY aggregation. The left join retains maintenance records with no specified component. An empty result means no matching records, not an error. The recall query only includes recalls linked to a component in the database; its counts are model-level, not a determination of VIN-specific applicability or repair status.

REPEATABLE READ gives the ordinary consistent reads a shared snapshot established by the first SELECT, so both report sections reflect the same database state even if records change while the report is generated. This assumes transactional InnoDB tables. The transaction-specific isolation setting applies only to the next transaction, avoiding a persistent change to the pooled session. On failure the application rolls back and releases the connection (or destroys it if rollback fails).

## Trigger and stored procedure

Not yet implemented; add their SQL and descriptions here when completed.
