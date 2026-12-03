-- toDateTime counted from 00:30 instead of the Unix epoch, so every Stripe
-- timestamp on subscriptions was stored 30 minutes late. Apply once, right
-- after the fixed webhook is deployed.
update public.subscriptions set
  created = created - interval '30 minutes',
  current_period_start = current_period_start - interval '30 minutes',
  current_period_end = current_period_end - interval '30 minutes',
  ended_at = ended_at - interval '30 minutes',
  cancel_at = cancel_at - interval '30 minutes',
  canceled_at = canceled_at - interval '30 minutes',
  trial_start = trial_start - interval '30 minutes',
  trial_end = trial_end - interval '30 minutes';
