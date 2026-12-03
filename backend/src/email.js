const { Resend } = require('resend');

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

async function sendEmail({ to, subject, text }) {
    if (!resend) {
        console.log(`E-mail do ${to}: ${subject}\n${text}`);
        return;
    }
    const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text
    });
    if (error) {
        throw new Error(error.message);
    }
}

module.exports = { sendEmail };
