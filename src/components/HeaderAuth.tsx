"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function HeaderAuth() {
	const supabase = getSupabaseBrowserClient();
	const [signedIn, setSignedIn] = useState(false);

	useEffect(() => {
		let mounted = true;
		supabase.auth.getSession().then(({ data }) => {
			if (!mounted) return;
			setSignedIn(!!data.session);
		});
		const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
			setSignedIn(!!session);
		});
		return () => {
			mounted = false;
			sub.subscription.unsubscribe();
		};
	}, [supabase]);

	async function handleLogout() {
		await supabase.auth.signOut();
		// Refresh to update server components
		window.location.assign("/");
	}

	if (!signedIn) {
		return <Link href="/auth" className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Sign in</Link>;
	}

	return (
		<div className="flex items-center gap-1">
			<Link href="/profile" className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Profile</Link>
			<button onClick={handleLogout} className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Logout</button>
		</div>
	);
}
