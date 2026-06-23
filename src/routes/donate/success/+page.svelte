<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from '$lib';
	import RedirectToHome from '$lib/components/RedirectToHome.svelte';

	let { data } = $props();
	let donation = $derived(data.donation);
	let loading = $state(false);

	onMount(() => {
		if (!data.ok || !donation || donation.status !== 'PENDING') return;
		let stopped = false;
		let tries = 0;
		let timer: ReturnType<typeof setInterval>;
		const checkStatus = async () => {
			if (stopped) return;
			tries += 1;
			loading = true;

			try {
				const res = await fetch(`/api/donations/${donation!.id}`);
				if (!res.ok) return;

				const newData = await res.json();
				donation = newData;

				if (newData.status === 'PAID' || newData.status === 'FAILED') {
					stopped = true;
					clearInterval(timer);
				}

				if (tries >= 30) {
					if (donation) donation.status = 'TIMED_OUT';
					stopped = true;
					loading = false;
					clearInterval(timer);
				}
			} catch (e) {
				toast.error(e instanceof Error ? e.message : 'Unknown error');
			}
		};

		setTimeout(checkStatus, 1500);
		timer = setInterval(checkStatus, 2000);

		return () => {
			stopped = true;
			clearInterval(timer);
		};
	});
</script>

<div class="response-wrapper">
	{#if !data.ok}
		<h1>Donation failed 😞</h1>
		<p>{data.message}</p>
	{:else}
		<h1>Thank, you!</h1>
		<p>Your payment was submitted successfully!</p>
		<p>Payment Status: <b>{donation!.status}</b></p>
		<div class="result-box">
			{#if donation!.status === 'PENDING'}
				<div class="spinner"></div>
				<div class="pending-text">
					<p class="title">Payment confirmation is being processed...</p>
					<p class="hint">This may take a few seconds. The page can refresh automatically.</p>
				</div>
			{:else if donation!.status === 'PAID'}
				<p>✅ Payment confirmed. Thank you for your donation!</p>
			{:else if donation!.status === 'TIMED_OUT'}
				<p>❌ Payment timed out.</p>
			{/if}
		</div>
		{#if donation!.status !== 'PENDING'}
			<RedirectToHome />
		{/if}
	{/if}
</div>

<style>
	.response-wrapper {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		justify-content: center;
		align-items: center;
		width: 100%;
		min-height: 100vh;
		background-color: #70c270;
	}

	h1 {
		font-size: 5rem;
		margin-bottom: 1rem;
	}

	.result-box {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 16px;
		border: 1px solid #ffffffb8;
		border-radius: 10px;
		background: #ffffffb8;
	}

	.spinner {
		width: 18px;
		height: 18px;
		border: 2px solid #d1d5db;
		border-top-color: #111827;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	.pending-text .title {
		font-weight: 600;
		color: #111827;
		animation: pulseText 1.5s ease-in-out infinite;
	}

	.pending-text .hint {
		margin: 4px 0 0;
		font-size: 0.9rem;
		color: #6b7280;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes pulseText {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.7;
		}
	}
</style>
