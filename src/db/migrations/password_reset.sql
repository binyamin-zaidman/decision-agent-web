-- Password reset: one-time token store (mirrors email_verification_tokens).
-- Run as decision_app so the role owns the new objects (least privilege).
SET ROLE decision_app;

-- One-time password-reset tokens. Only the SHA-256 hash is stored, never
-- the raw token. Short-lived (expiry set by the service, ~1h).
CREATE TABLE password_reset_tokens (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash text UNIQUE NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Speeds up deleting all reset tokens for one user (re-request / cleanup).
CREATE INDEX ON password_reset_tokens (user_id);

RESET ROLE;
