-- AutoInsight relational schema for MySQL 8.0
-- Run against the autoinsight database.
USE autoinsight;

CREATE TABLE MANUFACTURER (
    manufacturer_id INT PRIMARY KEY,
    name VARCHAR(150)
);

CREATE TABLE MAKE (
    make_id INT PRIMARY KEY,
    manufacturer_id INT,
    make_name VARCHAR(100),
    FOREIGN KEY (manufacturer_id) REFERENCES MANUFACTURER(manufacturer_id)
);

CREATE TABLE VEHICLE_MODEL (
    model_id INT PRIMARY KEY,
    make_id INT,
    model VARCHAR(150),
    model_year INT,
    vehicle_type VARCHAR(50),
    FOREIGN KEY (make_id) REFERENCES MAKE(make_id)
);

CREATE TABLE `USER` (
    user_id INT PRIMARY KEY,
    username VARCHAR(100),
    email VARCHAR(255),
    created_at DATETIME
);

CREATE TABLE VEHICLE (
    vehicle_id INT PRIMARY KEY,
    model_id INT,
    created_by_user_id INT,
    vin VARCHAR(17),
    FOREIGN KEY (model_id) REFERENCES VEHICLE_MODEL(model_id),
    FOREIGN KEY (created_by_user_id) REFERENCES `USER`(user_id)
);

CREATE TABLE COMPONENT (
    component_id INT PRIMARY KEY,
    component_name VARCHAR(150),
    component_category VARCHAR(150)
);

CREATE TABLE RECALL (
    recall_id INT PRIMARY KEY,
    campaign_number VARCHAR(50),
    report_date DATE,
    summary TEXT,
    remedy TEXT
);

CREATE TABLE RECALL_MODEL (
    recall_id INT,
    model_id INT,
    PRIMARY KEY (recall_id, model_id),
    FOREIGN KEY (recall_id) REFERENCES RECALL(recall_id),
    FOREIGN KEY (model_id) REFERENCES VEHICLE_MODEL(model_id)
);

CREATE TABLE RECALL_COMPONENT (
    recall_id INT,
    component_id INT,
    PRIMARY KEY (recall_id, component_id),
    FOREIGN KEY (recall_id) REFERENCES RECALL(recall_id),
    FOREIGN KEY (component_id) REFERENCES COMPONENT(component_id)
);

CREATE TABLE COMPLAINT (
    odi_number INT PRIMARY KEY,
    model_id INT,
    source_vin VARCHAR(17),
    date_complaint_filed DATE,
    date_of_incident DATE,
    crash BOOLEAN,
    fire BOOLEAN,
    number_of_injuries INT,
    number_of_deaths INT,
    summary TEXT,
    FOREIGN KEY (model_id) REFERENCES VEHICLE_MODEL(model_id)
);

CREATE TABLE COMPLAINT_COMPONENT (
    odi_number INT,
    component_id INT,
    PRIMARY KEY (odi_number, component_id),
    FOREIGN KEY (odi_number) REFERENCES COMPLAINT(odi_number),
    FOREIGN KEY (component_id) REFERENCES COMPONENT(component_id)
);

CREATE TABLE MAINTENANCE (
    maintenance_id INT PRIMARY KEY,
    vehicle_id INT,
    component_id INT,
    created_by_user_id INT,
    mileage INT,
    maintenance_date DATE,
    description TEXT,
    FOREIGN KEY (vehicle_id) REFERENCES VEHICLE(vehicle_id),
    FOREIGN KEY (component_id) REFERENCES COMPONENT(component_id),
    FOREIGN KEY (created_by_user_id) REFERENCES `USER`(user_id)
);

CREATE TABLE MILEAGE_HISTORY (
    mileage_id INT PRIMARY KEY,
    vehicle_id INT,
    created_by_user_id INT,
    mileage INT,
    recorded_date DATE,
    FOREIGN KEY (vehicle_id) REFERENCES VEHICLE(vehicle_id),
    FOREIGN KEY (created_by_user_id) REFERENCES `USER`(user_id)
);
