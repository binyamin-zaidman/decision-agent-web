SET ROLE decision_app;

ALTER TABLE reminders ADD COLUMN attempts int NOT NULL DEFAULT 0;

RESET ROLE;