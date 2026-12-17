CREATE TABLE "ops"."realtime_event" (
	"sequence" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ops"."realtime_event_sequence_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"event_id" uuid NOT NULL,
	"family_id" uuid NOT NULL,
	"type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "realtime_once_per_outbox" UNIQUE("event_id")
);
--> statement-breakpoint
ALTER TABLE "ops"."realtime_event" ADD CONSTRAINT "realtime_event_event_id_outbox_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "ops"."outbox_event"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."realtime_event" ADD CONSTRAINT "realtime_event_family_id_family_id_fk" FOREIGN KEY ("family_id") REFERENCES "app"."family"("id") ON DELETE no action ON UPDATE no action;