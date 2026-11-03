CREATE TYPE "public"."application_status" AS ENUM('pending', 'accepted', 'rejected', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."booking_status" AS ENUM('idea', 'reserved', 'booked');--> statement-breakpoint
CREATE TYPE "public"."budget_style" AS ENUM('low', 'balanced', 'comfort');--> statement-breakpoint
CREATE TYPE "public"."date_mode" AS ENUM('exact', 'flexible');--> statement-breakpoint
CREATE TYPE "public"."duration_window" AS ENUM('day_trip', 'weekend', 'short', 'long');--> statement-breakpoint
CREATE TYPE "public"."expense_category" AS ENUM('transport', 'accommodation', 'activities_food', 'other');--> statement-breakpoint
CREATE TYPE "public"."group_preference" AS ENUM('everyone', 'women_only', 'men_only');--> statement-breakpoint
CREATE TYPE "public"."member_role" AS ENUM('host', 'member');--> statement-breakpoint
CREATE TYPE "public"."transport_mode" AS ENUM('bus', 'train', 'flight', 'car', 'ferry', 'other');--> statement-breakpoint
CREATE TYPE "public"."travel_style" AS ENUM('budget_traveler', 'culture_museums', 'food_street_eats', 'flea_markets_vintage', 'nightlife', 'nature_walk', 'photography');--> statement-breakpoint
CREATE TYPE "public"."trip_status" AS ENUM('planning', 'confirmed', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."trip_visibility" AS ENUM('public', 'private');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "accommodation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"name" text NOT NULL,
	"address" text,
	"check_in_at" timestamp with time zone,
	"check_out_at" timestamp with time zone,
	"room_info" text,
	"cost" numeric(10, 2),
	"booking_status" "booking_status" DEFAULT 'idea' NOT NULL,
	"image_key" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"day_index" integer NOT NULL,
	"start_time" time,
	"estimated_cost" numeric(10, 2),
	"is_done" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "checklist_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"label" text NOT NULL,
	"is_done" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "expense" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"paid_by_id" text NOT NULL,
	"category" "expense_category" NOT NULL,
	"description" text,
	"amount" numeric(10, 2) NOT NULL,
	"spent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"university" text,
	"home_city" text,
	"country" text,
	"bio" text,
	"student_verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transport" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"mode" "transport_mode" NOT NULL,
	"title" text NOT NULL,
	"from_place" text NOT NULL,
	"to_place" text NOT NULL,
	"depart_at" timestamp with time zone,
	"arrive_at" timestamp with time zone,
	"cost" numeric(10, 2),
	"booking_status" "booking_status" DEFAULT 'idea' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trip" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"host_id" text NOT NULL,
	"visibility" "trip_visibility" NOT NULL,
	"status" "trip_status" DEFAULT 'planning' NOT NULL,
	"title" text NOT NULL,
	"destination" text NOT NULL,
	"departure_city" text NOT NULL,
	"cover_image_key" text,
	"date_mode" date_mode NOT NULL,
	"start_date" date,
	"end_date" date,
	"target_month" text,
	"duration_window" "duration_window",
	"budget_style" "budget_style" NOT NULL,
	"budget_target" numeric(10, 2),
	"currency" text DEFAULT 'EUR' NOT NULL,
	"travel_styles" "travel_style"[] DEFAULT '{}' NOT NULL,
	"buddies_wanted_min" integer,
	"buddies_wanted_max" integer,
	"group_preference" "group_preference" DEFAULT 'everyone' NOT NULL,
	"vibe_description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trip_application" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"applicant_id" text NOT NULL,
	"status" "application_status" DEFAULT 'pending' NOT NULL,
	"message" text,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trip_member" (
	"trip_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"role" "member_role" DEFAULT 'member' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trip_member_trip_id_user_id_pk" PRIMARY KEY("trip_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accommodation" ADD CONSTRAINT "accommodation_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity" ADD CONSTRAINT "activity_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "checklist_item" ADD CONSTRAINT "checklist_item_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_paid_by_id_user_id_fk" FOREIGN KEY ("paid_by_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile" ADD CONSTRAINT "profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transport" ADD CONSTRAINT "transport_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip" ADD CONSTRAINT "trip_host_id_user_id_fk" FOREIGN KEY ("host_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_application" ADD CONSTRAINT "trip_application_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_application" ADD CONSTRAINT "trip_application_applicant_id_user_id_fk" FOREIGN KEY ("applicant_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_member" ADD CONSTRAINT "trip_member_trip_id_trip_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trip"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_member" ADD CONSTRAINT "trip_member_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_user_id_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "accommodation_trip_id_idx" ON "accommodation" USING btree ("trip_id");--> statement-breakpoint
CREATE INDEX "activity_trip_id_idx" ON "activity" USING btree ("trip_id","day_index","sort_order");--> statement-breakpoint
CREATE INDEX "checklist_item_trip_id_idx" ON "checklist_item" USING btree ("trip_id");--> statement-breakpoint
CREATE INDEX "expense_trip_id_idx" ON "expense" USING btree ("trip_id");--> statement-breakpoint
CREATE INDEX "transport_trip_id_idx" ON "transport" USING btree ("trip_id");--> statement-breakpoint
CREATE INDEX "trip_host_id_idx" ON "trip" USING btree ("host_id");--> statement-breakpoint
CREATE INDEX "trip_discovery_idx" ON "trip" USING btree ("visibility","status","start_date");--> statement-breakpoint
CREATE UNIQUE INDEX "trip_application_trip_applicant_uq" ON "trip_application" USING btree ("trip_id","applicant_id");--> statement-breakpoint
CREATE INDEX "trip_application_applicant_id_idx" ON "trip_application" USING btree ("applicant_id");--> statement-breakpoint
CREATE INDEX "trip_member_user_id_idx" ON "trip_member" USING btree ("user_id");