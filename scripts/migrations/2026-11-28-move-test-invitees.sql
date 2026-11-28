/* 2026-11-28 - Copy the real guests out of test_invitees into invitees. From commit 9ed3a12 until app version 1.17.0 the site wrote registrations to test_invitees by mistake. Per the owner, rows with id >= 52 there are real guests. Run AFTER deploying 1.17.0, so nobody who registers during the switch is missed. Rows get new ids in invitees and keep their order. test_invitees is left untouched as a backup. Safe to run twice: a row already in invitees with the same first name, last name and email is skipped (<=> is the NULL-safe equals, so two NULL emails match). */
/* Written so it still works when a SQL client pastes it as one line with the line breaks deleted: block comments only, and one statement per line, each ending in a semicolon. */
/* Step 1 - production invitees.id had lost AUTO_INCREMENT, so every insert without an id got 0 and collided with the existing id 0 row (#1062 Duplicate entry 0 for key PRIMARY). Move that row to the next free id, then restore AUTO_INCREMENT. Both are no-ops on a healthy table. */
UPDATE invitees SET id = (SELECT next_id FROM (SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM invitees) AS m) WHERE id = 0;
ALTER TABLE invitees MODIFY id INT NOT NULL AUTO_INCREMENT;
/* Step 2 - copy the real guests. */
SELECT COUNT(*) AS test_rows_to_copy FROM test_invitees WHERE id >= 52;
SELECT COUNT(*) AS invitees_before FROM invitees;
START TRANSACTION;
INSERT INTO invitees (fName, lName, email) SELECT t.fName, t.lName, t.email FROM test_invitees t WHERE t.id >= 52 AND NOT EXISTS (SELECT 1 FROM invitees i WHERE i.fName = t.fName AND i.lName = t.lName AND i.email <=> t.email) ORDER BY t.id;
SELECT ROW_COUNT() AS rows_copied;
COMMIT;
SELECT COUNT(*) AS invitees_after FROM invitees;
