"use client";

import { useActionState } from "react";
import { updateCategoryDiscount, updateStoreDiscount, type DiscountState } from "@/lib/actions/discounts";
import type { Category } from "@/types/catalog";
import type { StoreDiscount } from "@/types/discount";

const initialState: DiscountState = { ok: false, message: "" };

function CategoryDiscountForm({ category }: { category: Category }) {
  const [state, action, pending] = useActionState(updateCategoryDiscount, initialState);

  return (
    <form action={action} className="grid gap-3 rounded-2xl bg-white/60 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
      <input type="hidden" name="id" value={category.id} />
      <div>
        <p className="font-medium text-[#2b2420]">{category.label}</p>
        <p className="text-xs text-[#8d8178]">
          {category.discount_percent ? `Descuento actual: ${category.discount_percent}%` : "Sin descuento activo"}
        </p>
      </div>
      <label className="flex items-center gap-2 text-xs text-[#6d6259]">
        <span>Descuento</span>
        <input
          name="discount_percent"
          type="number"
          min="0"
          max="100"
          step="0.01"
          defaultValue={category.discount_percent ?? ""}
          placeholder="%"
          aria-label={`Descuento para ${category.label}`}
          className="w-24 rounded-full border border-[#d8cfc4] bg-white px-3 py-2 outline-none"
        />
        <span>%</span>
      </label>
      <button disabled={pending} className="rounded-full border border-[#8d8178] px-4 py-2 text-sm text-[#6d6259] disabled:opacity-60">
        {pending ? "Guardando..." : "Guardar"}
      </button>
      {state.message ? <p className={state.ok ? "text-sm text-emerald-700 sm:col-span-3" : "text-sm text-red-700 sm:col-span-3"}>{state.message}</p> : null}
    </form>
  );
}

export function AdminDiscountManager({
  categories,
  storeDiscount,
}: {
  categories: Category[];
  storeDiscount: StoreDiscount | null;
}) {
  const [storeState, storeAction, storePending] = useActionState(updateStoreDiscount, initialState);

  return (
    <section className="mb-16 grid gap-5 lg:grid-cols-2">
      <form action={storeAction} className="space-y-4 rounded-3xl bg-white/65 p-6 shadow-[0_12px_30px_rgba(90,70,50,0.06)] ring-1 ring-black/5">
        <div>
          <h3 className="font-serif text-2xl text-[#2b2420]">Promoción para toda la tienda</h3>
          <p className="mt-1 text-xs text-[#8d8178]">Ideal para eventos como Navidad. Se aplica si no hay una oferta más específica.</p>
        </div>
        <input
          name="name"
          defaultValue={storeDiscount?.name ?? ""}
          placeholder="Nombre del evento (ej. Navidad)"
          aria-label="Nombre del evento"
          className="w-full rounded-full border border-[#d8cfc4] bg-white/80 px-4 py-3 outline-none"
        />
        <label className="flex items-center gap-3 text-sm text-[#6d6259]">
          <span>Descuento general</span>
          <input
            name="discount_percent"
            type="number"
            min="0"
            max="100"
            step="0.01"
            defaultValue={storeDiscount?.discount_percent ?? ""}
            placeholder="%"
            aria-label="Descuento general en porcentaje"
            className="w-28 rounded-full border border-[#d8cfc4] bg-white/80 px-4 py-3 outline-none"
          />
          <span>%</span>
        </label>
        <p className="text-xs text-[#8d8178]">Dejá el porcentaje vacío para desactivar la promoción.</p>
        <button disabled={storePending} className="rounded-full bg-[#8d8178] px-5 py-3 text-sm tracking-wide text-white disabled:opacity-60">
          {storePending ? "Guardando..." : "Guardar promoción"}
        </button>
        {storeState.message ? <p className={storeState.ok ? "text-sm text-emerald-700" : "text-sm text-red-700"}>{storeState.message}</p> : null}
      </form>

      <div className="space-y-4 rounded-3xl bg-white/65 p-6 shadow-[0_12px_30px_rgba(90,70,50,0.06)] ring-1 ring-black/5">
        <div>
          <h3 className="font-serif text-2xl text-[#2b2420]">Descuentos por categoría</h3>
          <p className="mt-1 text-xs text-[#8d8178]">El porcentaje se aplica a todos los perfumes de esa categoría.</p>
        </div>
        {categories.length ? (
          <div className="space-y-3">
            {categories.map((category) => <CategoryDiscountForm key={category.id} category={category} />)}
          </div>
        ) : (
          <p className="text-sm text-[#6d6259]">Creá una categoría para poder asignarle un descuento.</p>
        )}
      </div>
    </section>
  );
}
