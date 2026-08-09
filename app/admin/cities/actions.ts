"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

async function requireUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return supabase;
}

export async function addCity(formData: FormData) {
  const supabase = await requireUser();

  const countryId = String(formData.get("country_id") || "");
  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "📍").trim();

  if (!countryId || !name) return;

  const { error } = await supabase
    .from("cities")
    .insert({
      country_id: Number(countryId),
      name,
      emoji: emoji || "📍",
    });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/cities");
  revalidatePath(`/country/${countryId}`);
}

export async function updateCity(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const countryId = String(formData.get("country_id") || "");
  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "📍").trim();

  if (!id || !countryId || !name) return;

  const { error } = await supabase
    .from("cities")
    .update({
      country_id: Number(countryId),
      name,
      emoji: emoji || "📍",
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/cities");
  revalidatePath(`/country/${countryId}`);
}

export async function deleteCity(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const countryId = String(formData.get("country_id") || "");

  if (!id) return;

  const { error } = await supabase
    .from("cities")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/cities");

  if (countryId) {
    revalidatePath(`/country/${countryId}`);
  }
}
