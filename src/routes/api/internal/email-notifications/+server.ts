import { authRequest } from '$lib/server/basic-auth';
import db from '$lib/server/db.js';
import { json } from '@sveltejs/kit';

export function GET({ request }) {
	const authResponse = authRequest(request);
	if (authResponse) return authResponse;

	const items = db.prepare(`SELECT * FROM email_notifications ORDER BY created_at DESC`).all();
	return json({ items });
}
