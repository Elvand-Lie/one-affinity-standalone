# Affinity Partners Advisory Platform

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

3. Run dev server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build && npm start
   ```

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Import to Vercel
3. Set environment variables (same as .env.example)
4. Deploy

## Supabase Setup

- Disable "Confirm email" in Supabase Dashboard > Authentication > Providers > Email
- Create users via the app's Sign Up page

## Environment Variables

| Variable | Description |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Your Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Supabase anon/publishable key |
| SUPABASE_SERVICE_ROLE_KEY | Supabase service role key (server-side only) |
| RESEND_API_KEY | Resend API key for OTP emails |
