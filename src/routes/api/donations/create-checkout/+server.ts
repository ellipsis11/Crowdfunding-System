import { STRIPE_SECRET_KEY, APP_BASE_URL } from '$env/static/private';
import { json, error } from '@sveltejs/kit';
import Stripe from 'stripe';
import { createDonation, updateDonationSessionId, setDonationStatus } from '$lib/server/db';

const stripeSecretKey = STRIPE_SECRET_KEY;
const appBaseUrl = APP_BASE_URL;

if (!stripeSecretKey) {
	throw new Error('Missing STRIPE_SECRET_KEY');
}
if (!appBaseUrl) {
	throw new Error('Missing APP_BASE_URL');
}

const stripe = new Stripe(stripeSecretKey);

function isValidEmail(v: unknown): v is string {
	return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export async function POST({ request }) {
	let body: unknown;
	let donation: ReturnType<typeof createDonation>;

	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON body');
	}

	const { amount, email } = (body ?? {}) as { amount?: unknown; email?: unknown };

	if (!isValidEmail(email)) {
		throw error(400, 'Invalid email!');
	}

	if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
		throw error(400, 'Invalid amount!');
	}

	// Stripe and many payment systems expect integer amounts, not floats.
	const amountCents = Math.round(amount * 100);

	// For Stripe minimals
	if (amountCents < 50) {
		throw error(400, 'Amount too small!');
	}

	try {
		donation = createDonation({
			payerEmail: email,
			amountCents,
			currency: 'eur'
		});
	} catch (e) {
		console.error('createDonation failed:', e);
		throw error(500, 'Could not create donation record!');
	}

	try {
		const session = await stripe.checkout.sessions.create({
			mode: 'payment',
			customer_email: email,
			line_items: [
				{
					price_data: {
						currency: 'eur',
						product_data: {
							name: 'Donation'
						},
						unit_amount: amountCents
					},
					quantity: 1
				}
			],
			metadata: {
				donationId: donation.id
			},
			success_url: `${appBaseUrl}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: `${appBaseUrl}/donate/cancel?session_id={CHECKOUT_SESSION_ID}`
		});

		if (!session.id || !session.url) {
			throw new Error('Stripe session missing id/url');
		}

		updateDonationSessionId(donation.id, session.id);

		return json({
			ok: true,
			donationId: donation.id,
			checkoutUrl: session.url
		});
	} catch (e) {
		setDonationStatus(donation.id, 'FAILED');
		console.error('create-checkout failed:', e);
		throw error(500, 'Could not create checkout session');
	}
}
