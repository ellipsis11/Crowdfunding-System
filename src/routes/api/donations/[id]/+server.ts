import { json, error } from '@sveltejs/kit';
import { getDonationById } from '$lib/server/db';

export async function GET({ params }) {
	const id = params.id;
	if (!id) throw error(400, 'Missing donation id');

	const donation = getDonationById(id);
	if (!donation) throw error(404, 'Donation not found');

	return json({
		id: donation.id,
		email: donation.payerEmail,
		amountCents: donation.amountCents,
		status: donation.status
	});
}
