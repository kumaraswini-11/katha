-- Database-per-service with least-privilege credentials (repo rule 3).
-- auth-service owns auth_db; its user can touch nothing else.
CREATE DATABASE auth_db;
CREATE USER auth_service WITH PASSWORD 'auth_service_dev_only';
GRANT CONNECT ON DATABASE auth_db TO auth_service;
-- CREATE at database level so the drizzle migrator can create its journal schema.
-- Still least-privilege: the user owns nothing outside auth_db.
GRANT CREATE ON DATABASE auth_db TO auth_service;
\c auth_db
GRANT USAGE, CREATE ON SCHEMA public TO auth_service;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO auth_service;
