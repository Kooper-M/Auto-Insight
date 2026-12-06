# **CS411 Project: Final Reflection Report**

Due Sunday. Each member writes their own section in their own words.

## **Project Overview**

Our application is a vehicle search and management database that allows users to access existing vehicle recall data from the National Highway Traffic Safety Administration (NHTSA). Users can search for vehicles, add vehicles to their personal garage, and manage maintenance records associated with their vehicles.

The application supports CRUD operations on maintenance records, allowing users to create, read, update, and delete their maintenance information. Additionally, keyword search allows users to locate relevant vehicle information without needing to directly interact with the database.

The application combines publicly available vehicle safety information with personalized maintenance tracking, allowing users to access relevant information about their vehicles within a single application.

**Transactions** were implemented in the garage feature when generating reports for a user's vehicle. The transaction retrieves existing vehicle recall information from the NHTSA dataset as well as maintenance records entered by the user. Using a transaction allows the related queries to retrieve information consistently, even when multiple users are interacting with the database.

**Triggers** were implemented to automatically update a vehicle's mileage history when a new maintenance record is added. It checks whether the mileage is valid and whether an identical mileage entry already exists for the same vehicle and date. If these conditions are met, the trigger inserts a new record into the MILEAGE\_HISTORY table. This allows users to track their vehicle's mileage over time without manually entering the same information twice. 

**Stored procedures** were implemented in the analytics feature to retrieve vehicle recall statistics by model year and rank manufacturers by their number of vehicle models. The procedure uses conditional statements to determine which query to execute based on user input. Both queries utilize multiple joins and aggregation through GROUP BY. This allows users to compare vehicle statistics and search for specific manufacturers while keeping the query logic within the database.

**Constraints** were implemented using primary keys, foreign keys, UNIQUE, and NOT NULL constraints throughout our database to maintain data integrity. These constraints ensure that records are uniquely identified, relationships between tables are valid, and duplicate or incomplete information is restricted. All constraints and advanced database features were implemented directly in SQL.

## **Changes from the Original Proposal**

### **Changes to Data Sources**

The original ER diagram included complaint-related entities because we wanted to incorporate the complaints dataset. However, we ultimately decided that this dataset was unnecessary for the implementation of our project and did not contribute significantly to the core functionality of the website. The NHTSA recalls dataset was kept as our primary data source, while the complaints dataset was staged but never integrated into the website.

### **Changes to Application Functionality**

Functionalities we did not initially plan on included the garage and analytics features. These were added to incorporate the trigger, transaction, and stored procedure requirements in ways that were relevant to our application. These features made the website more useful than simply providing a searchable database by allowing users to manage their own vehicles, track maintenance and mileage history, generate personalized vehicle reports, and compare vehicle recall and manufacturer statistics.

The final implementation shifted toward combining publicly available vehicle information with personalized vehicle management, rather than focusing solely on searching recall and complaint records.

### **Schema and Table Implementation Changes**

Our database schema was originally designed to accommodate the structure of the NHTSA recall and complaint datasets while reducing redundant information. Instead of storing all vehicle information in a single relation, we separated manufacturers, makes, vehicle models, components, recalls, and complaints into individual relations.

We also implemented junction tables, such as RECALL\_MODEL and RECALL\_COMPONENT, to represent many-to-many relationships. This allowed a single recall to be associated with multiple vehicle models or components without duplicating the entire recall record.

During implementation, we also modified the VEHICLE, MAINTENANCE, and MILEAGE\_HISTORY tables to automatically generate their primary key IDs. This was necessary to support the garage feature, maintenance CRUD operations, and automatic mileage history insertion through our trigger.

The normalized design was more suitable for our application because it reduced redundancy, maintained referential integrity, and allowed us to query relationships between vehicles, recalls, and components.

## **Application Usefulness and Limitations**

Our application achieved its goal of providing users with a centralized location to search for vehicle safety information and manage their personal vehicle maintenance records. Combining recall information with user-maintained records makes the application more useful than a database that only displays publicly available information.

However, one limitation of the application is that recall information associated with a vehicle model does not necessarily determine whether a specific vehicle is affected by a recall or whether that recall has already been addressed. Therefore, our application is better suited for identifying potential vehicle concerns and providing general vehicle information rather than confirming the exact recall status of an individual vehicle.

## 

## **Technical challenges**

Each member describes one technical challenge they faced, how they approached it and what they learned.

### **Cole (ashenspellbook)**

I set up the project’s cloud infrastructure: I provisioned the Cloud SQL (MySQL) instance with Terraform, enabled automatic backups and deletion protection. I also added the Google accounts of teammates for the project, distributed the database password to each teammate via direct message (never committed to the repo), and wrote the infra/ README for everyone, which covers setup for WSL and Mac (gcloud, MySQL client, Cloud SQL Auth Proxy), the connection command, and team rules such as taking a backup snapshot before risky changes. 

