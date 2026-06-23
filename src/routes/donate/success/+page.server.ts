import { getDonationByStripeSessionId, parseSqliteDateUtc } from '$lib/server/db';
import { redirect } from '@sveltejs/kit';

export type LoadData =
	| { ok: false; message: string }
	| {
			ok: true;
			donation: {
				id: string;
				email: string;
				amountCents: number;
				status: string;
			};
	  };

export function load({ url }): LoadData {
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

	return {
		ok: true,
		donation: {
			id: donation.id,
			email: donation.payerEmail,
			amountCents: donation.amountCents,
			status: 'PENDING'
		}
	};
}
