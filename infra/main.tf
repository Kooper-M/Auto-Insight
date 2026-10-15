terraform {
  required_providers {
    google = { source = "hashicorp/google", version = "~> 6.0" }
    random = { source = "hashicorp/random", version = "~> 3.0" }
  }
  backend "gcs" {
    bucket = "team023-cs411-tfstate"
    prefix = "terraform/state"
  }
}

provider "google" {
  project = "team023-cs411"
  region  = "us-central1"
}

resource "random_password" "db" {
  length  = 24
  special = false
}

resource "google_sql_database_instance" "main" {
  name                = "team023-db"
  database_version    = "MYSQL_8_0"
  region              = "us-central1"
  deletion_protection = true

  settings {
    tier                        = "db-f1-micro"
    edition                     = "ENTERPRISE"
    deletion_protection_enabled = true

    backup_configuration {
      enabled            = true
      binary_log_enabled = true
      start_time         = "08:00"
    }
  }
}

resource "google_sql_database" "app" {
  name     = "autoinsight"
  instance = google_sql_database_instance.main.name
}

resource "google_sql_user" "app" {
  name     = "app"
  instance = google_sql_database_instance.main.name
  password = random_password.db.result
}

output "db_connection_name" {
  value = google_sql_database_instance.main.connection_name
}

output "db_password" {
  value     = random_password.db.result
  sensitive = true
}
