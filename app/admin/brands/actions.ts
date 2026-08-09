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

export async function addBrand(formData: FormData) {
  const supabase = await requireUser();

  const categoryId = String(formData.get("category_id") || "");
  const name = String(formData.get("name") || "").trim();
  const type = String(formData.get("type") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!categoryId || !name) return;

  const { error } = await supabase
    .from("brands")
    .insert({
      category_id: Number(categoryId),
      name,
      type: type || null,
      description: description || null,
    });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/brands");
  revalidatePath(`/category/${categoryId}`);
}

export async function updateBrand(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const categoryId = String(formData.get("category_id") || "");
  const name = String(formData.get("name") || "").trim();
  const type = String(formData.get("type") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!id || !categoryId || !name) return;

  const { error } = await supabase
    .from("brands")
    .update({
      category_id: Number(categoryId),
      name,
      type: type || null,
      description: description || null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/brands");
  revalidatePath(`/category/${categoryId}`);
  revalidatePath(`/brand/${id}`);
}

export async function deleteBrand(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const categoryId = String(formData.get("category_id") || "");

  if (!id) return;

  const { error } = await supabase
    .from("brands")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/brands");

  if (categoryId) {
    revalidatePath(`/category/${categoryId}`);
  }
}
