import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-vercel-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "docs_general_documents_locales" ALTER COLUMN "name" DROP NOT NULL;
    ALTER TABLE "docs_meeting_minutes_locales" ALTER COLUMN "name" DROP NOT NULL;
    ALTER TABLE "docs_other_documents_locales" ALTER COLUMN "name" DROP NOT NULL;

    ALTER TABLE "docs_general_documents_locales" ADD COLUMN "google_docs_url" varchar;
    ALTER TABLE "docs_meeting_minutes_locales" ADD COLUMN "google_docs_url" varchar;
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

    UPDATE "docs_meeting_minutes_locales" AS l
    SET "google_docs_url" = p."google_docs_url"
    FROM "docs_meeting_minutes" AS p
    WHERE l."_parent_id" = p."id" AND l."_locale" = 'en';

    INSERT INTO "docs_meeting_minutes_locales" ("_locale", "_parent_id", "google_docs_url")
    SELECT 'en', p."id", p."google_docs_url"
    FROM "docs_meeting_minutes" AS p
    WHERE p."google_docs_url" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "docs_meeting_minutes_locales" AS l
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
    ALTER TABLE "docs_meeting_minutes" DROP COLUMN "google_docs_url";
    ALTER TABLE "docs_other_documents" DROP COLUMN "google_docs_url";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "docs_general_documents" ADD COLUMN "google_docs_url" varchar;
    ALTER TABLE "docs_meeting_minutes" ADD COLUMN "google_docs_url" varchar;
    ALTER TABLE "docs_other_documents" ADD COLUMN "google_docs_url" varchar;

    UPDATE "docs_general_documents" AS p
    SET "google_docs_url" = COALESCE(
      (SELECT l."google_docs_url" FROM "docs_general_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
      (SELECT l."google_docs_url" FROM "docs_general_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."google_docs_url" IS NOT NULL LIMIT 1),
      ''
    );

    UPDATE "docs_meeting_minutes" AS p
    SET "google_docs_url" = COALESCE(
      (SELECT l."google_docs_url" FROM "docs_meeting_minutes_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
      (SELECT l."google_docs_url" FROM "docs_meeting_minutes_locales" AS l WHERE l."_parent_id" = p."id" AND l."google_docs_url" IS NOT NULL LIMIT 1),
      ''
    );

    UPDATE "docs_other_documents" AS p
    SET "google_docs_url" = COALESCE(
      (SELECT l."google_docs_url" FROM "docs_other_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en' LIMIT 1),
      (SELECT l."google_docs_url" FROM "docs_other_documents_locales" AS l WHERE l."_parent_id" = p."id" AND l."google_docs_url" IS NOT NULL LIMIT 1),
      ''
    );

    ALTER TABLE "docs_general_documents" ALTER COLUMN "google_docs_url" SET NOT NULL;
    ALTER TABLE "docs_meeting_minutes" ALTER COLUMN "google_docs_url" SET NOT NULL;
    ALTER TABLE "docs_other_documents" ALTER COLUMN "google_docs_url" SET NOT NULL;

    UPDATE "docs_general_documents_locales" SET "name" = '' WHERE "name" IS NULL;
    UPDATE "docs_meeting_minutes_locales" SET "name" = '' WHERE "name" IS NULL;
    UPDATE "docs_other_documents_locales" SET "name" = '' WHERE "name" IS NULL;

    ALTER TABLE "docs_general_documents_locales" ALTER COLUMN "name" SET NOT NULL;
    ALTER TABLE "docs_meeting_minutes_locales" ALTER COLUMN "name" SET NOT NULL;
    ALTER TABLE "docs_other_documents_locales" ALTER COLUMN "name" SET NOT NULL;

    ALTER TABLE "docs_general_documents_locales" DROP COLUMN "google_docs_url";
    ALTER TABLE "docs_meeting_minutes_locales" DROP COLUMN "google_docs_url";
    ALTER TABLE "docs_other_documents_locales" DROP COLUMN "google_docs_url";
  `)
}
