-- This view intentionally exposes only submitted answers and dates via a
-- direct link. It omits account identifiers and profile data.
create or replace view public.feedback_dashboard_responses
with (security_barrier = true)
as select id, created_at, locale, answers
from public.mvp_feedback;

revoke all on public.feedback_dashboard_responses from public;
grant select on public.feedback_dashboard_responses to anon, authenticated;

drop policy if exists "Reviewers read MVP feedback" on public.mvp_feedback;
drop table if exists public.feedback_reviewers;
