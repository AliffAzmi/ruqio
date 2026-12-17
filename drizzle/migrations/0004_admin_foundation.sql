CREATE SCHEMA "audit";
--> statement-breakpoint
CREATE TABLE "audit"."admin_audit_event" (
	"id" uuid PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"action" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth"."admin_principal" (
	"parent_id" text PRIMARY KEY NOT NULL,
	"role" text NOT NULL,
	"active" integer DEFAULT 1 NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	CONSTRAINT "admin_role" CHECK ("auth"."admin_principal"."role" IN ('super','support','billing','content','operations')),
	CONSTRAINT "admin_active" CHECK ("auth"."admin_principal"."active" IN (0,1))
);
--> statement-breakpoint
CREATE TABLE "auth"."admin_session" (
	"id" uuid PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"parent_session_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_session_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "admin_session_max" CHECK ("auth"."admin_session"."expires_at" > "auth"."admin_session"."created_at" AND "auth"."admin_session"."expires_at" <= "auth"."admin_session"."created_at" + interval '8 hours')
);
--> statement-breakpoint
ALTER TABLE "auth"."admin_session" ADD CONSTRAINT "admin_session_parent_id_admin_principal_parent_id_fk" FOREIGN KEY ("parent_id") REFERENCES "auth"."admin_principal"("parent_id") ON DELETE no action ON UPDATE no action;