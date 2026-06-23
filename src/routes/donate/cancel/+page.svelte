<script lang="ts">
	import RedirectToHome from '$lib/components/RedirectToHome.svelte';
</script>

<div class="response-wrapper">
	<h1>Payment cancelled 🤨</h1>
	<h4>You cancelled the donation checkout.</h4>
	<RedirectToHome />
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
</style>
