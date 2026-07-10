SET search_path TO "dopaming";

ALTER TABLE "users" ADD COLUMN "username" TEXT;
ALTER TABLE "users" ADD COLUMN "password_hash" TEXT;

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
