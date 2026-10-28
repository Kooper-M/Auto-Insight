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

# Create SQL query with 29 placeholders
query = "INSERT INTO staging_recalls VALUES (" + ",".join(["%s"] * 29) + ")"

rows = []

# Dataset location in Google Cloud Shell
data_path = Path.home() / "autoinsight-data" / "FLAT_RCL_POST_2010.txt"

with open(data_path, "r", encoding="latin-1", newline="") as f:
    reader = csv.reader(f, delimiter="\t", quoting=csv.QUOTE_NONE)

    for i, row in enumerate(reader):
        if i == 100:
            break

        rows.append(row)

# Insert 100 records into MySQL
cursor.executemany(query, rows)

# Save changes
connection.commit()

print(f"Inserted {cursor.rowcount} records")

cursor.close()
connection.close()