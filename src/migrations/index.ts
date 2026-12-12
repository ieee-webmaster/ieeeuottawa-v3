import * as migration_20260427_173319_baseline from './20260427_173319_baseline';
import * as migration_20260427_230857 from './20260427_230857';
import * as migration_20260429_000837 from './20260429_000837';
import * as migration_20260506_180357_rbac from './20260506_180357_rbac';
import * as migration_20260509_214951_genendpoint from './20260509_214951_genendpoint';
import * as migration_20260907_164637_hero_image_framing from './20260907_164637_hero_image_framing';
import * as migration_20260907_204839_hero_circuits from './20260907_204839_hero_circuits';
import * as migration_20261005_143404_google_oauth from './20261005_143404_google_oauth';
import * as migration_20261017_194903_users_reset_password_requested_at from './20261017_194903_users_reset_password_requested_at';
import * as migration_20261211_230926_media_object_key from './20261211_230926_media_object_key';
import * as migration_20261212_215040_visual_page_builder from './20261212_215040_visual_page_builder';
import * as migration_20261212_222315_searchable_schedule from './20261212_222315_searchable_schedule';

export const migrations = [
  {
    up: migration_20260427_173319_baseline.up,
    down: migration_20260427_173319_baseline.down,
    name: '20260427_173319_baseline',
  },
  {
    up: migration_20260427_230857.up,
    down: migration_20260427_230857.down,
    name: '20260427_230857',
  },
  {
    up: migration_20260429_000837.up,
    down: migration_20260429_000837.down,
    name: '20260429_000837',
  },
  {
    up: migration_20260506_180357_rbac.up,
    down: migration_20260506_180357_rbac.down,
    name: '20260506_180357_rbac',
  },
  {
    up: migration_20260509_214951_genendpoint.up,
    down: migration_20260509_214951_genendpoint.down,
    name: '20260509_214951_genendpoint',
  },
  {
    up: migration_20260907_164637_hero_image_framing.up,
    down: migration_20260907_164637_hero_image_framing.down,
    name: '20260907_164637_hero_image_framing',
  },
  {
    up: migration_20260907_204839_hero_circuits.up,
    down: migration_20260907_204839_hero_circuits.down,
    name: '20260907_204839_hero_circuits',
  },
  {
    up: migration_20261005_143404_google_oauth.up,
    down: migration_20261005_143404_google_oauth.down,
    name: '20261005_143404_google_oauth',
  },
  {
    up: migration_20261017_194903_users_reset_password_requested_at.up,
    down: migration_20261017_194903_users_reset_password_requested_at.down,
    name: '20261017_194903_users_reset_password_requested_at',
  },
  {
    up: migration_20261211_230926_media_object_key.up,
    down: migration_20261211_230926_media_object_key.down,
    name: '20261211_230926_media_object_key',
  },
  {
    up: migration_20261212_215040_visual_page_builder.up,
    down: migration_20261212_215040_visual_page_builder.down,
    name: '20261212_215040_visual_page_builder',
  },
  {
    up: migration_20261212_222315_searchable_schedule.up,
    down: migration_20261212_222315_searchable_schedule.down,
    name: '20261212_222315_searchable_schedule'
  },
];
