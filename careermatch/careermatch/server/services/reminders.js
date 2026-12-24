const Application = require('../models/Application');

async function sendEmail(to, subject, textContent) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'api-key': process.env.BREVO_API_KEY },
    body: JSON.stringify({ sender: { email: process.env.MAIL_FROM, name: 'CareerMatch' }, to: [{ email: to }], subject, textContent }),
  });
  if (!res.ok) throw new Error(`Email failed: ${res.status} ${await res.text()}`);
}

async function sendDueReminders(send = sendEmail) {
  const due = await Application.find({
    followUpDate: { $lte: new Date() },
    reminderSent: false,
    status: { $in: ['Applied', 'Interview'] },
  }).populate('user');

  for (const item of due) {
    if (!item.user) continue;
    try {
      await send(item.user.email, 'Time to follow up', `Follow up on your ${item.role} application at ${item.company}.`);
      item.reminderSent = true;
      await item.save();
    } catch (err) {
      console.error(err.message); // tried again on the next run
    }
  }
}

function start() {
  if (!process.env.BREVO_API_KEY || !process.env.MAIL_FROM) {
    return console.log('Email reminders are off (no BREVO_API_KEY or MAIL_FROM)');
  }
  const run = () => sendDueReminders().catch((err) => console.error(err.message));
  run();
  setInterval(run, 60 * 60 * 1000); // every hour
}

module.exports = { start, sendDueReminders };
