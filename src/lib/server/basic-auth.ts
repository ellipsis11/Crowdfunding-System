import { BASIC_AUTH_USER, BASIC_AUTH_PASS } from '$env/static/private';

function unauthorized() {
	return new Response('Unauthorized', {
		status: 401,
		headers: { 'WWW-Authenticate': 'Basic realm="Admin"' }
	});
}

export function authRequest(request: Request): Response | null {
	const auth = request.headers.get('authorization');
	if (!auth?.startsWith('Basic ')) return unauthorized();

	const decoded = atob(auth.slice(6));
	const [username, password] = decoded.split(':');

	if (username !== BASIC_AUTH_USER || password !== BASIC_AUTH_PASS) return unauthorized();

	return null;
}
