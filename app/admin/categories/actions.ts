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

export async function addCategory(formData: FormData) {
  const supabase = await requireUser();

  const cityId = String(formData.get("city_id") || "");
  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "📍").trim();

  if (!cityId || !name) return;

  const { error } = await supabase
    .from("categories")
    .insert({
      city_id: Number(cityId),
      name,
      emoji: emoji || "📍",
    });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/categories");
  revalidatePath(`/city/${cityId}`);
}

export async function updateCategory(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const cityId = String(formData.get("city_id") || "");
  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "📍").trim();

  if (!id || !cityId || !name) return;

  const { error } = await supabase
    .from("categories")
    .update({
      city_id: Number(cityId),
      name,
      emoji: emoji || "📍",
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/categories");
  revalidatePath(`/city/${cityId}`);
}

export async function deleteCategory(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const cityId = String(formData.get("city_id") || "");

  if (!id) return;

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/categories");

  if (cityId) {
    revalidatePath(`/city/${cityId}`);
  }
}
