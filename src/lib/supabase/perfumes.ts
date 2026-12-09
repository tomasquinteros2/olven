import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { getEffectiveDiscount } from "@/lib/pricing";
import { getStoreDiscount } from "@/lib/supabase/discounts";
import type { Perfume } from "@/types/perfume";

export async function getAllPerfumes(): Promise<Perfume[]> {
  if (!hasSupabaseConfig()) return [];
  const { data, error } = await createSupabaseServerClient()
    .from("perfumes")
    .select("id, name, subtitle, category, subcategory_id, price, discount_percent, is_in_stock, occasion, notes, image_url, created_at, subcategory:subcategories(id, slug, label)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar los perfumes: ${error.message}`);
  return data ?? [];
}

export async function getPerfumesByCategory(
  category: string,
  categoryDiscount: number | null,
): Promise<Perfume[]> {
  if (!hasSupabaseConfig()) {
    return [];
  }

  const supabase = createSupabaseServerClient();
  const [{ data, error }, storeDiscount] = await Promise.all([
    supabase
      .from("perfumes")
      .select("id, name, subtitle, category, subcategory_id, price, discount_percent, is_in_stock, occasion, notes, image_url, created_at, subcategory:subcategories(id, slug, label)")
      .eq("category", category)
      .order("created_at", { ascending: false }),
    getStoreDiscount(),
  ]);

  if (error) {
    throw new Error(`No se pudieron cargar los perfumes: ${error.message}`);
  }

  return (data ?? []).map((perfume) => ({
    ...perfume,
    effective_discount_percent: getEffectiveDiscount(
      perfume.discount_percent,
      categoryDiscount,
      storeDiscount?.discount_percent ?? null,
    ),
  }));
}
