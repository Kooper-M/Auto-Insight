# My Garage

Search on the homepage and click **Add to My Garage** next to a model. Open **My Garage** to see saved vehicles, including manually inserted vehicle #1. **Manage maintenance** opens the maintenance page with that specific vehicle selected. The maintenance selector reads VEHICLE directly, so newly saved vehicles appear when that page opens or refreshes.

## Required manual SQL

With the Cloud SQL proxy running, connect to MySQL and run:

```sql
USE autoinsight;
SET @garage_previous_fk_checks = @@SESSION.foreign_key_checks;
SET SESSION foreign_key_checks = 0;
ALTER TABLE VEHICLE
    MODIFY COLUMN vehicle_id INT NOT NULL AUTO_INCREMENT;
SET SESSION foreign_key_checks = @garage_previous_fk_checks;
SHOW CREATE TABLE VEHICLE;
```

Also saved in `database/garage_setup.sql`. This preserves existing IDs, records, and foreign keys; MySQL chooses the next ID above existing IDs. Foreign key checks are temporarily suspended only for this connection to permit the referenced column alteration (otherwise MySQL can return error 1833). Run these statements together in the same connection without inserting, updating, or deleting data in between. Restore the saved setting even if ALTER fails; restoring checks does not revalidate writes made while checks were disabled. Do not recreate the table. If vehicle_id already has AUTO_INCREMENT, no change is needed. The app account needs SELECT on VEHICLE, VEHICLE_MODEL, MAKE and INSERT on VEHICLE; use a schema-authorized account for ALTER.

The existing maintenance AUTO_INCREMENT setup is still required for adding maintenance records; no additional tables or complaint-data changes are involved. The application does not execute migrations automatically.

## Associations and scope

The application has no authentication. This is a shared garage, explicitly labeled on the page. New records use the selected model_id and NULL for the optional vin and created_by_user_id fields, consistent with the existing schema. The endpoint ignores client-supplied ownership fields; existing vehicle/user associations are untouched. Maintenance continues to copy the saved vehicle's owner when recording service. Add server-side authentication and ownership checks separately if private garages are needed.

Different individual vehicles can share a model, so model_id is not unique in VEHICLE. The button prevents repeat clicks during saving and stays disabled after a successful save while mounted. Searching again or reloading allows saving another individual vehicle of that model. VIN entry is outside this feature's scope. Garage deletion asks for confirmation and deletes the vehicle and its maintenance records in one transaction. Other linked records, such as mileage history, can prevent deletion; in that case the transaction rolls back and preserves the maintenance records. The app account needs DELETE privileges on VEHICLE and MAINTENANCE.

## Verification

1. Apply the SQL above and start the app with its existing database environment and proxy.
2. Search for a model using the existing homepage filters; click Add to My Garage once.
3. Open My Garage. Verify the model and a new vehicle ID appear, and vehicle #1 remains.
4. Refresh the garage to verify persistence.
5. Choose Manage maintenance on the new vehicle, add a maintenance record, and refresh to confirm the vehicle and record remain selected.
6. Verify the associations in SQL:

```sql
SELECT v.vehicle_id, v.model_id, v.created_by_user_id, v.vin,
       vm.model, vm.model_year
FROM VEHICLE v
LEFT JOIN VEHICLE_MODEL vm ON vm.model_id = v.model_id
ORDER BY v.vehicle_id DESC;
```

`POST /api/garage` accepts `{ "model_id": 6 }`, validates a positive SQL INT, and uses a parameterized INSERT ... SELECT from VEHICLE_MODEL. Invalid IDs return 400, missing models return 404, and database failures return an actionable error. `GET /api/garage` returns saved vehicles without caching.
