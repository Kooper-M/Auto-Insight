import os
import csv
import mysql.connector
from dotenv import load_dotenv
from pathlib import Path

# Load .env from the same directory as this script
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

# Connect to Google Cloud SQL through the Auth Proxy
connection = mysql.connector.connect(
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", "3306")),
    user=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    database=os.getenv("DB_NAME")
)

cursor = connection.cursor()

# Create SQL query with 51 placeholders
query = "INSERT INTO staging_complaints VALUES (" + ",".join(["%s"] * 51) + ")"

batch = []
total_insertion_count = 0
# Dataset location in Google Cloud Shell
data_path = Path.home() / "autoinsight-data" / "FLAT_CMPL.txt"

with open(data_path, "r", encoding="latin-1", newline="") as f:
    reader = csv.reader(f, delimiter="\t", quoting=csv.QUOTE_NONE)

    for i, row in enumerate(reader):
        if len(row) != 51:
            raise ValueError(
                f"Row {i + 1} has {len(row)} columns instead of 51"
            )
        batch.append(row)
        
        if len(batch) == 1000:
            cursor.executemany(query, batch)
            connection.commit()
            total_insertion_count += len(batch)
            batch.clear()
            if total_insertion_count % 10000 == 0:
                print(f"Inserted {total_insertion_count:,} records", flush=True)
        
    if (batch):
        cursor.executemany(query, batch)
        connection.commit()
        total_insertion_count += len(batch)


print(f"Inserted {total_insertion_count} records")

cursor.close()
connection.close()