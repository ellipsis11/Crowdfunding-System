<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	let seconds: number = 5;

	onMount(() => {
		const interval = setInterval(() => {
			seconds -= 1;

			if (seconds <= 0) {
				clearInterval(interval);
				// Replaces the current browser history entry instead of adding a new one
				goto('/', { replaceState: true });
			}
		}, 1000);

		return () => clearInterval(interval);
	});
</script>

<a href="/">Redirecting to home in ({seconds}s)</a>

<style>
	a {
		display: inline-block;
		padding: 0.75rem 1rem;
		border-radius: 10px;
		text-decoration: none;
		background: #111;
		color: white;
	}
</style>
