# PT1 Stage 3

## Database implementation is worth 10% and is graded as follows:

### +4% for implementing the database tables locally or on GCP, you should provide a screenshot of the connection (i.e. showing your terminal/command-line information)

![Database evidence image9.png](images/image9.png)

### +4% for providing the DDL commands for your tables. (-0.5% for each mistake)

COMPLETE - Added to github

### +2% for inserting at least 1000 rows in the tables. (You should do a count query to show this, -1% for each missing table)

![Database evidence image5.png](images/image5.png)

## Advanced Queries

### Query 1) Top 15 Vehicle Models by Recall Count Since 2020

This query identifies the top 15 vehicle models with the highest number of recalls reported since 2020. It groups recalls by vehicle make, model, and year, allowing comparisons of recall frequency across different vehicles.

![Database evidence image17.png](images/image17.png)

#### Query 1 — Baseline EXPLAIN ANALYZE (No Additional Indexes)

![Database evidence image12.png](images/image12.png)

#### Design A

```sql
CREATE INDEX idx_q1_date
ON RECALL(report_date);
```

![Database evidence image1.png](images/image1.png)

#### Design B

```sql
CREATE INDEX idx_q1_make_cover
ON MAKE(make_name, make_id);
```

![Database evidence image2.png](images/image2.png)

#### Design C

```sql
CREATE INDEX idx_q1_date
ON RECALL(report_date);
CREATE INDEX idx_q1_make_cover
ON MAKE(make_name, make_id);
```

![Database evidence image11.png](images/image11.png)

Analysis: Indexing the recall report date allowed MySQL to use a range scan instead of a full table scan, improving how recent recalls were retrieved. The additional index on MAKE provided little benefit because MySQL continued using primary-key lookups. Overall, the query still required grouping and sorting to identify the most frequently recalled models.

### Query 2) Top 15 Manufacturers by Vehicle Model Count

This query identifies the top 15 manufacturers based on the number of vehicle-model records in the database. It also counts the number of distinct makes associated with each manufacturer, allowing comparisons across manufacturers.

![Database evidence image16.png](images/image16.png)

#### Query 2 — Baseline EXPLAIN ANALYZE (No Additional Indexes)

![Database evidence image3.png](images/image3.png)

#### Design A

```sql
CREATE INDEX idx_q2_model_make
ON VEHICLE_MODEL(model_id, make_id);
```

![Database evidence image4.png](images/image4.png)

#### Design B

```sql
CREATE INDEX idx_q2_manufacturer_make
ON MAKE(manufacturer_id, make_id);
```

![Database evidence image14.png](images/image14.png)

#### Design C

```sql
CREATE INDEX idx_q2_model_make
ON VEHICLE_MODEL(model_id, make_id);
CREATE INDEX idx_q2_manufacturer_make
ON MAKE(manufacturer_id, make_id);
```

![Database evidence image10.png](images/image10.png)

Analysis: The experimental indexes produced execution times similar to the baseline after repeated testing. MySQL used the new manufacturer-to-make index but did not use the additional vehicle-model index, since existing indexes already supported the joins efficiently. All configurations processed approximately 49,112 joined rows, suggesting that the additional indexes offered limited improvement.

### Query 3) Recall Statistics by Vehicle Model Year Since 2020

This query summarizes recall statistics by vehicle model year for recalls reported since 2020. It calculates the number of distinct recalls, vehicle models, and makes associated with each year, allowing comparisons of recall activity across different model years.

![Database evidence image15.png](images/image15.png)

#### Query 3— Baseline EXPLAIN ANALYZE (No Additional Indexes)

![Database evidence image6.png](images/image6.png)

#### Design A

```sql
CREATE INDEX idx_q3_date
ON RECALL(report_date);
```

![Database evidence image8.png](images/image8.png)

#### Design B

```sql
CREATE INDEX idx_q3_year_make
ON VEHICLE_MODEL(model_year, make_id);
```

![Database evidence image13.png](images/image13.png)

#### Design C

```sql
CREATE INDEX idx_q3_date
ON RECALL(report_date);
CREATE INDEX idx_q3_year_make
ON VEHICLE_MODEL(model_year, make_id);
```

![Database evidence image7.png](images/image7.png)

Analysis: The report-date index helped MySQL find the 6,840 recalls from 2020 onward more efficiently. However, the query still needed to process about 39,000 rows and perform sorting and grouping. Design C had the fastest execution time at 190 ms, but MySQL only used the report-date index, suggesting that the model-year index provided little additional benefit.
