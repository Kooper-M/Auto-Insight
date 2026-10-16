# Team 023 shared database (Google Cloud SQL, MySQL)

Project: `team023-cs411` | Instance: `team023-db` | Database: `autoinsight` | User: `app`

The password is DM'd to you. Never commit it or paste it in a channel.

## One-time setup (WSL/Ubuntu or Mac)

1. Install the gcloud CLI.
   - Ubuntu/WSL: `sudo snap install google-cloud-cli --classic`
   - Mac: `brew install --cask google-cloud-sdk`
2. Install the MySQL client.
   - Ubuntu/WSL: `sudo apt install -y mysql-client`
   - Mac: `brew install mysql-client`
3. Install the Cloud SQL Auth Proxy v2 (Linux amd64 shown; other platforms:
   https://cloud.google.com/sql/docs/mysql/sql-proxy):

       curl -fL -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.14.3/cloud-sql-proxy.linux.amd64
       chmod +x cloud-sql-proxy
       sudo mv cloud-sql-proxy /usr/local/bin/

4. Log in with the Google account that was added to the project
   (add `--no-launch-browser` if you're on WSL):

       gcloud auth login
       gcloud auth application-default login
       gcloud config set project team023-cs411

## Connect

    gcloud sql connect team023-db --user=app

Enter the password when asked, then at the `mysql>` prompt:

    USE autoinsight;

Do not pass `--database` for MySQL; gcloud rejects it.

## Rules

- Don't change anything in the GCP console. Infrastructure is managed with
  Terraform in this folder. Ask Cole before running `terraform apply`.
- Take a snapshot before risky changes:
  `gcloud sql backups create --instance=team023-db`
- Keep secrets in a git-ignored `.env`, never in the repo.

## Troubleshooting

- "Cloud SQL Proxy couldn't be found in PATH": step 3 isn't done.
- Permission errors: make sure you logged in with the Google email Cole added.
- WSL "network is unreachable" errors: IPv6 problem; see Cole.