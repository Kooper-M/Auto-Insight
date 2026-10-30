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

batch = []
total_insertion_count = 0
# Dataset location in Google Cloud Shell
data_path = Path.home() / "autoinsight-data" / "FLAT_RCL_POST_2010.txt"

with open(data_path, "r", encoding="latin-1", newline="") as f:
    reader = csv.reader(f, delimiter="\t", quoting=csv.QUOTE_NONE)

    for i, row in enumerate(reader):
        batch.append(row)
        
        if len(batch) == 1000:
            cursor.executemany(query, batch)
            connection.commit()
            total_insertion_count += len(batch)
            batch.clear()
        
    if (batch):
        cursor.executemany(query, batch)
        connection.commit()
        total_insertion_count += len(batch)


print(f"Inserted {total_insertion_count} records")

cursor.close()
connection.close()