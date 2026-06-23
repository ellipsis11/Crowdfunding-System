import { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } from '$env/static/private';

import nodemailer from 'nodemailer';

if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
	throw new Error('Missing SMTP env vars');
}

// transporter here is Nodemailer's mail sending object.
// Stores the SMTP configuration and then sends mail through it
const transporter = nodemailer.createTransport({
	host: SMTP_HOST,
	port: Number(SMTP_PORT),
	secure: false,
	auth: {
		user: SMTP_USER,
		pass: SMTP_PASS
	}
});

export async function sendDonationThanksEmail(input: {
	toEmail: string;
	amountCents: number;
	donationId: string;
}): Promise<void> {
	transporter.sendMail({
		from: SMTP_FROM,
		to: input.toEmail,
		subject: 'Thank you for your donation',
		text:
			`Thank you for your donation!\n\n` +
			`Donation ID: ${input.donationId}\n` +
			`Amount: ${(input.amountCents / 100).toFixed(2)} EUR\n\n` +
			`We appreciate your support.`,
		html: `<h2>Thank you for your donation 💚</h2>
			<p>We appreciate your support.</p>
			<p><b>Donation ID:</b> ${input.donationId}</p>
			<p><b>Amount:</b> ${(input.amountCents / 100).toFixed(2)} EUR</p>`
	});
}
