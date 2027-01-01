# Test Credentials

Sign-in is Emergent-managed Clerk (email + password, Google). No passwords are seeded for the real owner.

## Real owner (admin)
- ADMIN_EMAIL = arpanchatterjee221@gmail.com (becomes admin on first verified sign-up at /sign-up; creates own password)

## Clerk dev test users (preview only) — password for both: Test-pass-12345!  (email code in a new browser: 424242)
- admin+clerk_test@example.com  → role `admin`  (browser session name: admin)
- member+clerk_test@example.com → role `member` (browser session name: member; must see "This room is for the site owner")

## Fresh API tokens / UI sign-in tickets
Run `cd /app/backend && python3 tests/clerk_tokens.py`
- writes bearer JWTs to /tmp/tok_admin and /tmp/tok_member (50 min)
- writes single-use UI tickets to /tmp/clerk_ticket_admin and /tmp/clerk_ticket_member
UI sign-in: open /sign-in, wait for window.Clerk.loaded, then
`const si = await Clerk.client.signIn.create({strategy:'ticket', ticket}); await Clerk.setActive({session: si.createdSessionId})`, then go to /studio.
