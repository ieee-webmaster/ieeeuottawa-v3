import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-vercel-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "docs_meeting_minutes" ADD COLUMN "name" varchar;
    ALTER TABLE "docs_meeting_minutes" ADD COLUMN "description" varchar;

    UPDATE "docs_meeting_minutes" AS p
    SET
      "name" = COALESCE(
        (SELECT l."name" FROM "docs_meeting_minutes_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
        (SELECT l."name" FROM "docs_meeting_minutes_locales" AS l WHERE l."_parent_id" = p."id" AND l."name" IS NOT NULL LIMIT 1),
        ''
      ),
      "description" = COALESCE(
        (SELECT l."description" FROM "docs_meeting_minutes_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
        (SELECT l."description" FROM "docs_meeting_minutes_locales" AS l WHERE l."_parent_id" = p."id" AND l."description" IS NOT NULL LIMIT 1)
      );

    ALTER TABLE "docs_meeting_minutes" ALTER COLUMN "name" SET NOT NULL;
    ALTER TABLE "docs_meeting_minutes_locales" DISABLE ROW LEVEL SECURITY;
    DROP TABLE "docs_meeting_minutes_locales" CASCADE;

    ALTER TABLE "docs_general_documents_locales" ALTER COLUMN "name" DROP NOT NULL;
    ALTER TABLE "docs_other_documents_locales" ALTER COLUMN "name" DROP NOT NULL;

    ALTER TABLE "docs_general_documents_locales" ADD COLUMN "google_docs_url" varchar;
    ALTER TABLE "docs_other_documents_locales" ADD COLUMN "google_docs_url" varchar;

    UPDATE "docs_general_documents_locales" AS l
    SET "google_docs_url" = p."google_docs_url"
    FROM "docs_general_documents" AS p
    WHERE l."_parent_id" = p."id" AND l."_locale" = 'en';

    INSERT INTO "docs_general_documents_locales" ("_locale", "_parent_id", "google_docs_url")
    SELECT 'en', p."id", p."google_docs_url"
    FROM "docs_general_documents" AS p
    WHERE p."google_docs_url" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "docs_general_documents_locales" AS l
        WHERE l."_parent_id" = p."id" AND l."_locale" = 'en'
      );

    UPDATE "docs_other_documents_locales" AS l
    SET "google_docs_url" = p."google_docs_url"
    FROM "docs_other_documents" AS p
    WHERE l."_parent_id" = p."id" AND l."_locale" = 'en';

    INSERT INTO "docs_other_documents_locales" ("_locale", "_parent_id", "google_docs_url")
    SELECT 'en', p."id", p."google_docs_url"
    FROM "docs_other_documents" AS p
    WHERE p."google_docs_url" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "docs_other_documents_locales" AS l
        WHERE l."_parent_id" = p."id" AND l."_locale" = 'en'
      );

    ALTER TABLE "docs_general_documents" DROP COLUMN "google_docs_url";
    ALTER TABLE "docs_other_documents" DROP COLUMN "google_docs_url";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "docs_meeting_minutes_locales" (
      "name" varchar NOT NULL,
      "description" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );

    ALTER TABLE "docs_meeting_minutes_locales" ADD CONSTRAINT "docs_meeting_minutes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."docs_meeting_minutes"("id") ON DELETE cascade ON UPDATE no action;
    CREATE UNIQUE INDEX "docs_meeting_minutes_locales_locale_parent_id_unique" ON "docs_meeting_minutes_locales" USING btree ("_locale","_parent_id");

    INSERT INTO "docs_meeting_minutes_locales" ("_locale", "_parent_id", "name", "description")
    SELECT 'en', p."id", p."name", p."description"
    FROM "docs_meeting_minutes" AS p;

    ALTER TABLE "docs_meeting_minutes" DROP COLUMN "name";
    ALTER TABLE "docs_meeting_minutes" DROP COLUMN "description";

    ALTER TABLE "docs_general_documents" ADD COLUMN "google_docs_url" varchar;
    ALTER TABLE "docs_other_documents" ADD COLUMN "google_docs_url" varchar;

    UPDATE "docs_general_documents" AS p
    SET "google_docs_url" = COALESCE(
      (SELECT l."google_docs_url" FROM "docs_general_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
      (SELECT l."google_docs_url" FROM "docs_general_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."google_docs_url" IS NOT NULL LIMIT 1),
      ''
    );

    UPDATE "docs_other_documents" AS p
    SET "google_docs_url" = COALESCE(
      (SELECT l."google_docs_url" FROM "docs_other_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
      (SELECT l."google_docs_url" FROM "docs_other_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."google_docs_url" IS NOT NULL LIMIT 1),
      ''
    );

    ALTER TABLE "docs_general_documents" ALTER COLUMN "google_docs_url" SET NOT NULL;
    ALTER TABLE "docs_other_documents" ALTER COLUMN "google_docs_url" SET NOT NULL;

    UPDATE "docs_general_documents_locales" SET "name" = '' WHERE "name" IS NULL;
    UPDATE "docs_other_documents_locales" SET "name" = '' WHERE "name" IS NULL;

    ALTER TABLE "docs_general_documents_locales" ALTER COLUMN "name" SET NOT NULL;
    ALTER TABLE "docs_other_documents_locales" ALTER COLUMN "name" SET NOT NULL;

    ALTER TABLE "docs_general_documents_locales" DROP COLUMN "google_docs_url";
    ALTER TABLE "docs_other_documents_locales" DROP COLUMN "google_docs_url";
  `)
}
