# Crowdfunding Information System

Web system for processing donations, handling payments, and sending confirmation emails.

The system simulates a real donation flow where users submit donation information, payments are processed through a payment service, and successful transactions trigger confirmation emails.

## Tech Stack

- SvelteKit
- TypeScript
- SQLite
- Stripe API
- Nodemailer
- REST APIs
- Webhooks

## Features

### Donation Processing

- Donation form submission and validation
- Donation record creation and storage
- Payment initialization requests
- Payment confirmation handling through webhooks
- Donation status tracking
- REST APIs for administration and external integrations, protected with Basic Authentication

### Payment Processing (Simulation)

Simulated payment provider service.

Features:

- Payment session / transaction ID generation
- Payment initialization processing
- Payment status management
- Webhook notifications to donation service

### Email Processing

Service responsible for sending payment confirmation emails to donators.

Features:

- Email generation and sending
- Email delivery status tracking

## Main Page
<img width="1279" height="698" alt="Image" src="https://github.com/user-attachments/assets/b8051f81-fa93-416b-9a44-b7ce9a5b3886" />
