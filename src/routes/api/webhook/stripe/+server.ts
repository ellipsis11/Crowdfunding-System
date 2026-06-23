import { json, error } from '@sveltejs/kit';
import Stripe from 'stripe';
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET_KEY } from '$env/static/private';
import {
	getDonationById,
	insertEmailNotification,
	insertPaymentEvent,
	setDonationStatus
} from '$lib/server/db';
import { sendDonationThanksEmail } from '$lib/server/email.js';

const stripeSecretKey = STRIPE_SECRET_KEY;
const stripeWebhookSecret = STRIPE_WEBHOOK_SECRET_KEY;

if (!stripeSecretKey) throw new Error('Missing STRIPE_SECRET_KEY');
if (!stripeWebhookSecret) throw new Error('Missing STRIPE_WEBHOOK_SECRET');

const stripe = new Stripe(stripeSecretKey);

export async function POST({ request }) {
	const signature = request.headers.get('stripe-signature');
	if (!signature) throw error(400, 'Missing Stripe signature');

	// raw body for signature verification
	const rawBody = await request.text();

	let event: Stripe.Event;
	try {
		event = stripe.webhooks.constructEvent(rawBody, signature, stripeWebhookSecret);
	} catch (e) {
		console.error('Stripe signature verify failed:', e);
		throw error(400, 'Invalid signature');
	}
	try {
		// Handling checkout.session.completed
		if (event.type === 'checkout.session.completed') {
			const session = event.data.object as Stripe.Checkout.Session;
			const donationId = session.metadata?.donationId;

			if (!donationId) {
				console.warn('Missing donationId in session metadata:', session.id);
				return json({ ok: true, ignored: true, reason: 'missing donationId' });
			}

			// Inserting payment even first
			const inserted = insertPaymentEvent({
				donationId,
				provider: 'stripe',
				providerEventId: event.id,
				eventType: event.type,
				paymentStatus: session.payment_status ?? 'unknown',
				rawPayload: rawBody
			});

			// Duplicate event => already processed => return 200
			if (!inserted.inserted) {
				return json({ ok: true, duplicate: true });
			}

			setDonationStatus(donationId, 'PAID');

			try {
				const donation = getDonationById(donationId);
				if (!donation) throw error(404, 'Donation not found');
				console.log('Donation found for ID:', donationId, 'Email:', donation.payerEmail);

				sendDonationThanksEmail({
					toEmail: donation.payerEmail,
					amountCents: donation.amountCents,
					donationId
				});

				insertEmailNotification({
					donationId,
					status: 'SENT',
					errorMessage: null
				});
			} catch (e) {
				// Not returning for email send failed 500, because it's a webhook
				console.error('Email send failed:', e);

				try {
					insertEmailNotification({
						donationId,
						status: 'FAILED',
						errorMessage: e instanceof Error ? e.message : String(e)
					});
				} catch (logErr) {
					console.error('Failed to log email notification error:', logErr);
				}
			}

			return json({ ok: true });
		}

		// Handling checkout.session.expired (expired / failed)
		if (event.type === `checkout.session.expired`) {
			// Needed because event.data.object different
			const session = event.data.object as Stripe.Checkout.Session;
			const donationId = session.metadata?.donationId;

			if (!donationId) {
				console.warn('Missing donationId in session metadata:', session.id);
				return json({ ok: true, ignored: true, reason: 'missing donationId' });
			}

			const inserted = insertPaymentEvent({
				donationId,
				provider: 'stripe',
				providerEventId: event.id,
				eventType: event.type,
				paymentStatus: session.payment_status ?? 'unpaid',
				rawPayload: rawBody
			});

			if (!inserted.inserted) {
				return json({ ok: true, duplicate: true });
			}

			setDonationStatus(donationId, 'FAILED');
			return json({ ok: true });
		}

		// For unhandled events: acknowledge
		return json({ ok: true, ignored: true, eventType: event.type });
	} catch (e) {
		console.error('Webhook handler error:', e);
		throw error(500, 'Webhook processing failed');
	}
}
