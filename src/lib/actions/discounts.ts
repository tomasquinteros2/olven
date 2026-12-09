"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type DiscountState = { ok: boolean; message: string };

function parseDiscountPercent(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!raw) return { percent: null, error: null };
  const percent = Number(raw);
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    return { percent: null, error: "Ingresá un porcentaje entre 0 y 100." };
  }
  return { percent: percent === 0 ? null : percent, error: null };
}

function revalidateDiscountPages() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/catalogo/[categoria]", "page");
}

export async function updateStoreDiscount(
  _prev: DiscountState,
  formData: FormData,
): Promise<DiscountState> {
  const name = String(formData.get("name") ?? "").trim();
  const { percent, error: percentError } = parseDiscountPercent(formData.get("discount_percent"));
  if (percentError) return { ok: false, message: percentError };
  if (percent !== null && !name) return { ok: false, message: "Ingresá el nombre del evento." };

  const supabase = createSupabaseServerClient();
  const result = percent === null
    ? await supabase.from("store_discounts").delete().eq("id", true)
    : await supabase.from("store_discounts").upsert(
      { id: true, name, discount_percent: percent, updated_at: new Date().toISOString() },
      { onConflict: "id" },
    );
  if (result.error) {
    return { ok: false, message: `No se pudo guardar la promoción: ${result.error.message}` };
  }

  revalidateDiscountPages();
  return {
    ok: true,
    message: percent === null ? "Promoción general desactivada." : "Promoción general guardada.",
  };
}

export async function updateCategoryDiscount(
  _prev: DiscountState,
  formData: FormData,
): Promise<DiscountState> {
  const id = String(formData.get("id") ?? "").trim();
  const { percent, error: percentError } = parseDiscountPercent(formData.get("discount_percent"));
  if (!id) return { ok: false, message: "No se indicó la categoría." };
  if (percentError) return { ok: false, message: percentError };

  const { data, error } = await createSupabaseServerClient()
    .from("categories")
    .update({ discount_percent: percent })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, message: `No se pudo guardar el descuento: ${error.message}` };
  if (!data) return { ok: false, message: "No se encontró la categoría." };

  revalidateDiscountPages();
  return {
    ok: true,
    message: percent === null ? "Descuento de categoría desactivado." : "Descuento de categoría guardado.",
  };
}
