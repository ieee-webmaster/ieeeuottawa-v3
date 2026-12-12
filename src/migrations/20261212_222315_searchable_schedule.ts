import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-vercel-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_schedule_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_schedule_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_schedule_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_schedule_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_hero_intro_layout" AS ENUM('classic', 'split', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_schedule_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_schedule_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_schedule_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_schedule_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_version_hero_intro_layout" AS ENUM('classic', 'split', 'band');
  ALTER TYPE "public"."enum_pages_blocks_events_feed_period" ADD VALUE 'automatic' BEFORE 'past';
  ALTER TYPE "public"."enum_pages_blocks_events_feed_variant" ADD VALUE 'posters';
  ALTER TYPE "public"."enum__pages_v_blocks_events_feed_period" ADD VALUE 'automatic' BEFORE 'past';
  ALTER TYPE "public"."enum__pages_v_blocks_events_feed_variant" ADD VALUE 'posters';
  CREATE TABLE "pages_blocks_schedule_sessions" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "day" varchar,
    "time" varchar,
    "title" varchar,
    "room" varchar,
    "speaker" varchar
  );

  CREATE TABLE "pages_blocks_schedule" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "description" varchar,
    "location" varchar,
    "theme" "enum_pages_blocks_schedule_theme" DEFAULT 'default',
    "section_width" "enum_pages_blocks_schedule_section_width" DEFAULT 'standard',
    "spacing" "enum_pages_blocks_schedule_spacing" DEFAULT 'standard',
    "texture" "enum_pages_blocks_schedule_texture" DEFAULT 'none',
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_schedule_sessions" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "day" varchar,
    "time" varchar,
    "title" varchar,
    "room" varchar,
    "speaker" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_schedule" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "description" varchar,
    "location" varchar,
    "theme" "enum__pages_v_blocks_schedule_theme" DEFAULT 'default',
    "section_width" "enum__pages_v_blocks_schedule_section_width" DEFAULT 'standard',
    "spacing" "enum__pages_v_blocks_schedule_spacing" DEFAULT 'standard',
    "texture" "enum__pages_v_blocks_schedule_texture" DEFAULT 'none',
    "_uuid" varchar,
    "block_name" varchar
  );

  ALTER TABLE "pages" ADD COLUMN "hero_intro_layout" "enum_pages_hero_intro_layout" DEFAULT 'classic';
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_intro_layout" "enum__pages_v_version_hero_intro_layout" DEFAULT 'classic';
  ALTER TABLE "pages_blocks_schedule_sessions" ADD CONSTRAINT "pages_blocks_schedule_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_schedule" ADD CONSTRAINT "pages_blocks_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_schedule_sessions" ADD CONSTRAINT "_pages_v_blocks_schedule_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_schedule" ADD CONSTRAINT "_pages_v_blocks_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_schedule_sessions_order_idx" ON "pages_blocks_schedule_sessions" USING btree ("_order");
  CREATE INDEX "pages_blocks_schedule_sessions_parent_id_idx" ON "pages_blocks_schedule_sessions" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_schedule_sessions_locale_idx" ON "pages_blocks_schedule_sessions" USING btree ("_locale");
  CREATE INDEX "pages_blocks_schedule_order_idx" ON "pages_blocks_schedule" USING btree ("_order");
  CREATE INDEX "pages_blocks_schedule_parent_id_idx" ON "pages_blocks_schedule" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_schedule_path_idx" ON "pages_blocks_schedule" USING btree ("_path");
  CREATE INDEX "pages_blocks_schedule_locale_idx" ON "pages_blocks_schedule" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_schedule_sessions_order_idx" ON "_pages_v_blocks_schedule_sessions" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_schedule_sessions_parent_id_idx" ON "_pages_v_blocks_schedule_sessions" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_schedule_sessions_locale_idx" ON "_pages_v_blocks_schedule_sessions" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_schedule_order_idx" ON "_pages_v_blocks_schedule" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_schedule_parent_id_idx" ON "_pages_v_blocks_schedule" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_schedule_path_idx" ON "_pages_v_blocks_schedule" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_schedule_locale_idx" ON "_pages_v_blocks_schedule" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_schedule_sessions" CASCADE;
  DROP TABLE "pages_blocks_schedule" CASCADE;
  DROP TABLE "_pages_v_blocks_schedule_sessions" CASCADE;
  DROP TABLE "_pages_v_blocks_schedule" CASCADE;
  UPDATE "pages_blocks_events_feed" SET "period" = 'upcoming' WHERE "period" = 'automatic';
  UPDATE "pages_blocks_events_feed" SET "variant" = 'list' WHERE "variant" = 'posters';
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "period" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "period" SET DEFAULT 'upcoming'::text;
  DROP TYPE "public"."enum_pages_blocks_events_feed_period";
  CREATE TYPE "public"."enum_pages_blocks_events_feed_period" AS ENUM('upcoming', 'past');
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "period" SET DEFAULT 'upcoming'::"public"."enum_pages_blocks_events_feed_period";
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "period" SET DATA TYPE "public"."enum_pages_blocks_events_feed_period" USING "period"::"public"."enum_pages_blocks_events_feed_period";
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "variant" SET DEFAULT 'list'::text;
  DROP TYPE "public"."enum_pages_blocks_events_feed_variant";
  CREATE TYPE "public"."enum_pages_blocks_events_feed_variant" AS ENUM('list', 'feature');
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "variant" SET DEFAULT 'list'::"public"."enum_pages_blocks_events_feed_variant";
  ALTER TABLE "pages_blocks_events_feed" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_blocks_events_feed_variant" USING "variant"::"public"."enum_pages_blocks_events_feed_variant";
  UPDATE "_pages_v_blocks_events_feed" SET "period" = 'upcoming' WHERE "period" = 'automatic';
  UPDATE "_pages_v_blocks_events_feed" SET "variant" = 'list' WHERE "variant" = 'posters';
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "period" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "period" SET DEFAULT 'upcoming'::text;
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_period";
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_period" AS ENUM('upcoming', 'past');
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "period" SET DEFAULT 'upcoming'::"public"."enum__pages_v_blocks_events_feed_period";
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "period" SET DATA TYPE "public"."enum__pages_v_blocks_events_feed_period" USING "period"::"public"."enum__pages_v_blocks_events_feed_period";
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "variant" SET DEFAULT 'list'::text;
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_variant";
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_variant" AS ENUM('list', 'feature');
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "variant" SET DEFAULT 'list'::"public"."enum__pages_v_blocks_events_feed_variant";
  ALTER TABLE "_pages_v_blocks_events_feed" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_blocks_events_feed_variant" USING "variant"::"public"."enum__pages_v_blocks_events_feed_variant";
  ALTER TABLE "pages" DROP COLUMN "hero_intro_layout";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_intro_layout";
  DROP TYPE "public"."enum_pages_blocks_schedule_theme";
  DROP TYPE "public"."enum_pages_blocks_schedule_section_width";
  DROP TYPE "public"."enum_pages_blocks_schedule_spacing";
  DROP TYPE "public"."enum_pages_blocks_schedule_texture";
  DROP TYPE "public"."enum_pages_hero_intro_layout";
  DROP TYPE "public"."enum__pages_v_blocks_schedule_theme";
  DROP TYPE "public"."enum__pages_v_blocks_schedule_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_schedule_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_schedule_texture";
  DROP TYPE "public"."enum__pages_v_version_hero_intro_layout";`)
}
