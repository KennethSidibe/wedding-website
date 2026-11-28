-- 2026-11-28 — Copy the real guests out of test_invitees into invitees.
--
-- From commit 9ed3a12 until app version 1.17.0 the site wrote registrations to
-- `test_invitees` by mistake. Per the owner, rows with id >= 52 there are real
-- guests. This copies them into `invitees`, which the app uses from 1.17.0 on.
--
-- Run AFTER 2026-11-28-guest-email.sql (already done), and AFTER deploying
-- 1.17.0: once the new code is live no new guest lands in test_invitees, so
-- nobody who registers during the switch can be missed.
--
-- - Rows get new ids in `invitees` (their old ids would collide with existing
--   ones) and keep their registration order.
-- - test_invitees is left untouched, as a backup. Delete from it later, by
--   hand, once you have checked the admin page.
-- - Safe to run twice: a row already present in `invitees` with the same first
--   name, last name and email is skipped. Side effect: if that exact guest also
--   registered in `invitees` before the mix-up, they are not copied a second
--   time.

-- Before: how many rows will be considered.
SELECT COUNT(*) AS test_rows_to_copy FROM test_invitees WHERE id >= 52;
SELECT COUNT(*) AS invitees_before FROM invitees;

START TRANSACTION;

-- `<=>` is the NULL-safe equals: two NULL emails count as a match.
-- (No comments inside the statement: some SQL clients flatten a pasted
-- query onto one line, and an inline `--` would then swallow the rest.)
INSERT INTO invitees (fName, lName, email)
SELECT t.fName, t.lName, t.email
FROM test_invitees t
WHERE t.id >= 52
  AND NOT EXISTS (
    SELECT 1 FROM invitees i
    WHERE i.fName = t.fName
      AND i.lName = t.lName
      AND i.email <=> t.email
  )
ORDER BY t.id;

SELECT ROW_COUNT() AS rows_copied;

COMMIT;

-- After.
SELECT COUNT(*) AS invitees_after FROM invitees;
