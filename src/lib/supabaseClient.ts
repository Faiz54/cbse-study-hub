"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient {
	if (!browserClient) {
		const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
		const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
		browserClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
	}
	return browserClient;
}
