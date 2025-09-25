"use client";

import { getSupabaseBrowserClient } from "@/lib/supabaseClient";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";

export default function AuthPage() {
	const supabase = getSupabaseBrowserClient();
	return (
		<div className="max-w-md mx-auto">
			<h1 className="text-2xl font-semibold mb-4">Sign in</h1>
			<Auth
				supabaseClient={supabase}
				appearance={{ theme: ThemeSupa }}
				providers={["google"]}
				socialLayout="horizontal"
			/>
		</div>
	);
}
