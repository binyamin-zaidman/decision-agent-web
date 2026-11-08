SET ROLE decision_app;

CREATE TABLE decisions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prompt text NOT NULL,
    result jsonb NOT NULL,
    model text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX decisions_user_id_idx ON decisions (user_id);

RESET ROLE;
