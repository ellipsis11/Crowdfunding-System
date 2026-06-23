import db from '$lib/server/db';
import { authRequest } from '$lib/server/basic-auth';
import { json } from '@sveltejs/kit';

function csvEscape(v: any) {
	const s = String(v ?? '');
	return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export function GET({ request }) {
	const authResponse = authRequest(request);
	if (authResponse) return authResponse;
	const donations = db.prepare(`SELECT * FROM donations ORDER BY created_at DESC`).all() as any[];
	const header = [
		'id',
		'payer_email',
		'amount_cents',
		'currency',
		'status',
		'stripe_session_id',
		'created_at'
	];
	const lines = [header.join(',')];

	for (const d of donations) {
		lines.push(
			[
				d.id,
				d.payer_email,
				d.amount_cents,
				d.currency,
				d.status,
				d.stripe_session_id ?? '',
				d.created_at
			]
				.map(csvEscape)
				.join(',')
		);
	}

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': 'attachment; filename="donations.csv"'
		}
	});
}
