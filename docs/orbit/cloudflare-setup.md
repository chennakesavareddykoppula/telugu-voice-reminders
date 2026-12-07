# Cloudflare setup (owner steps, about 10 minutes, free)

You do these once in a web browser on your Windows PC. Nothing here costs money.

1. Go to https://dash.cloudflare.com/sign-up and create a free account. **Do not add a payment method.**
2. In the left menu open **Compute (Workers) → Workers & Pages**. If asked, pick a
   **workers.dev subdomain** (any name, for example your first name plus a number).
3. On the same page, copy your **Account ID** (right side, "Account details").
4. Click your profile icon (top right) → **My Profile → API Tokens → Create Token**.
   Choose the template **Edit Cloudflare Workers**, keep the defaults, **Continue to summary →
   Create Token**, and copy the token (it is shown once).
5. Open https://github.com/chennakesavareddykoppula/telugu-voice-reminders/settings/secrets/actions
   and click **New repository secret** three times:
   - `CLOUDFLARE_ACCOUNT_ID` = the Account ID from step 3
   - `CLOUDFLARE_API_TOKEN` = the token from step 4
   - `APP_TOKEN` = a long random password you make up (30+ letters and numbers, no spaces).
     Nobody needs to know it, not even Claude: the app and the cloud helper both read it from here.
6. Tell Claude "Cloudflare done". Claude starts the deploy, reads the helper's address from its
   log, and saves it in `app/config/app.json`; you add nothing more.

Never paste these values into an issue, a commit, or the chat thread of a public place.
