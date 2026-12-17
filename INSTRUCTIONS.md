# Running AutoInsight

AutoInsight is a Next.js application backed by a MySQL database. These steps run the app locally.

## Requirements

- Node.js 20.9 or newer and npm
- Access to an AutoInsight MySQL 8 database containing the project schema and data
- The database host, port, username, password, and database name

The team's shared database requires authorization. Team members can find connection instructions in [infra/README.md](infra/README.md). The app needs a TCP connection to the database; if using Cloud SQL, follow your team's proxy and access setup.

## Configure the database connection

Create a file named `autoinsight/.env.local` with your database details:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=autoinsight
```

Replace the placeholders and host/port with the values for your database or local proxy. Keep this file private; do not commit credentials.

## Install and start

From the repository root, run:

```bash
cd autoinsight
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Press `Ctrl+C` in the terminal to stop the server.

## Database notes

The repository contains the schema and setup scripts in `database/`. An empty database alone will not provide the project's data: `populate.sql` expects a preloaded `staging_recalls` table and does not populate all relationships. Obtain a prepared database or dataset from the team to use the full features.

The manufacturer report requires the current `database/stored_procedure.sql` and permission for the app user to execute it. The garage and maintenance features also require the changes in `database/garage_setup.sql` and `database/maintenance_setup.sql`. Ask the database owner before running scripts against a shared database; these scripts modify its structure.

## Troubleshooting

- If database-backed pages report an error, check the values in `.env.local`, database permissions, and that the database or proxy is running and reachable. Restart the development server after changing environment variables.
- If searches return no results, verify that the database contains the relevant vehicle and recall data.
- If port 3000 is already in use, Next.js may offer another port; use the address printed in the terminal.
