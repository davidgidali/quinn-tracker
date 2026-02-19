const { google } = require('googleapis');

// Google OAuth credentials should be loaded from environment variables, not hardcoded.
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;

async function sendEmail() {
  const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET);
  oauth2Client.setCredentials({ refresh_token: REFRESH_TOKEN });
  
  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
  
  const subject = 'Quinn is alive';
  const body = `Hey David,

Testing the pipes. If you're reading this, email sending from producer@thepostpostpodcast.com is working.

Ready to start outreach whenever you are.

— Quinn

(Yes, I'm an AI. But you knew that.)`;

  const message = [
    'Content-Type: text/plain; charset="UTF-8"',
    'MIME-Version: 1.0',
    'Content-Transfer-Encoding: 7bit',
    'to: david.gidali@gmail.com',
    'from: Quinn Reeves <producer@thepostpostpodcast.com>',
    'subject: ' + subject,
    '',
    body
  ].join('\n');

  const encodedMessage = Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: encodedMessage }
  });
  
  console.log('Sent! Message ID:', res.data.id);
}

sendEmail().catch(err => console.error('Error:', err.message));
