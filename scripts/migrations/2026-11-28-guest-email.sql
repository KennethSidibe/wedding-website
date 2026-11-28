-- 2026-11-28 — Guest email: optional, and duplicates allowed.
--
-- Run once against the production database, before or together with the
-- deploy of app version 1.16.1. Safe to run more than once.
--
-- 1. `email` becomes nullable: guests may register with first + last name only.
--    The app stores a missing email as NULL.
-- 2. Existing '' emails (guests who skipped the field) become NULL.
-- 3. The UNIQUE index `email` is dropped: a registration is always stored,
--    even when the address is already on the list.
--
-- Both invitee tables are changed so they stay identical. The app currently
-- reads/writes `test_invitees` (models/invitees.model.js).
--
-- MySQL has no DROP INDEX IF EXISTS, so each drop is guarded by a lookup in
-- information_schema.

-- test_invitees ---------------------------------------------------------------

ALTER TABLE test_invitees MODIFY email VARCHAR(255) NULL;
UPDATE test_invitees SET email = NULL WHERE TRIM(email) = '';

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'test_invitees' AND INDEX_NAME = 'email') > 0,
  'ALTER TABLE test_invitees DROP INDEX email',
  'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- invitees --------------------------------------------------------------------

ALTER TABLE invitees MODIFY email VARCHAR(255) NULL;
UPDATE invitees SET email = NULL WHERE TRIM(email) = '';

SET @sql := IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'invitees' AND INDEX_NAME = 'email') > 0,
  'ALTER TABLE invitees DROP INDEX email',
  'DO 0');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Check: both tables should show `email` varchar(255) DEFAULT NULL and no
-- UNIQUE KEY `email`.
SHOW CREATE TABLE test_invitees;
SHOW CREATE TABLE invitees;
