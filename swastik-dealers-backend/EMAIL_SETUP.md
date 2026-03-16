# Sending verification and forgot-password emails

Verification OTP (after signup) and forgot-password reset codes are sent by email. By default they are **not** delivered to real inboxes—they are printed in the terminal where you run `python manage.py runserver`.

## To receive emails in your inbox (Gmail example)

1. **Create a `.env` file** in the backend root (`swastik-dealers-backend/`), next to `swastikdealers/`:
   ```
   EMAIL_HOST_USER=your@gmail.com
   EMAIL_HOST_PASSWORD=your-app-password
   ```

2. **Gmail: use an App Password** (not your normal password):
   - Go to [Google Account → Security](https://myaccount.google.com/security)
   - Turn on **2-Step Verification** if it’s off
   - Under “Signing in to Google”, open **App passwords**
   - Create an app password for “Mail” and copy the 16-character password
   - Put that in `.env` as `EMAIL_HOST_PASSWORD=xxxx xxxx xxxx xxxx`

3. **Restart the Django server** so it loads the new `.env` values.

After this, signup verification OTP and forgot-password reset codes will be sent to the user’s email address.

## Other providers

- **Outlook / Hotmail:**  
  `EMAIL_HOST=smtp-mail.outlook.com`  
  `EMAIL_PORT=587`  
  Use your Outlook email and password (or app password if required).

- **Yahoo:**  
  `EMAIL_HOST=smtp.mail.yahoo.com`  
  `EMAIL_PORT=587`  
  Use an app password from Yahoo Account Security.

- **Custom SMTP:**  
  Set `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` (and `DEFAULT_FROM_EMAIL` if needed) in `.env`.

## If you don’t set `.env`

Emails are still “sent” but only to the **console**: when you trigger verification or forgot-password, the email content (including the OTP/reset code) appears in the terminal where `runserver` is running. Check that terminal to get the code during development.
