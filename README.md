# CrisisTrace WB

**CrisisTrace WB** is a hackathon-ready, privacy-led missing-person and emergency-response demonstration for West Bengal. It converts a missing-person complaint into a screened workflow: duplicate detection, AI-assisted credibility triage, controlled social-alert copy, protected public sightings, and a human Cyber Cell review queue.

## Quick start

1. Install [Node.js 20+](https://nodejs.org/).
2. In this project folder, run `npm install`.
3. Copy `.env.example` to `.env`.
4. Optionally add a Gemini key to `GEMINI_API_KEY` in `.env`.
5. Run `npm start`, then open `http://localhost:3000`.

With a key, the backend calls Gemini for structured intake, triage, bilingual social copy, and sighting assessment. No key is ever sent to the browser.

## Real OTP and SMS configuration

This build does **not** generate, show, or accept demo OTPs. It uses [Twilio Verify](https://www.twilio.com/docs/verify) on the backend. Create a Twilio account and Verify Service, then set these values in your untracked `.env` file:

```env
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_VERIFY_SERVICE_SID=VA...
TWILIO_FROM_NUMBER=+1...
```

Restart `npm start` after saving. Without these values, requesting an OTP returns a configuration error rather than pretending an SMS was sent. Twilio trial accounts may only send to verified recipient numbers. For India, complete Twilio/Indian regulatory requirements before sending production traffic.

The optional contact-alert SMS uses `TWILIO_FROM_NUMBER`. Alerts contain only the minimal case summary and public sighting link; the reporter must explicitly enter the recipient and press Send.

## API key location

Create **`D:\college_hackathon\.env`** from **`.env.example`** and set:

```env
GEMINI_API_KEY=your_key_here
```

`.env` is excluded from Git by `.gitignore`. Never put a real key in frontend files or commit it.

## Judge demo walkthrough

1. Open the landing page to see screened active cases and anti-fraud principles.
2. Choose **Report Missing** and submit `Riya Mondal`, age `12`, district `North 24 Parganas`, location `Barasat`. It deliberately finds the preloaded duplicate and prevents broadcast.
3. Open **Track Case** and use `CTWB-2026-001` to view the verification stages.
4. In **Social Alerts**, inspect/copy English and Bengali approved alert text.
5. Open **Registered reports**, select Riya, and submit a sighting. It enters the protected verification gate.
6. Open **Admin / Cyber Cell** with demo passcode `WB-RESPOND-2026`. Compare the preloaded genuine (`LEAD-001`) and false (`LEAD-002`) sightings; decide pending leads.

## Architecture

- `public/`: responsive single-page frontend (no client secrets)
- `server.js`: Express API, upload handling and protected workflow logic
- `gemini.js`: centralized server-only `@google/genai` client with structured-output requests and safe offline fallback
- `data.js`: realistic seeded cases plus one duplicate/quarantined report and genuine/false sighting examples

## Privacy and safety

This is a **demo**, not a replacement for 112, police, or officially deployed disaster systems. Before a report can be submitted, it requires OTP verification and an opt-in live-camera presence challenge. Uploaded-photo checks are risk signals only: they cannot reliably prove whether an image is AI-generated, so suspicious reports are quarantined for human review rather than automatically accused or punished. The declaration warns that knowing false reports, manipulated/AI-generated photos, and misuse may be reported to authorized authorities and may lead to action under applicable law. A production deployment needs an approved SMS provider, consented biometric/liveness vendor, encrypted storage, retention/deletion policy, audit logging, rate limiting, legal review, accessibility testing, and authorized government integrations.

## GitHub upload

After testing, create a new empty GitHub repository and run:

```powershell
git init
git add .
git commit -m "Build CrisisTrace WB emergency response platform"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Confirm `git status` does not show `.env` before pushing.
