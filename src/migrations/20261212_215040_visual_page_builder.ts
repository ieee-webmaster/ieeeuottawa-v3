import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-vercel-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_accordion_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_accordion_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_accordion_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_split_section_layout" AS ENUM('split', 'overlap');
  CREATE TYPE "public"."enum_pages_blocks_split_section_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_split_section_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_split_section_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_layout" AS ENUM('grid', 'lead');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_quick_links_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_quick_links_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_quick_links_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_quick_links_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_logo_grid_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_logo_grid_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_logo_grid_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_cta_band_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_cta_band_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_cta_band_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_gallery_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_gallery_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_gallery_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_gallery_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_events_feed_period" AS ENUM('upcoming', 'past');
  CREATE TYPE "public"."enum_pages_blocks_events_feed_variant" AS ENUM('list', 'feature');
  CREATE TYPE "public"."enum_pages_blocks_events_feed_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_events_feed_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_events_feed_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_events_feed_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_statistics_layout" AS ENUM('grid', 'rows');
  CREATE TYPE "public"."enum_pages_blocks_statistics_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_statistics_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_statistics_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_statistics_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_statistics_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_timeline_layout" AS ENUM('vertical', 'steps', 'schedule');
  CREATE TYPE "public"."enum_pages_blocks_timeline_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_timeline_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_timeline_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_timeline_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_timeline_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_layout" AS ENUM('grid', 'spotlight');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_items_surface" AS ENUM('ink', 'accent', 'paper');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_items_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_layout" AS ENUM('feature', 'pairs', 'equal');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum_pages_blocks_mosaic_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum_pages_palette" AS ENUM('ieee', 'iris', 'grape', 'blueprint', 'circuit', 'spectrum', 'tide', 'ember');
  CREATE TYPE "public"."enum_pages_headline_style" AS ENUM('standard', 'editorial', 'poster', 'mono');
  CREATE TYPE "public"."enum_pages_hero_composition" AS ENUM('classic', 'poster', 'cover');
  CREATE TYPE "public"."enum__pages_v_blocks_accordion_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_accordion_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_accordion_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_split_section_layout" AS ENUM('split', 'overlap');
  CREATE TYPE "public"."enum__pages_v_blocks_split_section_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_split_section_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_split_section_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_layout" AS ENUM('grid', 'lead');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_quick_links_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_quick_links_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_quick_links_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_quick_links_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_logo_grid_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_logo_grid_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_logo_grid_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_band_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_band_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_band_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_period" AS ENUM('upcoming', 'past');
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_variant" AS ENUM('list', 'feature');
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_events_feed_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_statistics_layout" AS ENUM('grid', 'rows');
  CREATE TYPE "public"."enum__pages_v_blocks_statistics_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_statistics_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_statistics_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_statistics_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_statistics_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_layout" AS ENUM('vertical', 'steps', 'schedule');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_layout" AS ENUM('grid', 'spotlight');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_items_surface" AS ENUM('ink', 'accent', 'paper');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_items_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_layout" AS ENUM('feature', 'pairs', 'equal');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_theme" AS ENUM('default', 'muted', 'accent', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_heading_layout" AS ENUM('left', 'center', 'split');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_section_width" AS ENUM('reading', 'standard', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_spacing" AS ENUM('compact', 'standard', 'generous');
  CREATE TYPE "public"."enum__pages_v_blocks_mosaic_texture" AS ENUM('none', 'dots', 'grid');
  CREATE TYPE "public"."enum__pages_v_version_palette" AS ENUM('ieee', 'iris', 'grape', 'blueprint', 'circuit', 'spectrum', 'tide', 'ember');
  CREATE TYPE "public"."enum__pages_v_version_headline_style" AS ENUM('standard', 'editorial', 'poster', 'mono');
  CREATE TYPE "public"."enum__pages_v_version_hero_composition" AS ENUM('classic', 'poster', 'cover');
  ALTER TYPE "public"."enum_pages_blocks_gallery_layout" ADD VALUE 'cinematic';
  ALTER TYPE "public"."enum__pages_v_blocks_gallery_layout" ADD VALUE 'cinematic';
  CREATE TABLE "pages_blocks_events_feed" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "team_id" integer,
    "period" "enum_pages_blocks_events_feed_period" DEFAULT 'upcoming',
    "limit" numeric DEFAULT 3,
    "variant" "enum_pages_blocks_events_feed_variant" DEFAULT 'list',
    "theme" "enum_pages_blocks_events_feed_theme" DEFAULT 'default',
    "section_width" "enum_pages_blocks_events_feed_section_width" DEFAULT 'standard',
    "spacing" "enum_pages_blocks_events_feed_spacing" DEFAULT 'standard',
    "texture" "enum_pages_blocks_events_feed_texture" DEFAULT 'none',
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_statistics_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "value" varchar,
    "label" varchar,
    "description" varchar
  );

  CREATE TABLE "pages_blocks_statistics" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum_pages_blocks_statistics_layout" DEFAULT 'grid',
    "theme" "enum_pages_blocks_statistics_theme" DEFAULT 'default',
    "heading_layout" "enum_pages_blocks_statistics_heading_layout" DEFAULT 'left',
    "section_width" "enum_pages_blocks_statistics_section_width" DEFAULT 'standard',
    "spacing" "enum_pages_blocks_statistics_spacing" DEFAULT 'standard',
    "texture" "enum_pages_blocks_statistics_texture" DEFAULT 'none',
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_timeline_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "date" varchar,
    "title" varchar,
    "description" varchar
  );

  CREATE TABLE "pages_blocks_timeline" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum_pages_blocks_timeline_layout" DEFAULT 'vertical',
    "theme" "enum_pages_blocks_timeline_theme" DEFAULT 'default',
    "heading_layout" "enum_pages_blocks_timeline_heading_layout" DEFAULT 'left',
    "section_width" "enum_pages_blocks_timeline_section_width" DEFAULT 'standard',
    "spacing" "enum_pages_blocks_timeline_spacing" DEFAULT 'standard',
    "texture" "enum_pages_blocks_timeline_texture" DEFAULT 'none',
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_testimonials_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "quote" varchar,
    "author" varchar,
    "role" varchar
  );

  CREATE TABLE "pages_blocks_testimonials" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum_pages_blocks_testimonials_layout" DEFAULT 'grid',
    "theme" "enum_pages_blocks_testimonials_theme" DEFAULT 'default',
    "heading_layout" "enum_pages_blocks_testimonials_heading_layout" DEFAULT 'left',
    "section_width" "enum_pages_blocks_testimonials_section_width" DEFAULT 'standard',
    "spacing" "enum_pages_blocks_testimonials_spacing" DEFAULT 'standard',
    "texture" "enum_pages_blocks_testimonials_texture" DEFAULT 'none',
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_mosaic_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "kicker" varchar,
    "title" varchar,
    "description" varchar,
    "surface" "enum_pages_blocks_mosaic_items_surface" DEFAULT 'ink',
    "media_id" integer,
    "enable_link" boolean,
    "link_type" "enum_pages_blocks_mosaic_items_link_type" DEFAULT 'reference',
    "link_new_tab" boolean,
    "link_url" varchar,
    "link_label" varchar
  );

  CREATE TABLE "pages_blocks_mosaic" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum_pages_blocks_mosaic_layout" DEFAULT 'feature',
    "theme" "enum_pages_blocks_mosaic_theme" DEFAULT 'default',
    "heading_layout" "enum_pages_blocks_mosaic_heading_layout" DEFAULT 'left',
    "section_width" "enum_pages_blocks_mosaic_section_width" DEFAULT 'standard',
    "spacing" "enum_pages_blocks_mosaic_spacing" DEFAULT 'standard',
    "texture" "enum_pages_blocks_mosaic_texture" DEFAULT 'none',
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_events_feed" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "team_id" integer,
    "period" "enum__pages_v_blocks_events_feed_period" DEFAULT 'upcoming',
    "limit" numeric DEFAULT 3,
    "variant" "enum__pages_v_blocks_events_feed_variant" DEFAULT 'list',
    "theme" "enum__pages_v_blocks_events_feed_theme" DEFAULT 'default',
    "section_width" "enum__pages_v_blocks_events_feed_section_width" DEFAULT 'standard',
    "spacing" "enum__pages_v_blocks_events_feed_spacing" DEFAULT 'standard',
    "texture" "enum__pages_v_blocks_events_feed_texture" DEFAULT 'none',
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_statistics_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "value" varchar,
    "label" varchar,
    "description" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_statistics" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum__pages_v_blocks_statistics_layout" DEFAULT 'grid',
    "theme" "enum__pages_v_blocks_statistics_theme" DEFAULT 'default',
    "heading_layout" "enum__pages_v_blocks_statistics_heading_layout" DEFAULT 'left',
    "section_width" "enum__pages_v_blocks_statistics_section_width" DEFAULT 'standard',
    "spacing" "enum__pages_v_blocks_statistics_spacing" DEFAULT 'standard',
    "texture" "enum__pages_v_blocks_statistics_texture" DEFAULT 'none',
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_timeline_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "date" varchar,
    "title" varchar,
    "description" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_timeline" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum__pages_v_blocks_timeline_layout" DEFAULT 'vertical',
    "theme" "enum__pages_v_blocks_timeline_theme" DEFAULT 'default',
    "heading_layout" "enum__pages_v_blocks_timeline_heading_layout" DEFAULT 'left',
    "section_width" "enum__pages_v_blocks_timeline_section_width" DEFAULT 'standard',
    "spacing" "enum__pages_v_blocks_timeline_spacing" DEFAULT 'standard',
    "texture" "enum__pages_v_blocks_timeline_texture" DEFAULT 'none',
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_testimonials_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "quote" varchar,
    "author" varchar,
    "role" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_testimonials" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum__pages_v_blocks_testimonials_layout" DEFAULT 'grid',
    "theme" "enum__pages_v_blocks_testimonials_theme" DEFAULT 'default',
    "heading_layout" "enum__pages_v_blocks_testimonials_heading_layout" DEFAULT 'left',
    "section_width" "enum__pages_v_blocks_testimonials_section_width" DEFAULT 'standard',
    "spacing" "enum__pages_v_blocks_testimonials_spacing" DEFAULT 'standard',
    "texture" "enum__pages_v_blocks_testimonials_texture" DEFAULT 'none',
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_mosaic_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "kicker" varchar,
    "title" varchar,
    "description" varchar,
    "surface" "enum__pages_v_blocks_mosaic_items_surface" DEFAULT 'ink',
    "media_id" integer,
    "enable_link" boolean,
    "link_type" "enum__pages_v_blocks_mosaic_items_link_type" DEFAULT 'reference',
    "link_new_tab" boolean,
    "link_url" varchar,
    "link_label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_mosaic" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "layout" "enum__pages_v_blocks_mosaic_layout" DEFAULT 'feature',
    "theme" "enum__pages_v_blocks_mosaic_theme" DEFAULT 'default',
    "heading_layout" "enum__pages_v_blocks_mosaic_heading_layout" DEFAULT 'left',
    "section_width" "enum__pages_v_blocks_mosaic_section_width" DEFAULT 'standard',
    "spacing" "enum__pages_v_blocks_mosaic_spacing" DEFAULT 'standard',
    "texture" "enum__pages_v_blocks_mosaic_texture" DEFAULT 'none',
    "_uuid" varchar,
    "block_name" varchar
  );

  ALTER TABLE "pages_blocks_accordion" ADD COLUMN "section_width" "enum_pages_blocks_accordion_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_accordion" ADD COLUMN "spacing" "enum_pages_blocks_accordion_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_accordion" ADD COLUMN "texture" "enum_pages_blocks_accordion_texture" DEFAULT 'none';
  ALTER TABLE "pages_blocks_split_section" ADD COLUMN "layout" "enum_pages_blocks_split_section_layout" DEFAULT 'split';
  ALTER TABLE "pages_blocks_split_section" ADD COLUMN "section_width" "enum_pages_blocks_split_section_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_split_section" ADD COLUMN "spacing" "enum_pages_blocks_split_section_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_split_section" ADD COLUMN "texture" "enum_pages_blocks_split_section_texture" DEFAULT 'none';
  ALTER TABLE "pages_blocks_card_grid" ADD COLUMN "layout" "enum_pages_blocks_card_grid_layout" DEFAULT 'grid';
  ALTER TABLE "pages_blocks_card_grid" ADD COLUMN "heading_layout" "enum_pages_blocks_card_grid_heading_layout" DEFAULT 'left';
  ALTER TABLE "pages_blocks_card_grid" ADD COLUMN "section_width" "enum_pages_blocks_card_grid_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_card_grid" ADD COLUMN "spacing" "enum_pages_blocks_card_grid_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_card_grid" ADD COLUMN "texture" "enum_pages_blocks_card_grid_texture" DEFAULT 'none';
  ALTER TABLE "pages_blocks_quick_links" ADD COLUMN "heading_layout" "enum_pages_blocks_quick_links_heading_layout" DEFAULT 'left';
  ALTER TABLE "pages_blocks_quick_links" ADD COLUMN "section_width" "enum_pages_blocks_quick_links_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_quick_links" ADD COLUMN "spacing" "enum_pages_blocks_quick_links_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_quick_links" ADD COLUMN "texture" "enum_pages_blocks_quick_links_texture" DEFAULT 'none';
  ALTER TABLE "pages_blocks_logo_grid" ADD COLUMN "section_width" "enum_pages_blocks_logo_grid_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_logo_grid" ADD COLUMN "spacing" "enum_pages_blocks_logo_grid_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_logo_grid" ADD COLUMN "texture" "enum_pages_blocks_logo_grid_texture" DEFAULT 'none';
  ALTER TABLE "pages_blocks_cta_band" ADD COLUMN "section_width" "enum_pages_blocks_cta_band_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_cta_band" ADD COLUMN "spacing" "enum_pages_blocks_cta_band_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_cta_band" ADD COLUMN "texture" "enum_pages_blocks_cta_band_texture" DEFAULT 'none';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "heading_layout" "enum_pages_blocks_gallery_heading_layout" DEFAULT 'left';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "section_width" "enum_pages_blocks_gallery_section_width" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "spacing" "enum_pages_blocks_gallery_spacing" DEFAULT 'standard';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "texture" "enum_pages_blocks_gallery_texture" DEFAULT 'none';
  ALTER TABLE "pages" ADD COLUMN "palette" "enum_pages_palette" DEFAULT 'ieee';
  ALTER TABLE "pages" ADD COLUMN "headline_style" "enum_pages_headline_style" DEFAULT 'standard';
  ALTER TABLE "pages" ADD COLUMN "hero_composition" "enum_pages_hero_composition" DEFAULT 'classic';
  ALTER TABLE "_pages_v_blocks_accordion" ADD COLUMN "section_width" "enum__pages_v_blocks_accordion_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_accordion" ADD COLUMN "spacing" "enum__pages_v_blocks_accordion_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_accordion" ADD COLUMN "texture" "enum__pages_v_blocks_accordion_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_split_section" ADD COLUMN "layout" "enum__pages_v_blocks_split_section_layout" DEFAULT 'split';
  ALTER TABLE "_pages_v_blocks_split_section" ADD COLUMN "section_width" "enum__pages_v_blocks_split_section_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_split_section" ADD COLUMN "spacing" "enum__pages_v_blocks_split_section_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_split_section" ADD COLUMN "texture" "enum__pages_v_blocks_split_section_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_card_grid" ADD COLUMN "layout" "enum__pages_v_blocks_card_grid_layout" DEFAULT 'grid';
  ALTER TABLE "_pages_v_blocks_card_grid" ADD COLUMN "heading_layout" "enum__pages_v_blocks_card_grid_heading_layout" DEFAULT 'left';
  ALTER TABLE "_pages_v_blocks_card_grid" ADD COLUMN "section_width" "enum__pages_v_blocks_card_grid_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_card_grid" ADD COLUMN "spacing" "enum__pages_v_blocks_card_grid_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_card_grid" ADD COLUMN "texture" "enum__pages_v_blocks_card_grid_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_quick_links" ADD COLUMN "heading_layout" "enum__pages_v_blocks_quick_links_heading_layout" DEFAULT 'left';
  ALTER TABLE "_pages_v_blocks_quick_links" ADD COLUMN "section_width" "enum__pages_v_blocks_quick_links_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_quick_links" ADD COLUMN "spacing" "enum__pages_v_blocks_quick_links_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_quick_links" ADD COLUMN "texture" "enum__pages_v_blocks_quick_links_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_logo_grid" ADD COLUMN "section_width" "enum__pages_v_blocks_logo_grid_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_logo_grid" ADD COLUMN "spacing" "enum__pages_v_blocks_logo_grid_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_logo_grid" ADD COLUMN "texture" "enum__pages_v_blocks_logo_grid_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_cta_band" ADD COLUMN "section_width" "enum__pages_v_blocks_cta_band_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_cta_band" ADD COLUMN "spacing" "enum__pages_v_blocks_cta_band_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_cta_band" ADD COLUMN "texture" "enum__pages_v_blocks_cta_band_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "heading_layout" "enum__pages_v_blocks_gallery_heading_layout" DEFAULT 'left';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "section_width" "enum__pages_v_blocks_gallery_section_width" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "spacing" "enum__pages_v_blocks_gallery_spacing" DEFAULT 'standard';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "texture" "enum__pages_v_blocks_gallery_texture" DEFAULT 'none';
  ALTER TABLE "_pages_v" ADD COLUMN "version_palette" "enum__pages_v_version_palette" DEFAULT 'ieee';
  ALTER TABLE "_pages_v" ADD COLUMN "version_headline_style" "enum__pages_v_version_headline_style" DEFAULT 'standard';
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_composition" "enum__pages_v_version_hero_composition" DEFAULT 'classic';
  ALTER TABLE "pages_blocks_events_feed" ADD CONSTRAINT "pages_blocks_events_feed_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_events_feed" ADD CONSTRAINT "pages_blocks_events_feed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_statistics_items" ADD CONSTRAINT "pages_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_statistics" ADD CONSTRAINT "pages_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_items" ADD CONSTRAINT "pages_blocks_timeline_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials_items" ADD CONSTRAINT "pages_blocks_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials" ADD CONSTRAINT "pages_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_mosaic_items" ADD CONSTRAINT "pages_blocks_mosaic_items_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_mosaic_items" ADD CONSTRAINT "pages_blocks_mosaic_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_mosaic"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_mosaic" ADD CONSTRAINT "pages_blocks_mosaic_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_events_feed" ADD CONSTRAINT "_pages_v_blocks_events_feed_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_events_feed" ADD CONSTRAINT "_pages_v_blocks_events_feed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_statistics_items" ADD CONSTRAINT "_pages_v_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_statistics" ADD CONSTRAINT "_pages_v_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_items" ADD CONSTRAINT "_pages_v_blocks_timeline_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_items" ADD CONSTRAINT "_pages_v_blocks_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials" ADD CONSTRAINT "_pages_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mosaic_items" ADD CONSTRAINT "_pages_v_blocks_mosaic_items_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mosaic_items" ADD CONSTRAINT "_pages_v_blocks_mosaic_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_mosaic"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mosaic" ADD CONSTRAINT "_pages_v_blocks_mosaic_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_events_feed_order_idx" ON "pages_blocks_events_feed" USING btree ("_order");
  CREATE INDEX "pages_blocks_events_feed_parent_id_idx" ON "pages_blocks_events_feed" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_events_feed_path_idx" ON "pages_blocks_events_feed" USING btree ("_path");
  CREATE INDEX "pages_blocks_events_feed_locale_idx" ON "pages_blocks_events_feed" USING btree ("_locale");
  CREATE INDEX "pages_blocks_events_feed_team_idx" ON "pages_blocks_events_feed" USING btree ("team_id");
  CREATE INDEX "pages_blocks_statistics_items_order_idx" ON "pages_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_statistics_items_parent_id_idx" ON "pages_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statistics_items_locale_idx" ON "pages_blocks_statistics_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_statistics_order_idx" ON "pages_blocks_statistics" USING btree ("_order");
  CREATE INDEX "pages_blocks_statistics_parent_id_idx" ON "pages_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statistics_path_idx" ON "pages_blocks_statistics" USING btree ("_path");
  CREATE INDEX "pages_blocks_statistics_locale_idx" ON "pages_blocks_statistics" USING btree ("_locale");
  CREATE INDEX "pages_blocks_timeline_items_order_idx" ON "pages_blocks_timeline_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_items_parent_id_idx" ON "pages_blocks_timeline_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_items_locale_idx" ON "pages_blocks_timeline_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_timeline_order_idx" ON "pages_blocks_timeline" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_parent_id_idx" ON "pages_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_path_idx" ON "pages_blocks_timeline" USING btree ("_path");
  CREATE INDEX "pages_blocks_timeline_locale_idx" ON "pages_blocks_timeline" USING btree ("_locale");
  CREATE INDEX "pages_blocks_testimonials_items_order_idx" ON "pages_blocks_testimonials_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_items_parent_id_idx" ON "pages_blocks_testimonials_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_items_locale_idx" ON "pages_blocks_testimonials_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_testimonials_order_idx" ON "pages_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_parent_id_idx" ON "pages_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_path_idx" ON "pages_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonials_locale_idx" ON "pages_blocks_testimonials" USING btree ("_locale");
  CREATE INDEX "pages_blocks_mosaic_items_order_idx" ON "pages_blocks_mosaic_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_mosaic_items_parent_id_idx" ON "pages_blocks_mosaic_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_mosaic_items_locale_idx" ON "pages_blocks_mosaic_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_mosaic_items_media_idx" ON "pages_blocks_mosaic_items" USING btree ("media_id");
  CREATE INDEX "pages_blocks_mosaic_order_idx" ON "pages_blocks_mosaic" USING btree ("_order");
  CREATE INDEX "pages_blocks_mosaic_parent_id_idx" ON "pages_blocks_mosaic" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_mosaic_path_idx" ON "pages_blocks_mosaic" USING btree ("_path");
  CREATE INDEX "pages_blocks_mosaic_locale_idx" ON "pages_blocks_mosaic" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_events_feed_order_idx" ON "_pages_v_blocks_events_feed" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_events_feed_parent_id_idx" ON "_pages_v_blocks_events_feed" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_events_feed_path_idx" ON "_pages_v_blocks_events_feed" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_events_feed_locale_idx" ON "_pages_v_blocks_events_feed" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_events_feed_team_idx" ON "_pages_v_blocks_events_feed" USING btree ("team_id");
  CREATE INDEX "_pages_v_blocks_statistics_items_order_idx" ON "_pages_v_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statistics_items_parent_id_idx" ON "_pages_v_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statistics_items_locale_idx" ON "_pages_v_blocks_statistics_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_statistics_order_idx" ON "_pages_v_blocks_statistics" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statistics_parent_id_idx" ON "_pages_v_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statistics_path_idx" ON "_pages_v_blocks_statistics" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_statistics_locale_idx" ON "_pages_v_blocks_statistics" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_timeline_items_order_idx" ON "_pages_v_blocks_timeline_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_items_parent_id_idx" ON "_pages_v_blocks_timeline_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_items_locale_idx" ON "_pages_v_blocks_timeline_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_timeline_order_idx" ON "_pages_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_parent_id_idx" ON "_pages_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_path_idx" ON "_pages_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_timeline_locale_idx" ON "_pages_v_blocks_timeline" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_testimonials_items_order_idx" ON "_pages_v_blocks_testimonials_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_items_parent_id_idx" ON "_pages_v_blocks_testimonials_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_items_locale_idx" ON "_pages_v_blocks_testimonials_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_testimonials_order_idx" ON "_pages_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_parent_id_idx" ON "_pages_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_path_idx" ON "_pages_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonials_locale_idx" ON "_pages_v_blocks_testimonials" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_mosaic_items_order_idx" ON "_pages_v_blocks_mosaic_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_mosaic_items_parent_id_idx" ON "_pages_v_blocks_mosaic_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_mosaic_items_locale_idx" ON "_pages_v_blocks_mosaic_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_mosaic_items_media_idx" ON "_pages_v_blocks_mosaic_items" USING btree ("media_id");
  CREATE INDEX "_pages_v_blocks_mosaic_order_idx" ON "_pages_v_blocks_mosaic" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_mosaic_parent_id_idx" ON "_pages_v_blocks_mosaic" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_mosaic_path_idx" ON "_pages_v_blocks_mosaic" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_mosaic_locale_idx" ON "_pages_v_blocks_mosaic" USING btree ("_locale");
  CREATE INDEX "events_date_idx" ON "events" USING btree ("date");
  CREATE INDEX "_events_v_version_version_date_idx" ON "_events_v" USING btree ("version_date");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_events_feed" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_timeline_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_testimonials_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_mosaic_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_mosaic" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_events_feed" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_timeline_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_testimonials_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_mosaic_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_mosaic" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_events_feed" CASCADE;
  DROP TABLE "pages_blocks_statistics_items" CASCADE;
  DROP TABLE "pages_blocks_statistics" CASCADE;
  DROP TABLE "pages_blocks_timeline_items" CASCADE;
  DROP TABLE "pages_blocks_timeline" CASCADE;
  DROP TABLE "pages_blocks_testimonials_items" CASCADE;
  DROP TABLE "pages_blocks_testimonials" CASCADE;
  DROP TABLE "pages_blocks_mosaic_items" CASCADE;
  DROP TABLE "pages_blocks_mosaic" CASCADE;
  DROP TABLE "_pages_v_blocks_events_feed" CASCADE;
  DROP TABLE "_pages_v_blocks_statistics_items" CASCADE;
  DROP TABLE "_pages_v_blocks_statistics" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_items" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials_items" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials" CASCADE;
  DROP TABLE "_pages_v_blocks_mosaic_items" CASCADE;
  DROP TABLE "_pages_v_blocks_mosaic" CASCADE;
  UPDATE "pages_blocks_gallery" SET "layout" = 'grid' WHERE "layout" = 'cinematic';
  UPDATE "_pages_v_blocks_gallery" SET "layout" = 'grid' WHERE "layout" = 'cinematic';
  ALTER TABLE "pages_blocks_gallery" ALTER COLUMN "layout" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_gallery" ALTER COLUMN "layout" SET DEFAULT 'grid'::text;
  DROP TYPE "public"."enum_pages_blocks_gallery_layout";
  CREATE TYPE "public"."enum_pages_blocks_gallery_layout" AS ENUM('grid', 'featureMix');
  ALTER TABLE "pages_blocks_gallery" ALTER COLUMN "layout" SET DEFAULT 'grid'::"public"."enum_pages_blocks_gallery_layout";
  ALTER TABLE "pages_blocks_gallery" ALTER COLUMN "layout" SET DATA TYPE "public"."enum_pages_blocks_gallery_layout" USING "layout"::"public"."enum_pages_blocks_gallery_layout";
  ALTER TABLE "_pages_v_blocks_gallery" ALTER COLUMN "layout" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_gallery" ALTER COLUMN "layout" SET DEFAULT 'grid'::text;
  DROP TYPE "public"."enum__pages_v_blocks_gallery_layout";
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_layout" AS ENUM('grid', 'featureMix');
  ALTER TABLE "_pages_v_blocks_gallery" ALTER COLUMN "layout" SET DEFAULT 'grid'::"public"."enum__pages_v_blocks_gallery_layout";
  ALTER TABLE "_pages_v_blocks_gallery" ALTER COLUMN "layout" SET DATA TYPE "public"."enum__pages_v_blocks_gallery_layout" USING "layout"::"public"."enum__pages_v_blocks_gallery_layout";
  DROP INDEX "events_date_idx";
  DROP INDEX "_events_v_version_version_date_idx";
  ALTER TABLE "pages_blocks_accordion" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_accordion" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_accordion" DROP COLUMN "texture";
  ALTER TABLE "pages_blocks_split_section" DROP COLUMN "layout";
  ALTER TABLE "pages_blocks_split_section" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_split_section" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_split_section" DROP COLUMN "texture";
  ALTER TABLE "pages_blocks_card_grid" DROP COLUMN "layout";
  ALTER TABLE "pages_blocks_card_grid" DROP COLUMN "heading_layout";
  ALTER TABLE "pages_blocks_card_grid" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_card_grid" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_card_grid" DROP COLUMN "texture";
  ALTER TABLE "pages_blocks_quick_links" DROP COLUMN "heading_layout";
  ALTER TABLE "pages_blocks_quick_links" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_quick_links" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_quick_links" DROP COLUMN "texture";
  ALTER TABLE "pages_blocks_logo_grid" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_logo_grid" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_logo_grid" DROP COLUMN "texture";
  ALTER TABLE "pages_blocks_cta_band" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_cta_band" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_cta_band" DROP COLUMN "texture";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "heading_layout";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "section_width";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "texture";
  ALTER TABLE "pages" DROP COLUMN "palette";
  ALTER TABLE "pages" DROP COLUMN "headline_style";
  ALTER TABLE "pages" DROP COLUMN "hero_composition";
  ALTER TABLE "_pages_v_blocks_accordion" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_accordion" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_accordion" DROP COLUMN "texture";
  ALTER TABLE "_pages_v_blocks_split_section" DROP COLUMN "layout";
  ALTER TABLE "_pages_v_blocks_split_section" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_split_section" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_split_section" DROP COLUMN "texture";
  ALTER TABLE "_pages_v_blocks_card_grid" DROP COLUMN "layout";
  ALTER TABLE "_pages_v_blocks_card_grid" DROP COLUMN "heading_layout";
  ALTER TABLE "_pages_v_blocks_card_grid" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_card_grid" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_card_grid" DROP COLUMN "texture";
  ALTER TABLE "_pages_v_blocks_quick_links" DROP COLUMN "heading_layout";
  ALTER TABLE "_pages_v_blocks_quick_links" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_quick_links" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_quick_links" DROP COLUMN "texture";
  ALTER TABLE "_pages_v_blocks_logo_grid" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_logo_grid" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_logo_grid" DROP COLUMN "texture";
  ALTER TABLE "_pages_v_blocks_cta_band" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_cta_band" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_cta_band" DROP COLUMN "texture";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "heading_layout";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "section_width";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "texture";
  ALTER TABLE "_pages_v" DROP COLUMN "version_palette";
  ALTER TABLE "_pages_v" DROP COLUMN "version_headline_style";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_composition";
  DROP TYPE "public"."enum_pages_blocks_accordion_section_width";
  DROP TYPE "public"."enum_pages_blocks_accordion_spacing";
  DROP TYPE "public"."enum_pages_blocks_accordion_texture";
  DROP TYPE "public"."enum_pages_blocks_split_section_layout";
  DROP TYPE "public"."enum_pages_blocks_split_section_section_width";
  DROP TYPE "public"."enum_pages_blocks_split_section_spacing";
  DROP TYPE "public"."enum_pages_blocks_split_section_texture";
  DROP TYPE "public"."enum_pages_blocks_card_grid_layout";
  DROP TYPE "public"."enum_pages_blocks_card_grid_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_card_grid_section_width";
  DROP TYPE "public"."enum_pages_blocks_card_grid_spacing";
  DROP TYPE "public"."enum_pages_blocks_card_grid_texture";
  DROP TYPE "public"."enum_pages_blocks_quick_links_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_quick_links_section_width";
  DROP TYPE "public"."enum_pages_blocks_quick_links_spacing";
  DROP TYPE "public"."enum_pages_blocks_quick_links_texture";
  DROP TYPE "public"."enum_pages_blocks_logo_grid_section_width";
  DROP TYPE "public"."enum_pages_blocks_logo_grid_spacing";
  DROP TYPE "public"."enum_pages_blocks_logo_grid_texture";
  DROP TYPE "public"."enum_pages_blocks_cta_band_section_width";
  DROP TYPE "public"."enum_pages_blocks_cta_band_spacing";
  DROP TYPE "public"."enum_pages_blocks_cta_band_texture";
  DROP TYPE "public"."enum_pages_blocks_gallery_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_gallery_section_width";
  DROP TYPE "public"."enum_pages_blocks_gallery_spacing";
  DROP TYPE "public"."enum_pages_blocks_gallery_texture";
  DROP TYPE "public"."enum_pages_blocks_events_feed_period";
  DROP TYPE "public"."enum_pages_blocks_events_feed_variant";
  DROP TYPE "public"."enum_pages_blocks_events_feed_theme";
  DROP TYPE "public"."enum_pages_blocks_events_feed_section_width";
  DROP TYPE "public"."enum_pages_blocks_events_feed_spacing";
  DROP TYPE "public"."enum_pages_blocks_events_feed_texture";
  DROP TYPE "public"."enum_pages_blocks_statistics_layout";
  DROP TYPE "public"."enum_pages_blocks_statistics_theme";
  DROP TYPE "public"."enum_pages_blocks_statistics_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_statistics_section_width";
  DROP TYPE "public"."enum_pages_blocks_statistics_spacing";
  DROP TYPE "public"."enum_pages_blocks_statistics_texture";
  DROP TYPE "public"."enum_pages_blocks_timeline_layout";
  DROP TYPE "public"."enum_pages_blocks_timeline_theme";
  DROP TYPE "public"."enum_pages_blocks_timeline_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_timeline_section_width";
  DROP TYPE "public"."enum_pages_blocks_timeline_spacing";
  DROP TYPE "public"."enum_pages_blocks_timeline_texture";
  DROP TYPE "public"."enum_pages_blocks_testimonials_layout";
  DROP TYPE "public"."enum_pages_blocks_testimonials_theme";
  DROP TYPE "public"."enum_pages_blocks_testimonials_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_testimonials_section_width";
  DROP TYPE "public"."enum_pages_blocks_testimonials_spacing";
  DROP TYPE "public"."enum_pages_blocks_testimonials_texture";
  DROP TYPE "public"."enum_pages_blocks_mosaic_items_surface";
  DROP TYPE "public"."enum_pages_blocks_mosaic_items_link_type";
  DROP TYPE "public"."enum_pages_blocks_mosaic_layout";
  DROP TYPE "public"."enum_pages_blocks_mosaic_theme";
  DROP TYPE "public"."enum_pages_blocks_mosaic_heading_layout";
  DROP TYPE "public"."enum_pages_blocks_mosaic_section_width";
  DROP TYPE "public"."enum_pages_blocks_mosaic_spacing";
  DROP TYPE "public"."enum_pages_blocks_mosaic_texture";
  DROP TYPE "public"."enum_pages_palette";
  DROP TYPE "public"."enum_pages_headline_style";
  DROP TYPE "public"."enum_pages_hero_composition";
  DROP TYPE "public"."enum__pages_v_blocks_accordion_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_accordion_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_accordion_texture";
  DROP TYPE "public"."enum__pages_v_blocks_split_section_layout";
  DROP TYPE "public"."enum__pages_v_blocks_split_section_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_split_section_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_split_section_texture";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_layout";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_texture";
  DROP TYPE "public"."enum__pages_v_blocks_quick_links_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_quick_links_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_quick_links_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_quick_links_texture";
  DROP TYPE "public"."enum__pages_v_blocks_logo_grid_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_logo_grid_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_logo_grid_texture";
  DROP TYPE "public"."enum__pages_v_blocks_cta_band_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_cta_band_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_cta_band_texture";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_texture";
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_period";
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_variant";
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_theme";
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_events_feed_texture";
  DROP TYPE "public"."enum__pages_v_blocks_statistics_layout";
  DROP TYPE "public"."enum__pages_v_blocks_statistics_theme";
  DROP TYPE "public"."enum__pages_v_blocks_statistics_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_statistics_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_statistics_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_statistics_texture";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_layout";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_theme";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_texture";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_layout";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_theme";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_texture";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_items_surface";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_items_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_layout";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_theme";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_heading_layout";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_section_width";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_mosaic_texture";
  DROP TYPE "public"."enum__pages_v_version_palette";
  DROP TYPE "public"."enum__pages_v_version_headline_style";
  DROP TYPE "public"."enum__pages_v_version_hero_composition";`)
}
