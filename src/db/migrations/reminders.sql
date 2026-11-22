SET ROLE decision_app;

CREATE TABLE reminders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_id uuid NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    remind_at timestamptz not null,
    sent_at timestamptz,
    created_at timestamptz not null default now()

);

CREATE INDEX reminders_due_idx ON reminders (remind_at) WHERE sent_at IS NULL;

RESET ROLE;