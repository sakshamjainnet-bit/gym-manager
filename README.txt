GYM MANAGER — STARTER PWA

RUN LOCALLY
1. Extract this folder.
2. Open the folder in VS Code.
3. Install the VS Code extension "Live Server" (by Ritwick Dey).
4. Right-click index.html and choose "Open with Live Server".
5. The app opens in your browser.

PHONE TESTING
For a phone to open the app over your Wi-Fi, your computer and phone must be on the same network.
Use Live Server's network address if available, or deploy the folder to a secure HTTPS host such as Vercel.
For PWA installation, use HTTPS (localhost is also supported for local testing).
In Android Chrome, open the hosted app and use the browser menu > Install app / Add to Home screen.

CURRENT LIMITATIONS
- This starter version stores members in localStorage in the current browser only.
- Data is not synchronized across devices and is not backed up.
- Do not enter real customer data until authentication, a secure online database, access controls, and backups are added.
- WhatsApp reminders are NOT connected yet. They require a secure server-side scheduler and the WhatsApp Business Platform/API, customer consent, and approved message templates.
- Do not put WhatsApp API tokens or database secret keys in frontend JavaScript.

NEXT DEVELOPMENT STEPS
1. Connect Supabase database and authentication.
2. Add editable membership records, expiry overrides, attendance and reports.
3. Add server-side expiry scheduler and WhatsApp reminder integration.
