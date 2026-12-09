import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import type { StoreDiscount } from "@/types/discount";

export async function getStoreDiscount(): Promise<StoreDiscount | null> {
  if (!hasSupabaseConfig()) return null;
  const { data, error } = await createSupabaseServerClient()
    .from("store_discounts")
    .select("id, name, discount_percent")
    .eq("id", true)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la promoción general: ${error.message}`);
  return data;
}