Technical challenges included provisioning the cloud instances, integrating Terraform with gcloud, and ensuring good security hygiene across instances for teammates. I haven’t had many challenges with Terraform because of my prior experience using it with AWS and Azure, but I had to teach my teammates Terraform and help everyone learn the new environment. I intentionally added backups and deletion protection because data loss was the failure I most wanted to rule out, based on case studies and personal experience. I also documented platform differences like MacBooks and WSL. The main lesson was that infrastructure as code only helps a team if everyone can use it: writing the README and teaching teammates mattered as much as the Terraform template itself, and rules like “all changes go through Terraform” kept the shared environment from drifting.

I also fixed front-end bugs like splitting the vehicle detail page into a server-side loader and a client-side tabs component. It’s so the tab state could live in a client component and silenced a React hydration warning caused by a browser extension.

### **Kooper Merrick (Kwoppers)**

A technical challenge I encountered was importing the NHTSA data into our MySQL database. At first, I thought SQL had a simpler import command for transferring CSV files, but I later learned that the process had more nuance because the raw data did not match our normalized schema.

I first staged the raw data into a staging table using a Python script that performed batch inserts. Once the data was imported, I used INSERT INTO ... SELECT statements to transfer the corresponding columns from the staging table into our normalized tables. I also had to consider the order in which tables were populated to avoid foreign key errors.

From this experience, I learned that importing large datasets requires planning around the database schema. I would recommend that future teams use staging tables, batch inserts, and test their import process on a smaller portion of the dataset before importing everything.

### **Alex Zhang (aelith)**

One technical challenge I encountered was connecting our frontend application to the MySQL database hosted on Google Cloud-- though the frontend was running successfully, the API requests initially returned errors because the application could not establish a database connection.

I solved this by configuring the Cloud SQL Auth Proxy, setting up the necessary authentication, and verifying the database connection settings in our environment variables, using backend error messages to separate connection issues from database authentication issues.

From this experience, I learned the importance of testing each component of an application independently when troubleshooting-- I would recommend that future teams establish and test their database connection early in development and document the setup process so that all team members can run the application locally, rather than addressing database integration issues later in frontend development. 

### **Zizheng Weng (Jerry)**

One technical challenge I faced was integrating the stored procedure into our existing API routes. Since a stored procedure returns results in a different format from a regular SQL query, I needed to change how the backend handles the returned data. I also needed to keep the existing manufacturer search functionality.

I approached this by modifying the two API routes and testing the stored procedure directly in Google Cloud SQL. I tested recall statistics by year, manufacturer rankings, and keyword search using Toyota. All three SQL tests passed.

From this experience, I learned how to create, deploy, and test stored procedures in MySQL. I would recommend that future teams test their SQL queries separately before integrating them into the application.

## **Division of labor**

To be written by the group. List who built which feature, who wrote the documentation, who recorded the video and who prepared the demo.

### **Kooper Merrick**

My main responsibilities throughout the project involved database implementation, data importing, and query development. I helped implement the database schema, developed Python scripts to import the NHTSA data, and normalized the raw data from staging tables into their corresponding relations. I also worked on query optimization by implementing different indexes and comparing their performance using EXPLAIN ANALYZE. During Stage 4, I worked on the transaction used to generate vehicle reports within the garage feature and contributed to the project documentation.

### **Alex Zhang**

My main responsibilities throughout the project involved query development, query optimization, and frontend and backend integration. I contributed to the development of the entire frontend, including the overall layout, vehicle search functionality, analytics displays, and integration between the user interface and backend API endpoints. I developed advanced SQL queries for vehicle recall and reliability analytics and integrated them into the application through API endpoints. I also helped implement different indexes and compare their performance using EXPLAIN ANALYZE. During Stage 4, I worked on the stored procedure and implemented the trigger that automatically records mileage history when maintenance records are added. I also contributed to testing database functionality through the frontend and documenting the advanced database features. 

### **Jerry Weng**

During Stage 4, my main responsibility was implementing the stored procedure for vehicle analytics. I developed a stored procedure that retrieves recall statistics by model year and ranks manufacturers by model count while supporting keyword search. I also updated both backend API routes to call the stored procedure, deployed it to Google Cloud SQL, and performed three database tests to verify its functionality. Additionally, I documented the stored procedure and submitted my changes through a GitHub pull request.

## **Future Work**

One potential improvement to our application would be to automate the process of retrieving updated recall information from the NHTSA and integrate the previously staged complaints dataset. This would allow users to access more comprehensive and up-to-date vehicle safety information.

Another improvement would be to incorporate VIN-specific recall information, allowing users to better determine whether a particular recall applies to their individual vehicle.

Additionally, while our application currently provides recall statistics by model year and manufacturer statistics, we could expand its analytical capabilities by identifying trends in vehicle complaints, common component failures over time, and maintenance history. This could provide users with more useful information when making decisions about vehicle maintenance or purchasing a vehicle.

