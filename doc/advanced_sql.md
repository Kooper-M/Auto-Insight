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

## Vehicle analytics stored procedure

`GetVehicleAnalytics(report_type, search_pattern)` is defined in
`database/stored_procedure.sql`, with a copy and example calls in
`doc/stored_procedure.sql`. It has three report options:

- `manufacturers`: returns up to 15 manufacturers ranked by model count,
  including each manufacturer's ID, name, model count, and distinct make count.
  The second argument is an optional SQL `LIKE` pattern; pass `NULL` for all
  manufacturers. The home page search uses this option and links each result
  to its manufacturer report by ID.
- `manufacturer-report`: takes a manufacturer ID as the second argument and
  returns its makes and models, model years, and recall counts, along with
  manufacturer-wide make, model, and recall totals. The report API at
  `/api/analytics/manufacturers/[id]` calls this option; the page at
  `/manufacturers/[id]` displays the result and links models to their vehicle
  detail pages. Models without recalls are included.
- `by-year`: returns up to 15 model years with recall, model, and make counts.
  The `/api/analytics/by-year` endpoint uses this option; it is not currently
  displayed on the website.

Recall counts cover recalls reported since January 1, 2020. A manufacturer
total counts a recall only once even if it is associated with multiple models;
individual model counts can therefore add up to more than the total. These
are model-level associations, not a determination of VIN-specific applicability
or repair status.

To install or update the routine, connect to the `autoinsight` database as a
user allowed to manage routines and run `SOURCE database/stored_procedure.sql;`
from the repository root. The script drops and recreates the routine; verify
the application account still has `EXECUTE` permission afterward. The updated
procedure was installed in the configured database and all three options were
checked with that application account. To test manually, run:

```sql
CALL GetVehicleAnalytics('manufacturers', '%Toyota%');
-- Replace 123 with a manufacturer_id returned above.
CALL GetVehicleAnalytics('manufacturer-report', '123');
CALL GetVehicleAnalytics('by-year', NULL);
```

## Maintenance mileage trigger

`doc/trigger.sql` defines an `AFTER INSERT` trigger on `MAINTENANCE` that
records eligible mileage in `MILEAGE_HISTORY`, skipping a matching vehicle,
mileage, and date already present. The file also contains the required
`AUTO_INCREMENT` change for the mileage history ID. Check the database's
current trigger and schema before applying it.
