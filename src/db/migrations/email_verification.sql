-- Email verification: flag on users + one-time token store.
-- Run as decision_app so the role owns the new objects (least privilege).
SET ROLE decision_app;

-- 1. Marks whether a user has proven ownership of their email.
ALTER TABLE users
    ADD COLUMN email_verified boolean NOT NULL DEFAULT false;

-- 2. One-time verification tokens. Only the SHA-256 hash is stored,
--    never the raw token. Reused later for the password-reset flow.
CREATE TABLE email_verification_tokens (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash text UNIQUE NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Speeds up deleting all tokens for one user (resend / cleanup).
CREATE INDEX ON email_verification_tokens (user_id);

RESET ROLE;
