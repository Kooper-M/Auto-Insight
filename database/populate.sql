-- AutoInsight / CS 411: Populate normalized tables from NHTSA recalls staging data.
-- Assumes staging_recalls is loaded and the target tables are EMPTY.
-- Execute once against the autoinsight database, in this order.
-- NOTE: This file covers only the five INSERT statements supplied in the notes.
-- RECALL_MODEL, RECALL_COMPONENT, complaints, and user-managed tables are not included.

USE autoinsight;

-- 1. Manufacturers (staging col8)
INSERT INTO MANUFACTURER (manufacturer_id, name)
SELECT
    ROW_NUMBER() OVER (ORDER BY manufacturer_name),
    manufacturer_name
FROM (
    SELECT DISTINCT TRIM(col8) AS manufacturer_name
    FROM staging_recalls
    WHERE NULLIF(TRIM(col8), '') IS NOT NULL
) AS manufacturers;

-- 2. Makes (staging col3), associated with a manufacturer (staging col8)
-- A make_name may appear under more than one manufacturer.
INSERT INTO MAKE (make_id, manufacturer_id, make_name)
SELECT
    ROW_NUMBER() OVER (ORDER BY make_name, manufacturer_id),
    manufacturer_id,
    make_name
FROM (
    SELECT DISTINCT
        m.manufacturer_id,
        TRIM(s.col3) AS make_name
    FROM staging_recalls s
    JOIN MANUFACTURER m
        ON TRIM(s.col8) = m.name
    WHERE NULLIF(TRIM(s.col3), '') IS NOT NULL
) AS makes;

-- 3. Vehicle models (staging col4, col5); resolve makes by both name and manufacturer.
-- Unknown/sentinel model years (e.g. 9999) are preserved as in the original import.
INSERT INTO VEHICLE_MODEL (model_id, make_id, model, model_year)
SELECT
    ROW_NUMBER() OVER (ORDER BY make_id, model, model_year),
    make_id,
    model,
    model_year
FROM (
    SELECT DISTINCT
        m.make_id,
        TRIM(s.col4) AS model,
        CAST(NULLIF(TRIM(s.col5), '') AS UNSIGNED) AS model_year
    FROM staging_recalls s
    JOIN MANUFACTURER mf
        ON TRIM(s.col8) = mf.name
    JOIN MAKE m
        ON TRIM(s.col3) = m.make_name
       AND m.manufacturer_id = mf.manufacturer_id
    WHERE NULLIF(TRIM(s.col4), '') IS NOT NULL
      AND NULLIF(TRIM(s.col5), '') IS NOT NULL
) AS models;

-- 4. Components (staging col7); category is the first colon-separated segment.
INSERT INTO COMPONENT (component_id, component_name, component_category)
SELECT
    ROW_NUMBER() OVER (ORDER BY component_name),
    component_name,
    component_category
FROM (
    SELECT DISTINCT
        TRIM(s.col7) AS component_name,
        SUBSTRING_INDEX(TRIM(s.col7), ':', 1) AS component_category
    FROM staging_recalls s
    WHERE NULLIF(TRIM(s.col7), '') IS NOT NULL
) AS comp;

-- 5. Recalls (staging col2, col16, col20, col22), one row per campaign.
-- MAX() selects a nonempty summary/remedy per campaign; earlier conflict check
-- reportedly returned zero conflicting summaries/remedies.
INSERT INTO RECALL (recall_id, campaign_number, report_date, summary, remedy)
SELECT
    ROW_NUMBER() OVER (ORDER BY campaign_number),
    campaign_number,
    report_date,
    summary,
    remedy
FROM (
    SELECT
        TRIM(col2) AS campaign_number,
        MIN(STR_TO_DATE(NULLIF(TRIM(col16), ''), '%Y%m%d')) AS report_date,
        MAX(NULLIF(TRIM(col20), '')) AS summary,
        MAX(NULLIF(TRIM(col22), '')) AS remedy
    FROM staging_recalls
    WHERE NULLIF(TRIM(col2), '') IS NOT NULL
    GROUP BY TRIM(col2)
) AS recalls;
