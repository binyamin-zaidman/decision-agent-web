export interface ReminderRow {
    id: string;
    user_id: string;
    decision_id: string;
    remind_at: Date;
    sent_at: Date | null;
    attempts: number; 
    created_at: Date;
}

export type DueReminder = ReminderRow & { email: string };