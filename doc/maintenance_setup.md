# Maintenance CRUD setup

The homepage links to `/maintenance`. It supports listing, adding, editing, and deleting maintenance for existing saved vehicles with parameterized SQL through `mysql2`.

## Required MySQL step

Connect to the existing `autoinsight` database using your team's normal connection method. Run the contents of `database/maintenance_setup.sql` (from a MySQL CLI opened at the repo root, use `SOURCE database/maintenance_setup.sql;`). This enables automatic maintenance IDs without deleting existing records. Do not rerun `schema.sql` on the existing database.

The database application account needs SELECT on VEHICLE, VEHICLE_MODEL, MAKE, COMPONENT, and MAINTENANCE, plus INSERT, UPDATE, DELETE on MAINTENANCE. Run the ALTER with an account allowed to change the schema.

## If there are no saved vehicles

Inspect existing IDs:

```sql
SELECT model_id, model, model_year FROM VEHICLE_MODEL LIMIT 10;
SELECT user_id, username FROM `USER` LIMIT 10;
SELECT vehicle_id FROM VEHICLE ORDER BY vehicle_id;
```

Choose an unused vehicle ID and a real model ID. The following is a template: replace the angle-bracket placeholders before executing it. If you have an existing user, use that ID in place of NULL; the current schema permits NULL for an unassigned owner.

```sql
INSERT INTO VEHICLE (vehicle_id, model_id, created_by_user_id, vin)
VALUES (<unused_vehicle_id>, <existing_model_id>, NULL, NULL);
```

Components are optional, so this workflow does not require seeding COMPONENT or USER. New maintenance copies the selected vehicle's `created_by_user_id`. This is a shared prototype without authentication or per-user access control; selecting a vehicle does not authenticate its owner.

## Run and verify

Configure the existing DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME variables in `autoinsight/.env.local` using your normal database connection; keep credentials out of Git. From `autoinsight`, run `npm run dev`, open `/maintenance`, and select a saved vehicle.

1. Add a service with mileage, date, and description. Refresh and verify it persists.
2. Edit it, save, and refresh to confirm the update.
3. Cancel a delete confirmation and verify the record remains; then confirm deletion and refresh.
4. Switch between vehicles and verify their histories are separate.
5. Confirm negative mileage, missing descriptions, and invalid dates are rejected.

Optional database verification:

```sql
SELECT * FROM MAINTENANCE ORDER BY maintenance_id DESC LIMIT 10;
```

This implements basic CRUD only. The rubric's advanced transaction, trigger, and stored procedure still need a separate implementation; the CRUD statements do not satisfy those requirements by themselves.
