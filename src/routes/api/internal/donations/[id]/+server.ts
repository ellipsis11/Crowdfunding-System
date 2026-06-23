import { authRequest } from '$lib/server/basic-auth.js';
import db from '$lib/server/db.js';
import { error, json } from '@sveltejs/kit';

export function GET({ request, params }) {
	const authResponse = authRequest(request);
	if (authResponse) return authResponse;

	const donation = db.prepare(`SELECT * FROM donations WHERE id = ?`).get(params.id);
	if (!donation) throw error(404, 'Donation not found');

	const paymentEvents = db
		.prepare(`SELECT * FROM payment_events WHERE donation_id = ? ORDER BY created_at DESC`)
		.all(params.id);

	const emailNotifications = db
		.prepare(`SELECT * FROM email_notifications WHERE donation_id = ? ORDER BY created_at DESC`)
		.all(params.id);

	return json({ donation, paymentEvents, emailNotifications });
}
