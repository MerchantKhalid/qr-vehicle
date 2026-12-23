# QR Vehicle Contact (M1-M7)

## Run (Node 20+, PostgreSQL)
    cp .env.example .env        # set DATABASE_URL and APP_URL
    npm ci
    npx prisma migrate deploy   # creates the tables
    npm run build && npm start  # or: npm run dev

Without RESEND_API_KEY, verification and reset links are printed in the terminal.
Real email needs a Resend key and a verified sending domain.

Schema changes later: npx prisma migrate dev --name <name>
Tests (running database, after build): pip install playwright && playwright install chromium && python3 e2e.py
The test expects an empty database and no RESEND_API_KEY.

## Progress
- [x] M1 code and local browser tests
- [ ] M1 verified on your machine
- [x] M2 vehicles: code and local browser tests
- [ ] M2 verified on your machine
- [x] M3 QR codes: code and local tests
- [ ] M3 verified with a real phone scan (needs a public APP_URL)
- [x] M4 public contact page: code and local tests
- [ ] M4 verified on your phone
- [x] M5 messaging: code and local tests
- [ ] M5 verified with real email
- [x] M6 callback requests and Twilio calling: tested with a mock only
- [ ] M6 verified with real Twilio calls
- [x] M7 admin, abuse reports, account deletion: local tests
- [ ] Message retention, privacy notice, My QR Codes and Notifications pages

## Make an admin
    psql "$DATABASE_URL" -c "UPDATE \"User\" SET role='ADMIN' WHERE email='you@example.pt'"
