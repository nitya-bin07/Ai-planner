-- Only Google identities keep their address on User. PasswordAccount owns its own verified namespace.
ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;
CREATE TABLE "PasswordAccount" (
  "id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL,
  "hash" TEXT NOT NULL, "version" INTEGER NOT NULL DEFAULT 1
);
CREATE UNIQUE INDEX "PasswordAccount_email_key" ON "PasswordAccount"("email");
CREATE TABLE "EmailLink" (
  "digest" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL,
  "purpose" TEXT NOT NULL, "version" INTEGER NOT NULL, "expires" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "EmailLink_expires_idx" ON "EmailLink"("expires");
CREATE TABLE "AuthLimit" (
  "key" TEXT NOT NULL PRIMARY KEY, "hits" INTEGER NOT NULL, "expires" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "AuthLimit_expires_idx" ON "AuthLimit"("expires");
