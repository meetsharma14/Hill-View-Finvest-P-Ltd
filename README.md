# Hill View Finvest website

The query form sends submissions to `hillview.baran@gmail.com` through the server. It does not save submissions in a database. Email is sent after SMTP is configured.

## Start locally

1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env` and enter SMTP connection details for an email account authorized to send mail. Keep `.env` private; do not commit or share it.
4. Run `npm start` and open `http://localhost:3000`.

Website enquiries are sent to `hillview.baran@gmail.com`. `MAIL_FROM` must be an address the SMTP account is allowed to send as. For Gmail SMTP, use an app password for the account after enabling two-step verification; do not use the normal account password.

For a public website, deploy this Node app on a host that supports Node.js and set the same environment variables in the host's private environment settings. Opening the HTML files directly with `file://` will not send queries; the site must be served by this app (or an equivalent deployed backend).
