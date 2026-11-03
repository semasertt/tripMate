CREATE TYPE "public"."gender" AS ENUM('woman', 'man', 'non_binary', 'prefer_not_to_say');--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "travel_styles" "travel_style"[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "gender" "gender";--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "instagram" text;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "whatsapp" text;