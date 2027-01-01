ALTER TABLE "scheduling_event_types" ADD COLUMN IF NOT EXISTS "company_required" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
INSERT INTO "scheduling_event_types" (
	"id", "title", "slug", "description", "duration_minutes", "location_type", "location_value",
	"timezone", "buffer_before_minutes", "buffer_after_minutes", "min_notice_minutes",
	"booking_window_days", "max_bookings_per_day", "collect_company", "company_required",
	"collect_notes", "active"
) VALUES (
	'sched_evt_adobe_intro',
	'Adobe Experience Cloud intro',
	'adobe-intro',
	'A 20-minute intro call with Avasara Lab about Adobe Experience Platform, Journey Optimizer, Real-Time CDP or Customer Journey Analytics support: contract specialists, implementation sprints or dedicated engineers.',
	20,
	'google_meet',
	'',
	'Asia/Kolkata',
	0,
	10,
	240,
	30,
	5,
	true,
	true,
	false,
	true
) ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
INSERT INTO "scheduling_availability" ("id", "event_type_id", "weekday", "start_time", "end_time") VALUES
	('sched_av_adobe_1', 'sched_evt_adobe_intro', 1, '13:00', '23:30'),
	('sched_av_adobe_2', 'sched_evt_adobe_intro', 2, '13:00', '23:30'),
	('sched_av_adobe_3', 'sched_evt_adobe_intro', 3, '13:00', '23:30'),
	('sched_av_adobe_4', 'sched_evt_adobe_intro', 4, '13:00', '23:30'),
	('sched_av_adobe_5', 'sched_evt_adobe_intro', 5, '13:00', '23:30')
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
INSERT INTO "scheduling_questions" ("id", "event_type_id", "label", "required", "sort_order") VALUES
	('sched_q_adobe_role', 'sched_evt_adobe_intro', 'Role or project', false, 0)
ON CONFLICT ("id") DO NOTHING;
