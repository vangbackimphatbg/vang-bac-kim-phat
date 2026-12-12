-- Kim Phat: PostgreSQL schema (metadata only; no user, customer or transaction rows).
-- Apply to a NEW, empty database; do not run against the active production database.
BEGIN;

CREATE TYPE "user_role" AS ENUM ('user', 'admin');

CREATE TABLE "login_attempts" (
    "id" serial NOT NULL,
    "email" character varying(255) NOT NULL,
    "attempted_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    "success" boolean DEFAULT false
);

CREATE TABLE "password_reset_codes" (
    "id" serial NOT NULL,
    "user_id" integer NOT NULL,
    "code_hash" text NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "attempts" integer NOT NULL DEFAULT 0,
    "used_at" timestamp with time zone,
    "created_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "sessions" (
    "id" text NOT NULL,
    "user_id" integer NOT NULL,
    "created_at" timestamp with time zone DEFAULT now(),
    "last_accessed" timestamp with time zone DEFAULT now(),
    "expires_at" timestamp with time zone NOT NULL
);

CREATE TABLE "shop_data" (
    "user_id" integer NOT NULL,
    "revision" integer NOT NULL DEFAULT 0,
    "payload" jsonb NOT NULL,
    "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "user_passwords" (
    "id" serial NOT NULL,
    "user_id" integer NOT NULL,
    "password_hash" text NOT NULL,
    "created_at" timestamp with time zone DEFAULT now()
);

CREATE TABLE "users" (
    "id" serial NOT NULL,
    "email" text NOT NULL,
    "display_name" text NOT NULL,
    "avatar_url" text,
    "role" user_role NOT NULL DEFAULT 'user'::user_role,
    "created_at" timestamp with time zone DEFAULT now(),
    "updated_at" timestamp with time zone DEFAULT now()
);

ALTER TABLE "login_attempts" ADD CONSTRAINT "login_attempts_pkey" PRIMARY KEY (id);
ALTER TABLE "password_reset_codes" ADD CONSTRAINT "password_reset_codes_pkey" PRIMARY KEY (id);
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_pkey" PRIMARY KEY (id);
ALTER TABLE "shop_data" ADD CONSTRAINT "shop_data_pkey" PRIMARY KEY (user_id);
ALTER TABLE "user_passwords" ADD CONSTRAINT "user_passwords_pkey" PRIMARY KEY (id);
ALTER TABLE "user_passwords" ADD CONSTRAINT "user_passwords_user_id_key" UNIQUE (user_id);
ALTER TABLE "users" ADD CONSTRAINT "users_email_key" UNIQUE (email);
ALTER TABLE "users" ADD CONSTRAINT "users_pkey" PRIMARY KEY (id);
ALTER TABLE "password_reset_codes" ADD CONSTRAINT "password_reset_codes_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE "shop_data" ADD CONSTRAINT "shop_data_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE "user_passwords" ADD CONSTRAINT "user_passwords_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

CREATE INDEX login_attempts_cleanup_idx ON public.login_attempts USING btree (attempted_at) WHERE (attempted_at IS NOT NULL);
CREATE INDEX login_attempts_email_fail_idx ON public.login_attempts USING btree (lower((email)::text), attempted_at DESC) WHERE (success = false);
CREATE INDEX password_reset_codes_user_idx ON public.password_reset_codes USING btree (user_id, created_at DESC);
CREATE INDEX idx_sessions_expires_at ON public.sessions USING btree (expires_at);
CREATE INDEX idx_sessions_user_id ON public.sessions USING btree (user_id);
CREATE INDEX idx_users_email ON public.users USING btree (email);
CREATE UNIQUE INDEX users_email_lower_key ON public.users USING btree (lower(email));

CREATE TABLE public.shop_backups (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    backup_key text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('daily', 'before_restore')),
    revision integer NOT NULL CHECK (revision > 0),
    payload jsonb NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    UNIQUE (user_id, backup_key)
);

CREATE INDEX shop_backups_user_created_idx ON public.shop_backups (user_id, created_at DESC, id DESC);

COMMIT;
