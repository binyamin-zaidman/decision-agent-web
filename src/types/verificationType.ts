export type VerificationToken = { id: string; user_id: string; expires_at: Date };
export type DecisionInvite = { id: string; decision_id: string; invited_email: string, expires_at: Date };