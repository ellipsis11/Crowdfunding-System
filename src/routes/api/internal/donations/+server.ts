import { authRequest } from '$lib/server/basic-auth.js';
import db from '$lib/server/db.js';
import { json } from '@sveltejs/kit';

export function GET({ request }) {
	const authResponse = authRequest(request);
	if (authResponse) return authResponse;

	const items = db
		.prepare(
			`SELECT * FROM donations
			 ORDER BY created_at DESC`
		)
		.all();

	return json({ items });
}
