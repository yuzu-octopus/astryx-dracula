// Fake-auth pause shared by the four login templates (login, login-card,
// login-split, login-sso). Fixed 2s: plain Promise + setTimeout (no ES2024
// Promise.withResolvers — the ES2022 target breaks strict consumers).
import { AUTH_ERROR_MESSAGE } from "astryx-dracula/shared/auth-copy";
import { useState, useTransition } from "react";

export function demoLogin(): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, 2000));
}

// Shared credential-form state for the login family: email/password/error
// plus the transition-backed fake submit. login-split and login-sso take
// this hook; login/login-card keep their inline state and await demoLogin
// in their own startTransition. The setters clear error, matching every
// template's previous onChange handling.
export function useLoginForm() {
	const [email, setEmailState] = useState("");
	const [password, setPasswordState] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isLoading, startTransition] = useTransition();

	const setEmail = (value: string) => {
		setEmailState(value);
		setError(null);
	};
	const setPassword = (value: string) => {
		setPasswordState(value);
		setError(null);
	};
	// Bare fake submit (no credential check) — login-sso's provider-confirm
	// step, which has no fields left to validate.
	const runDemoLogin = (onDone?: () => void) => {
		startTransition(async () => {
			await demoLogin();
			onDone?.();
		});
	};
	// Credential-validating submit for the password pages. onDone runs after
	// the pause, for templates that surface a post-submit message.
	const submit = (onDone?: () => void) => {
		if (!email || !password) {
			setError(AUTH_ERROR_MESSAGE);
			return;
		}
		setError(null);
		runDemoLogin(onDone);
	};

	return {
		email,
		password,
		error,
		isLoading,
		setEmail,
		setPassword,
		setError,
		submit,
		runDemoLogin,
	};
}
