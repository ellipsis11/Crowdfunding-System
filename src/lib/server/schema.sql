/*
-- To ensure SQLite enforces FOREIGN KEY relations.
-- Improves SQLite concurrency/performance (reads can happen while writing).
*/
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- Donations table
CREATE TABLE IF NOT EXISTS "donations"(
  "id" TEXT NOT NULL PRIMARY KEY, -- TEXT FOR UUID
  "payer_email" TEXT NOT NULL,
  "amount_cents" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'eur',
  "status" TEXT NOT NULL DEFAULT 'PENDING'
    CHECK ("status" IN ('PENDING', 'PAID', 'FAILED', 'CANCELED')),
  "stripe_session_id" TEXT UNIQUE,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Payment events table
CREATE TABLE IF NOT EXISTS "payment_events"(
  "id" TEXT NOT NULL PRIMARY KEY,
  "donation_id" TEXT NOT NULL,
  "provider" TEXT NOT NULL DEFAULT 'stripe',
  "provider_event_id" TEXT NOT NULL UNIQUE,
  "event_type" TEXT NOT NULL,
  "payment_status" TEXT NOT NULL,
  "raw_payload" TEXT NOT NULL,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("donation_id") REFERENCES "donations"("id") ON DELETE CASCADE
);

-- Email notifications table
CREATE TABLE IF NOT EXISTS "email_notifications"(
  "id" TEXT NOT NULL PRIMARY KEY,
  "donation_id" TEXT NOT NULL,
  "status" TEXT NOT NULL
    CHECK ("status" IN ('PENDING', 'SENT', 'FAILED')),
  "error_message" TEXT,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("donation_id") REFERENCES "donations"("id") ON DELETE CASCADE
);