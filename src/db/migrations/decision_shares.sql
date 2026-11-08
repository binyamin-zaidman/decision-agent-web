SET ROLE decision_app;

CREATE TABLE decision_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id UUID NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  shared_with UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(decision_id, shared_with)
);
CREATE INDEX decision_shares_shared_with_idx ON decision_shares(shared_with);

RESET ROLE;