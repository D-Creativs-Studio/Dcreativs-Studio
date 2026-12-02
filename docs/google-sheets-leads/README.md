# Google Sheets lead capture

Every enquiry sent from the website's contact forms is saved as a row in a Google Sheet
called **Leads**. The website's `/api/contact` function forwards each enquiry to this
Apps Script (`Code.gs`) from the server, so nothing changes in the browser.

## Set up (one time)

1. Create a Google Sheet (any name). Open **Extensions > Apps Script**.
2. Replace the editor contents with `Code.gs` from this folder.
3. Optional: put the team inbox in `NOTIFY_EMAIL` to get an email for each new lead.
   Recommended: set `SHARED_SECRET` to a long random string (for example the output of
   `openssl rand -hex 32`) and use the same value as `LEADS_SHEET_TOKEN` in step 6.
4. **Deploy > New deployment > Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Approve the permissions, then copy the **Web app URL** (it ends in `/exec`).
6. In Vercel (Project > Settings > Environment Variables), add
   `LEADS_SHEET_URL` = that URL (and `LEADS_SHEET_TOKEN` = your shared secret), then redeploy. For local testing, put the same line in
   `frontend/.env.local`.

The **Leads** tab and its header row are created automatically on the first enquiry.

## How the website fields map to the sheet

| Sheet column | Website value |
| --- | --- |
| reference | A unique id such as `DC-MIK2Z0A1-4F7Q` (duplicates are ignored) |
| type | Always `Inquiry` |
| name, email | From the form |
| phone | From the form, or `Not provided` (the form keeps phone optional) |
| business | Company or project |
| service | Selected services, comma separated |
| scope | The "What would you like to achieve?" message |
| budget, timeline | From the form when given |
| consent | Recorded as having submitted the enquiry form to be contacted |

If the sheet can't be reached, the enquiry still goes out by email (when `RESEND_API_KEY`
is set), and the error is written to the function logs.

After editing `Code.gs`, use **Deploy > Manage deployments > Edit > New version** so the
same URL keeps working.
