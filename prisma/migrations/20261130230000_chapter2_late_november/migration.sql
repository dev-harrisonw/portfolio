-- Chapter 2 Dating, 16–30 November 2026, from M14App/CHANGELOG.md (follows 20261116210000_chapter2_november).
-- 8 lines, 4 hours: 16 Nov 0.5, 17 Nov 0.5, 26 Nov 1.5, 30 Nov 1.5.
-- Hours follow the changelog's git-sittings rule: a line is at least half an hour, and a day is no longer
-- than its sittings. Every entry sits in the evening, after the 9–5 working day.
-- 26 Nov sittings: 19:54–20:38 and 22:16–22:47. 30 Nov: commits at 22:22–22:23; the free first message is not in git, so 30 Nov is laid out 21:06–22:36.
-- Idempotent: skipped when the first entry is already there, and skipped entirely
-- if the Chapter 2 project was never created.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Project" WHERE "id" = 'proj_chapter2_platform') THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM "TimeEntry" WHERE "id" = 'te_c2_nov_39') THEN
    RETURN;
  END IF;

  INSERT INTO "TimeEntry" ("id", "taskId", "startedAt", "endedAt", "durationMinutes", "note", "billable", "createdAt", "updatedAt") VALUES
    ('te_c2_nov_39', 'task_c2_dashboard', '2026-11-16 13:13:00', '2026-11-16 13:43:00', 30, 'Reporting — the reason a member gave when deleting their account shows with the other cancellation reasons.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_40', 'task_c2_dashboard', '2026-11-17 21:28:00', '2026-11-17 21:58:00', 30, 'Dashboard — Reports and Offers load faster.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_41', 'task_c2_offers',    '2026-11-26 19:54:00', '2026-11-26 20:24:00', 30, 'Payments — the dashboard can count failed renewals that were later paid, and open chats are no longer cut off by Heroku.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_42', 'task_c2_dashboard', '2026-11-26 20:08:00', '2026-11-26 20:38:00', 30, 'Dashboard — a joining funnel for the board, Sarah''s reporting changes, and a new side menu with a brand switcher.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_43', 'task_c2_dashboard', '2026-11-26 22:16:00', '2026-11-26 22:46:00', 30, 'Dashboard — funnel cards follow the chosen period, a retention grid, and Today shows people active lately.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_44', 'task_c2_dashboard', '2026-11-30 22:06:00', '2026-11-30 22:36:00', 30, 'Dashboard — the funnel shows who came back after a break, who has renewal off and when their plan ends, and an optional written summary of the page.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_45', 'task_c2_chat',      '2026-11-30 21:06:00', '2026-11-30 21:36:00', 30, 'Messaging — a newly approved member''s first message is free, and so is one reply to it. Built and tested; off until the brand turns it on.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('te_c2_nov_46', 'task_c2_support',   '2026-11-30 21:36:00', '2026-11-30 22:06:00', 30, 'Support — November timesheet and quote checks, planning the free first message, and QA of the funnel and app branches.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
END $$;
