<script lang="ts">
	let { onSubmit, loading } = $props<{
		onSubmit: (amount: number, email: string) => void;
		loading: boolean;
	}>();
	let amount = $state<number>();
	let email = $state<string>();
	let validated: boolean = false;
	let errors = $state<{ email?: string; amount?: string }>();

	function validateOnly() {
		errors = {};
		if (!email) {
			errors.email = 'Email is required';
		} else if (!/\S+@\S+\.\S+/.test(email)) {
			errors.email = 'Email is invalid';
		}
		if (!amount) {
			errors.amount = 'Amount is required';
		} else if (amount <= 0) {
			errors.amount = 'Amount must be greater than 0';
		}
		return Object.keys(errors).length === 0;
	}

	function validate() {
		validated = true;
		if (!validateOnly()) return;
		onSubmit(amount, email);
	}

	function maybeValidate() {
		if (!validated) return;
		validateOnly();
	}
</script>

<div class="form-wrapper">
	<form novalidate>
		<label for="email">Join our donation list and support our mission 💚</label>
		<div class="input-wrapper">
			<input
				type="email"
				name="email"
				id="email"
				placeholder="Email Address"
				bind:value={email}
				oninput={maybeValidate}
				autocomplete="email"
				required
			/>
			{#if errors?.email}
				<p class="error">{errors.email}</p>
			{/if}
		</div>
		<div class="input-wrapper">
			<input
				type="number"
				name="amount"
				id="amount"
				placeholder="Amount"
				bind:value={amount}
				oninput={maybeValidate}
				autocomplete="off"
				required
			/>
			{#if errors?.amount}
				<p class="error">{errors.amount}</p>
			{/if}
		</div>

		<button type="button" disabled={loading} onclick={validate}>
			{loading ? 'Redirecting...' : 'Donate'}
		</button>
	</form>
</div>

<style>
	.form-wrapper {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 100%;
		min-height: 100vh;
		background-color: #70c270;
	}

	form {
		max-width: 440px;
		padding: 2.5rem;
		border-radius: 10px;
		box-shadow: 0 40px 40px -20px rgba(0, 0, 0, 0.25);
		text-align: center;
		background-color: #fff;
	}

	form label[for='email'] {
		font-size: 2rem;
		font-weight: 700;
	}

	.input-wrapper {
		margin-bottom: 1rem;
	}

	form input {
		display: block;
		width: 100%;
		margin-top: 1.5rem;
		height: 2.5rem;
		border: none;
		border-bottom: 1px solid #ccc;
		outline: none;
		letter-spacing: 2px;
	}

	form input:focus {
		border-bottom: 2px solid #4db36f;
	}

	form button {
		width: 50%;
		padding: 0.6rem;
		border-radius: 7px;
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 2px;
		text-transform: uppercase;
		box-shadow: 0 5px 0 #3d8f58;
		border: none;
		background-color: #4db36f;
		color: #fff;
		cursor: pointer;
		transition: 0.2s;
	}

	form button:hover {
		box-shadow: 0 7px 0 #3d8f58;
		transform: translateY(-2px);
	}

	form button:active,
	form button:disabled {
		box-shadow: 0 2px 0 #3d8f58;
		transform: translateY(2px);
	}

	.error {
		text-align: left;
		margin-top: 0.5rem;
		font-size: 12px;
		color: #d33;
	}
</style>
