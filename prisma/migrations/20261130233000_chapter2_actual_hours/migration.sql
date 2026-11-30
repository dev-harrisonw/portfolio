-- Chapter 2 Dating, 26 and 30 November 2026: actual time, as agreed for the timesheet, in place of the
-- git-sittings figures that 20261130230000_chapter2_late_november logged (1.5 hours each day).
-- 26 Nov: 8 hours. 30 Nov: 6 hours, after the 9–5 working day. 16 and 17 Nov are unchanged.
-- November then totals 41.5 hours. Source: M14App/CHANGELOG.md.
-- Removes the sittings entries for 26 and 30 Nov unless they are already on an invoice.
-- Idempotent: skipped when the first replacement entry is already there, and skipped entirely
-- if the Chapter 2 project was never created.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Project" WHERE "id" = 'proj_chapter2_platform') THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM "TimeEntry" WHERE "id" = 'te_c2_nov_47') THEN
    RETURN;
  END IF;

  DELETE FROM "TimeEntry"
  WHERE "id" IN ('te_c2_nov_41', 'te_c2_nov_42', 'te_c2_nov_43', 'te_c2_nov_44', 'te_c2_nov_45', 'te_c2_nov_46')
    AND "invoiceId" IS NULL;

  INSERT INTO "TimeEntry" ("id", "taskId", "startedAt", "endedAt", "durationMinutes", "note", "billable", "createdAt", "updatedAt") VALUES
    -- 26 November, 8 hours
    ('te_c2_nov_47', 'task_c2_dashboard', '2026-11-26 12:00:00', '2026-11-26 13:30:00',  90, 'Dashboard — Sarah''s reporting changes: active members by country this month against last, the same on monthly active members, and Yoti closures per month.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_48', 'task_c2_dashboard', '2026-11-26 13:30:00', '2026-11-26 15:00:00',  90, 'Dashboard — a new side menu with icons and groups, and switching brand from any page.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_49', 'task_c2_dashboard', '2026-11-26 15:30:00', '2026-11-26 19:30:00', 240, 'Dashboard — a joining funnel for the board: where new members drop out and why, who renews, and what each month''s signups have paid. Today also shows only people active lately.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_50', 'task_c2_offers',    '2026-11-26 19:30:00', '2026-11-26 20:00:00',  30, 'Payments — the dashboard can count failed renewals that were later paid, and open chats are no longer cut off by Heroku.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_51', 'task_c2_dashboard', '2026-11-26 22:16:00', '2026-11-26 22:46:00',  30, 'Dashboard — funnel fixes after it went live: cards follow the chosen period, and a retention grid.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    -- 30 November, 6 hours, from the end of the working day
    ('te_c2_nov_52', 'task_c2_support',   '2026-11-30 17:00:00', '2026-11-30 18:30:00',  90, 'Support — November timesheet and quote checks, planning the free first message, and QA of the funnel and app branches.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_53', 'task_c2_dashboard', '2026-11-30 18:30:00', '2026-11-30 21:00:00', 150, 'Dashboard — the funnel shows who came back after a break, who has renewal off and when their plan ends, and an optional written summary of the page.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_54', 'task_c2_chat',      '2026-11-30 21:15:00', '2026-11-30 23:15:00', 120, 'Messaging — a newly approved member''s first message is free, and so is one reply to it. Built and tested; off until the brand turns it on.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
END $$;
