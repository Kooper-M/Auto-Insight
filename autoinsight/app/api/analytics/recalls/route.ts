
import mysql from "mysql2/promise";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");

  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    const query = `
      SELECT m.make_name, vm.model, vm.model_year,
             COUNT(*) AS recall_count
      FROM MAKE m
      JOIN VEHICLE_MODEL vm ON m.make_id = vm.make_id
      JOIN RECALL_MODEL rm ON vm.model_id = rm.model_id
      JOIN RECALL r ON rm.recall_id = r.recall_id
      WHERE r.report_date >= '2020-01-01'
      ${year ? "AND vm.model_year = ?" : ""}
      GROUP BY m.make_name, vm.model, vm.model_year
      ORDER BY recall_count DESC
      LIMIT 15
    `;

    const [rows] = await connection.execute(query, year ? [year] : []);

    return Response.json(rows);
  } catch (error) {
  console.error("Recall analytics error:", error);
    return Response.json(
      { error: "Failed to fetch recall analytics" },
      { status: 500 },
    );
  } finally {
    if (connection) await connection.end();
  }
}
