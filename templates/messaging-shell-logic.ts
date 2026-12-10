//   pure types and seed data for messaging-shell.tsx — no components render here; the tree lives in messaging-shell.tsx.
export interface User {
	name: string;
}

export const USERS: Record<string, User> = {
	mira: { name: "Mira Chen" },
	devon: { name: "Devon Park" },
	sasha: { name: "Sasha Ortiz" },
	you: { name: "Riley Quinn" },
};

export function displayName(userId: string): string {
	return USERS[userId]?.name ?? "Unknown";
}
