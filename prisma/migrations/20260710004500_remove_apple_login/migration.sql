SET search_path TO "dopaming";

DROP INDEX IF EXISTS "users_apple_user_id_key";
ALTER TABLE "users" DROP COLUMN IF EXISTS "apple_user_id";
