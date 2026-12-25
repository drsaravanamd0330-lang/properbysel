-- Draft only: review migration and auth strategy before execution.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE users(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE, password_hash text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE organisations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL);
CREATE TABLE organisation_members(org_id uuid REFERENCES organisations(id), user_id uuid REFERENCES users(id), PRIMARY KEY(org_id,user_id));
CREATE TABLE roles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text UNIQUE NOT NULL);
CREATE TABLE permissions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text UNIQUE NOT NULL);
CREATE TABLE role_permissions(role_id uuid REFERENCES roles(id), permission_id uuid REFERENCES permissions(id), PRIMARY KEY(role_id,permission_id));
CREATE TABLE user_roles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id), role_id uuid NOT NULL REFERENCES roles(id), org_id uuid REFERENCES organisations(id));
CREATE UNIQUE INDEX user_role_global ON user_roles(user_id,role_id) WHERE org_id IS NULL;
CREATE UNIQUE INDEX user_role_org ON user_roles(user_id,role_id,org_id) WHERE org_id IS NOT NULL;
CREATE TABLE property_categories(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE);
CREATE TABLE properties(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL REFERENCES users(id), org_id uuid REFERENCES organisations(id), category_id uuid NOT NULL REFERENCES property_categories(id), title text NOT NULL, description text, transaction_type text NOT NULL CHECK(transaction_type IN ('SELL','RENT','LEASE')), status text NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','SUBMITTED','CORRECTION','REJECTED','PUBLISHED','EXPIRED','CLOSED','ARCHIVED')), price_minor bigint CHECK(price_minor>=0), currency char(3) NOT NULL DEFAULT 'INR', area_m2 numeric(18,5) CHECK(area_m2>0), original_area numeric(18,5), original_unit text, updated_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz);
CREATE TABLE property_locations(property_id uuid PRIMARY KEY REFERENCES properties(id), city text NOT NULL, locality text, private_point geography(Point,4326), public_point geography(Point,4326));
CREATE INDEX public_geo_idx ON property_locations USING gist(public_point);
CREATE INDEX public_listing_idx ON properties(status,transaction_type,price_minor,updated_at);
CREATE TABLE property_status_history(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), property_id uuid NOT NULL REFERENCES properties(id), actor_id uuid REFERENCES users(id), status text NOT NULL, reason text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE property_images(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), property_id uuid NOT NULL REFERENCES properties(id), object_key text NOT NULL UNIQUE, scan_state text NOT NULL DEFAULT 'PENDING', position int NOT NULL DEFAULT 0);
CREATE TABLE saved_properties(user_id uuid REFERENCES users(id), property_id uuid REFERENCES properties(id), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,property_id));
CREATE TABLE leads(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), property_id uuid NOT NULL REFERENCES properties(id), buyer_id uuid NOT NULL REFERENCES users(id), message text NOT NULL, stage text NOT NULL DEFAULT 'NEW', consent_to_contact boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE audit_logs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid REFERENCES users(id), action text NOT NULL, resource_type text NOT NULL, resource_id uuid, created_at timestamptz NOT NULL DEFAULT now());
-- Add RLS or mandatory scoped repository queries and least-privilege DB roles before use; do not expose DB directly.
-- Remaining module tables are logical specification, not executable migration.
