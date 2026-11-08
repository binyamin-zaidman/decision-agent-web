SET ROLE decision_app;


CREATE TABLE decision_invites_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_id uuid NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    invited_email text NOT NULL,
    token_hash text UNIQUE NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON decision_invites_tokens (decision_id);

RESET ROLE;
