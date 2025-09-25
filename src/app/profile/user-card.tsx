"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function ClientUserCard() {
	const supabase = getSupabaseBrowserClient();
	const [email, setEmail] = useState<string | null>(null);

	useEffect(() => {
		supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
	}, [supabase]);

	async function onLogout() {
		await supabase.auth.signOut();
		window.location.assign("/");
	}

	return (
		<div className="rounded-md border border-black/10 bg-white p-3 flex items-center justify-between">
			<div className="text-sm">
				<div className="font-medium">Signed in</div>
				<div className="text-black/70">{email ?? ""}</div>
			</div>
			<button onClick={onLogout} className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Logout</button>
		</div>
	);
}
