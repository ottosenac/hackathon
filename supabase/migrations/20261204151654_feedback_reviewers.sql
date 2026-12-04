create table if not exists public.feedback_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.feedback_reviewers enable row level security;
grant select on public.feedback_reviewers to authenticated;

create policy "Reviewers see own membership" on public.feedback_reviewers
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- The project owner's existing traveler account. Other reviewers can be added
-- through a controlled database migration, never from the browser.
insert into public.feedback_reviewers (user_id)
select user_id from public.traveler_profiles where username = 'otto_eing'
on conflict do nothing;

create policy "Reviewers read MVP feedback" on public.mvp_feedback
  for select to authenticated
  using (
    exists (
      select 1 from public.feedback_reviewers
      where user_id = (select auth.uid())
    )
  );
