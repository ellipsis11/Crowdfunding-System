export type DonationStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELED';
export type EmailNotificationStatus = 'PENDING' | 'SENT' | 'FAILED';

export type Donation = {
	id: string;
	payerEmail: string;
	amountCents: number;
	currency: string;
	status: DonationStatus;
	stripeSessionId: string | null;
	createdAt: string;
	updatedAt: string;
};

export type DonationRow = {
	id: string;
	payer_email: string;
	amount_cents: number;
	currency: string;
	status: DonationStatus;
	stripe_session_id: string | null;
	created_at: string;
	updated_at: string;
};

export type PaymentEvent = {
	id: string;
	donationId: string;
	provider: string;
	providerEventId: string;
	eventType: string;
	paymentStatus: string;
	rawPayload: string;
	createdAt: string;
};

export type EmailNotification = {
	id: string;
	donationId: string;
	status: EmailNotificationStatus;
	errorMessage: string | null;
	createdAt: string;
};
