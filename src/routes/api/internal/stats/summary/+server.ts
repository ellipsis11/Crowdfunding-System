import { authRequest } from '$lib/server/basic-auth.js';
import db from '$lib/server/db.js';
import { json } from '@sveltejs/kit';

export function GET({ request }) {
	const authResponse = authRequest(request);
	if (authResponse) return authResponse;

	const total = db.prepare(`SELECT COUNT(*) AS n FROM donations`).get() as any;
	const paid = db.prepare(`SELECT COUNT(*) AS n FROM donations WHERE status = 'PAID'`).get() as any;
	const pending = db
		.prepare(`SELECT COUNT(*) AS n FROM donations WHERE status = 'PENDING'`)
		.get() as any;
	const failed = db
		.prepare(`SELECT COUNT(*) AS n FROM donations WHERE status = 'FAILED'`)
		.get() as any;
	const sumPaid = db
		.prepare(
			`SELECT COALESCE(SUM(amount_cents), 0) AS sumCents FROM donations WHERE status = 'PAID'`
		)
		.get() as any;

	return json({
		total: total.n,
		paid: paid.n,
		pending: pending.n,
		failed: failed.n,
		sumPaid: Number(sumPaid.sumCents) / 100
	});
}
