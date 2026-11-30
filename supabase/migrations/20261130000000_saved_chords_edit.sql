-- Let a saved chord be replaced from the editor, and remember when that last happened.

alter table public.saved_chords add column updated_at timestamptz;

grant update (chart) on public.saved_chords to authenticated;

-- Only chart changes count as edits; renaming leaves updated_at alone.
create function public.touch_saved_chord() returns trigger
  language plpgsql
as $$
begin
  if new.chart is distinct from old.chart then
    new.updated_at = now();
  end if;
  return new;
end;
$$;

create trigger saved_chords_touch
  before update on public.saved_chords
  for each row execute function public.touch_saved_chord();
