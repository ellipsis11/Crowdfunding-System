<script lang="ts">
	import { toast } from '$lib';
	import DonateForm from '$lib/components/DonateForm.svelte';
	import Toast from '$lib/components/toast.svelte';

	let loading = $state<boolean>(false);

	async function onSubmit(amount: number, email: string) {
		loading = true;
		try {
			const res = await fetch('/api/donations/create-checkout', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ amount, email })
			});
			const data = await res.json();

			if (!res.ok) {
				toast.error(data.message ?? 'Failed to create checkout session');
				return;
			}
			window.location.href = data.checkoutUrl;
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Unknown error');
			loading = false;
		}
	}
</script>

<DonateForm {onSubmit} {loading} />
<Toast />
