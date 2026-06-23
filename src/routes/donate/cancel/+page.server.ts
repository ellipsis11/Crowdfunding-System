import {
	getDonationByStripeSessionId,
	setDonationStatus,
	parseSqliteDateUtc
} from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	const sessioId = url.searchParams.get('session_id');

	if (!sessioId) {
		return {
			ok: false,
			message: 'Missing session_id'
		};
	}

	const donation = getDonationByStripeSessionId(sessioId);
	if (!donation) {
		return {
			ok: false,
			message: 'Donation not found yet'
		};
	}

	const updatedAt = parseSqliteDateUtc(donation.updatedAt);
	const tenSecondsAgo = new Date(Date.now() - 10 * 1000);
	if (updatedAt < tenSecondsAgo) {
		throw redirect(303, '/');
	}

	setDonationStatus(donation.id, 'CANCELED');

	return {
		ok: true,
		donation: {
			id: donation.id,
			status: donation.status
		}
	};
}
