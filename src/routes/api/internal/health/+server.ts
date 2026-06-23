import Stripe from 'stripe';
import nodemailer from 'nodemailer';
import { STRIPE_SECRET_KEY, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } from '$env/static/private';
import { authRequest } from '$lib/server/basic-auth.js';
import db from '$lib/server/db';
import { json } from '@sveltejs/kit';

const stripe = new Stripe(STRIPE_SECRET_KEY);
const transporter = nodemailer.createTransport({
	host: SMTP_HOST,
	port: Number(SMTP_PORT),
	secure: false,
	auth: {
		user: SMTP_USER,
		pass: SMTP_PASS
	}
});

function checkDB() {
	try {
		const dbCheck = db.prepare(`SELECT 1 AS n`).get() as any;
		return dbCheck.n === 1;
	} catch {
		return false;
	}
}

async function checkStripe() {
	try {
		await stripe.balance.retrieve();
		return true;
	} catch {
		return false;
	}
}

async function checkEmail() {
	try {
		return await transporter.verify();
	} catch {
		return false;
	}
}

export async function GET({ request }) {
	const authResponse = authRequest(request);
	if (authResponse) return authResponse;

	return json({
		ok: true,
		db: checkDB(),
		stripe: await checkStripe(),
		email: await checkEmail()
	});
}
