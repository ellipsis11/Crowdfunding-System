import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import type {
	DonationStatus,
	EmailNotificationStatus,
	Donation,
	DonationRow,
	PaymentEvent,
	EmailNotification
} from './types';

/** DB INIT */
const db = new Database('database.sqlite');
const schemaPath = path.resolve('src/lib/server/schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schemaSql);

function newId(): string {
	return crypto.randomUUID();
}

function newDate(): string {
	return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

export function parseSqliteDateUtc(value: string): Date {
	const [datePart, timePart] = value.split(' ');
	const [year, month, day] = datePart.split('-').map(Number);
	const [hour, minute, second] = timePart.split(':').map(Number);

	return new Date(Date.UTC(year, month - 1, day, hour, minute, second));
}

/** Create donation (before Stripe Checkout session) */
export function createDonation(input: {
	payerEmail: string;
	amountCents: number;
	currency?: string;
}): Donation {
	const id = newId();

	const stmt = db.prepare(`
    INSERT INTO donations (
      id, payer_email, amount_cents, currency, status, stripe_session_id, updated_at
    ) VALUES (
     @id, @payer_email, @amount_cents, @currency, @status, @stripe_session_id, @updated_at
    )
  `);

	stmt.run({
		id,
		payer_email: input.payerEmail,
		amount_cents: input.amountCents,
		currency: input.currency ?? 'eur',
		status: 'PENDING',
		stripe_session_id: null,
		updated_at: newDate()
	});
	return getDonationById(id.toString())!;
}

/** Saving Stripe session id after creating Checkout Session */
export function updateDonationSessionId(donationId: string, stripeSessionId: string): void {
	const stmt = db.prepare(`
    UPDATE donations
    SET stripe_session_id = ?, updated_at = ?
    WHERE id = ?
  `);

	const result = stmt.run(stripeSessionId, newDate(), donationId);
	if (result.changes === 0) {
		throw new Error(`Donation not found: ${donationId}`);
	}
}

export function setDonationStatus(donationId: string, status: DonationStatus): void {
	const stmt = db.prepare(`
		UPDATE donations
		SET status = ?, updated_at = ?
		WHERE id = ?
	`);

	const result = stmt.run(status, newDate(), donationId);

	if (result.changes === 0) {
		throw new Error(`Donation not found: ${donationId}`);
	}
}

/**
 * Insert payment event (idempotency via UNIQUE provider_event_id)
 * Stripe etc. sends same event again sometimes.
 */
export function insertPaymentEvent(input: {
	donationId: string;
	provider?: string;
	providerEventId: string;
	eventType: string;
	paymentStatus: string;
	rawPayload: string;
}): { inserted: boolean; row?: PaymentEvent } {
	const id = newId();
	try {
		const stmt = db.prepare(`
      INSERT INTO payment_events (
        id, donation_id, provider, provider_event_id, event_type, payment_status, raw_payload
      ) VALUES (
          @id, @donation_id, @provider, @provider_event_id, @event_type, @payment_status, @raw_payload
       )
    `);
		stmt.run({
			id,
			donation_id: input.donationId,
			provider: input.provider ?? 'stripe',
			provider_event_id: input.providerEventId,
			event_type: input.eventType,
			payment_status: input.paymentStatus,
			raw_payload: input.rawPayload
		});

		return { inserted: true, row: getPaymentEventByProviderEventId(input.providerEventId)! };
	} catch (e: any) {
		if (String(e?.code).includes('SQLITE_CONSTRAINT')) {
			return { inserted: true };
		}
		throw e;
	}
}

export function insertEmailNotification(input: {
	donationId: string;
	status: EmailNotificationStatus;
	errorMessage: string | null;
}): void {
	const id = crypto.randomUUID();

	const stmt = db.prepare(`
		INSERT INTO email_notifications (
			id, donation_id, status, error_message, created_at
		) VALUES (
		 		@id, @donation_id, @status, @error_message, @created_at
		 )
	`);

	const result = stmt.run({
		id,
		donation_id: input.donationId,
		status: input.status,
		error_message: input.errorMessage,
		created_at: newDate()
	});
}

export function getDonationById(id: string): Donation | undefined {
	const stmt = db.prepare(`SELECT * FROM donations WHERE id = ?`);
	const row = stmt.get(id) as DonationRow | undefined;
	if (!row) return undefined;
	return {
		id: row.id,
		payerEmail: row.payer_email,
		amountCents: row.amount_cents,
		currency: row.currency,
		status: row.status,
		stripeSessionId: row.stripe_session_id,
		createdAt: row.created_at,
		updatedAt: row.updated_at
	};
}

export function getDonationByStripeSessionId(stripeSessionId: string): Donation | undefined {
	const stmt = db.prepare(`SELECT * FROM donations WHERE stripe_session_id = ?`);
	const row = stmt.get(stripeSessionId) as DonationRow | undefined;
	if (!row) return undefined;
	return {
		id: row.id,
		payerEmail: row.payer_email,
		amountCents: row.amount_cents,
		currency: row.currency,
		status: row.status,
		stripeSessionId: row.stripe_session_id,
		createdAt: row.created_at,
		updatedAt: row.updated_at
	};
}

export function getPaymentEventByProviderEventId(
	providerEventId: string
): PaymentEvent | undefined {
	const stmt = db.prepare(`SELECT * FROM payment_events WHERE provider_event_id = ?`);
	return stmt.get(providerEventId) as PaymentEvent | undefined;
}

export function listDonations(limit = 10, offset = 0): Donation[] {
	const stmt = db.prepare(`
    SELECT * FROM donations
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `);
	return stmt.all(limit, offset) as Donation[];
}

export default db;
