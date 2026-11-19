SET ROLE decision_app;

CREATE TABLE budgets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    monthly_income bigint NOT NULL default 0 check (monthly_income >= 0),
    monthly_expenses bigint NOT NULL default 0 check (monthly_expenses >= 0),
    current_savings bigint NOT NULL default 0 check (current_savings >= 0),
    updated_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now()
);


RESET ROLE;