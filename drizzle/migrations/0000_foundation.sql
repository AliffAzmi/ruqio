CREATE SCHEMA "auth";
--> statement-breakpoint
CREATE SCHEMA "app";
--> statement-breakpoint
CREATE SCHEMA "billing";
--> statement-breakpoint
CREATE SCHEMA "ops";
--> statement-breakpoint
CREATE TABLE "auth"."account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth"."rate_limit" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "rate_limit_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "auth"."session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "auth"."two_factor" (
	"id" text PRIMARY KEY NOT NULL,
	"secret" text NOT NULL,
	"backup_codes" text NOT NULL,
	"user_id" text NOT NULL,
	"verified" boolean DEFAULT true,
	"failed_verification_count" integer DEFAULT 0,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "auth"."user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"two_factor_enabled" boolean DEFAULT false,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "auth"."verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."child" (
	"family_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"nickname" text NOT NULL,
	"age_band" text NOT NULL,
	"avatar_id" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "child_family_id_id_pk" PRIMARY KEY("family_id","id"),
	CONSTRAINT "child_age_band" CHECK ("app"."child"."age_band" IN ('4-5','6-9','10-12')),
	CONSTRAINT "child_status" CHECK ("app"."child"."status" IN ('active','archived','restricted')),
	CONSTRAINT "child_nickname_length" CHECK (length("app"."child"."nickname") BETWEEN 1 AND 80)
);
--> statement-breakpoint
CREATE TABLE "app"."child_preference" (
	"family_id" uuid NOT NULL,
	"child_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"reading_mode" text NOT NULL,
	"sound" text DEFAULT 'off' NOT NULL,
	"motion" text DEFAULT 'system' NOT NULL,
	CONSTRAINT "child_preference_family_id_child_id_pk" PRIMARY KEY("family_id","child_id"),
	CONSTRAINT "child_reading_mode" CHECK ("app"."child_preference"."reading_mode" IN ('icons','simple','full'))
);
--> statement-breakpoint
CREATE TABLE "ops"."consumer_receipt" (
	"consumer" text NOT NULL,
	"event_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "consumer_receipt_consumer_event_id_pk" PRIMARY KEY("consumer","event_id")
);
--> statement-breakpoint
CREATE TABLE "app"."family" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"owner_parent_id" text NOT NULL,
	"owner_role" text DEFAULT 'owner' NOT NULL,
	"timezone" text NOT NULL,
	"locale" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "family_owner_role" CHECK ("app"."family"."owner_role" = 'owner')
);
--> statement-breakpoint
CREATE TABLE "billing"."family_access" (
	"family_id" uuid PRIMARY KEY NOT NULL,
	"policy_version" integer DEFAULT 1 NOT NULL,
	"plan" text DEFAULT 'free' NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "foundation_free_only" CHECK ("billing"."family_access"."plan" = 'free')
);
--> statement-breakpoint
CREATE TABLE "ops"."idempotency_record" (
	"family_id" uuid NOT NULL,
	"parent_id" text NOT NULL,
	"operation" text NOT NULL,
	"key" text NOT NULL,
	"hash" text NOT NULL,
	"result" jsonb NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "idempotency_record_family_id_parent_id_operation_key_pk" PRIMARY KEY("family_id","parent_id","operation","key")
);
--> statement-breakpoint
CREATE TABLE "app"."mascot_state" (
	"family_id" uuid NOT NULL,
	"child_id" uuid NOT NULL,
	"lifetime_count" bigint DEFAULT 0 NOT NULL,
	"stage" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "mascot_state_family_id_child_id_pk" PRIMARY KEY("family_id","child_id"),
	CONSTRAINT "mascot_nonnegative" CHECK ("app"."mascot_state"."lifetime_count" >= 0 AND "app"."mascot_state"."stage" BETWEEN 0 AND 7)
);
--> statement-breakpoint
CREATE TABLE "app"."family_membership" (
	"family_id" uuid NOT NULL,
	"parent_id" text NOT NULL,
	"role" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "family_membership_family_id_parent_id_pk" PRIMARY KEY("family_id","parent_id"),
	CONSTRAINT "membership_one_family" UNIQUE("parent_id"),
	CONSTRAINT "membership_owner_reference" UNIQUE("family_id","parent_id","role"),
	CONSTRAINT "membership_role" CHECK ("app"."family_membership"."role" IN ('owner', 'co_parent'))
);
--> statement-breakpoint
CREATE TABLE "ops"."outbox_event" (
	"id" uuid PRIMARY KEY NOT NULL,
	"family_id" uuid NOT NULL,
	"type" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."wallet" (
	"family_id" uuid NOT NULL,
	"child_id" uuid NOT NULL,
	"balance" bigint DEFAULT 0 NOT NULL,
	"reserved" bigint DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "wallet_family_id_child_id_pk" PRIMARY KEY("family_id","child_id"),
	CONSTRAINT "wallet_nonnegative" CHECK ("app"."wallet"."balance" >= "app"."wallet"."reserved" AND "app"."wallet"."reserved" >= 0)
);
--> statement-breakpoint
ALTER TABLE "auth"."account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."two_factor" ADD CONSTRAINT "two_factor_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."child" ADD CONSTRAINT "child_family_id_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "app"."family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."child_preference" ADD CONSTRAINT "child_preference_family_id_child_id_child_family_id_id_fk" FOREIGN KEY ("family_id","child_id") REFERENCES "app"."child"("family_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."consumer_receipt" ADD CONSTRAINT "consumer_receipt_event_id_outbox_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "ops"."outbox_event"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing"."family_access" ADD CONSTRAINT "family_access_family_id_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "app"."family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."idempotency_record" ADD CONSTRAINT "idempotency_record_family_id_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "app"."family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."mascot_state" ADD CONSTRAINT "mascot_state_family_id_child_id_child_family_id_id_fk" FOREIGN KEY ("family_id","child_id") REFERENCES "app"."child"("family_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."family_membership" ADD CONSTRAINT "family_membership_family_id_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "app"."family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."outbox_event" ADD CONSTRAINT "outbox_event_family_id_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "app"."family"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."wallet" ADD CONSTRAINT "wallet_family_id_child_id_child_family_id_id_fk" FOREIGN KEY ("family_id","child_id") REFERENCES "app"."child"("family_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "auth"."account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "auth"."session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "twoFactor_secret_idx" ON "auth"."two_factor" USING btree ("secret");--> statement-breakpoint
CREATE INDEX "twoFactor_userId_idx" ON "auth"."two_factor" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "auth"."verification" USING btree ("identifier");