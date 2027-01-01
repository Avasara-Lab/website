CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
CREATE TABLE "scheduling_event_types" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"duration_minutes" integer NOT NULL,
	"location_type" text NOT NULL,
	"location_value" text DEFAULT '' NOT NULL,
	"timezone" text DEFAULT 'Asia/Kolkata' NOT NULL,
	"buffer_before_minutes" integer DEFAULT 0 NOT NULL,
	"buffer_after_minutes" integer DEFAULT 0 NOT NULL,
	"min_notice_minutes" integer DEFAULT 0 NOT NULL,
	"booking_window_days" integer DEFAULT 30 NOT NULL,
	"max_bookings_per_day" integer,
	"collect_company" boolean DEFAULT true NOT NULL,
	"collect_notes" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "scheduling_event_types_slug_idx" ON "scheduling_event_types" USING btree ("slug");
--> statement-breakpoint
CREATE TABLE "scheduling_availability" (
	"id" text PRIMARY KEY NOT NULL,
	"event_type_id" text NOT NULL,
	"weekday" integer NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "scheduling_availability_event_idx" ON "scheduling_availability" USING btree ("event_type_id");
--> statement-breakpoint
ALTER TABLE "scheduling_availability" ADD CONSTRAINT "scheduling_availability_event_type_id_scheduling_event_types_id_fk" FOREIGN KEY ("event_type_id") REFERENCES "public"."scheduling_event_types"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE TABLE "scheduling_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"event_type_id" text NOT NULL,
	"label" text NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX "scheduling_questions_event_idx" ON "scheduling_questions" USING btree ("event_type_id");
--> statement-breakpoint
ALTER TABLE "scheduling_questions" ADD CONSTRAINT "scheduling_questions_event_type_id_scheduling_event_types_id_fk" FOREIGN KEY ("event_type_id") REFERENCES "public"."scheduling_event_types"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE TABLE "scheduling_bookings" (
	"id" text PRIMARY KEY NOT NULL,
	"event_type_id" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"occupied_start" timestamp with time zone NOT NULL,
	"occupied_end" timestamp with time zone NOT NULL,
	"invitee_name" text NOT NULL,
	"invitee_email" text NOT NULL,
	"invitee_company" text DEFAULT '' NOT NULL,
	"invitee_notes" text DEFAULT '' NOT NULL,
	"invitee_timezone" text DEFAULT 'UTC' NOT NULL,
	"answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'confirmed' NOT NULL,
	"location_type" text NOT NULL,
	"location_value" text DEFAULT '' NOT NULL,
	"google_event_id" text,
	"cancel_token_hash" text NOT NULL,
	"reschedule_token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"cancelled_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "scheduling_bookings_event_idx" ON "scheduling_bookings" USING btree ("event_type_id","starts_at");
--> statement-breakpoint
CREATE INDEX "scheduling_bookings_status_idx" ON "scheduling_bookings" USING btree ("status","starts_at");
--> statement-breakpoint
CREATE UNIQUE INDEX "scheduling_bookings_cancel_token_idx" ON "scheduling_bookings" USING btree ("cancel_token_hash");
--> statement-breakpoint
CREATE UNIQUE INDEX "scheduling_bookings_reschedule_token_idx" ON "scheduling_bookings" USING btree ("reschedule_token_hash");
--> statement-breakpoint
ALTER TABLE "scheduling_bookings" ADD CONSTRAINT "scheduling_bookings_event_type_id_scheduling_event_types_id_fk" FOREIGN KEY ("event_type_id") REFERENCES "public"."scheduling_event_types"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "scheduling_bookings" ADD CONSTRAINT "scheduling_bookings_no_overlap" EXCLUDE USING gist (
	tstzrange("occupied_start", "occupied_end", '[)') WITH &&
) WHERE ("status" = 'confirmed');
--> statement-breakpoint
ALTER TABLE "scheduling_event_types" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "scheduling_availability" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "scheduling_questions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "scheduling_bookings" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
INSERT INTO "scheduling_event_types" (
	"id", "title", "slug", "description", "duration_minutes", "location_type", "location_value",
	"timezone", "buffer_before_minutes", "buffer_after_minutes", "min_notice_minutes",
	"booking_window_days", "max_bookings_per_day", "collect_company", "collect_notes", "active"
) VALUES (
	'sched_evt_orderdesk_demo',
	'OrderDesk demo',
	'orderdesk-demo',
	'A 15-minute walkthrough of Avasara OrderDesk for independent US and UK wholesale distributors.',
	15,
	'google_meet',
	'',
	'Asia/Kolkata',
	0,
	30,
	240,
	30,
	NULL,
	true,
	true,
	true
) ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
INSERT INTO "scheduling_availability" ("id", "event_type_id", "weekday", "start_time", "end_time") VALUES
	('sched_av_orderdesk_1', 'sched_evt_orderdesk_demo', 1, '19:00', '01:00'),
	('sched_av_orderdesk_2', 'sched_evt_orderdesk_demo', 2, '19:00', '01:00'),
	('sched_av_orderdesk_3', 'sched_evt_orderdesk_demo', 3, '19:00', '01:00'),
	('sched_av_orderdesk_4', 'sched_evt_orderdesk_demo', 4, '19:00', '01:00'),
	('sched_av_orderdesk_5', 'sched_evt_orderdesk_demo', 5, '19:00', '01:00')
ON CONFLICT ("id") DO NOTHING;
