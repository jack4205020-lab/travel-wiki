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

export async function addCountry(formData: FormData) {
  const supabase = await requireUser();

  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "🌏").trim();

  if (!name) {
    return;
  }

  const { error } = await supabase
    .from("countries")
    .insert({
      name,
      emoji: emoji || "🌏",
    });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/countries");
}

export async function updateCountry(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "🌏").trim();

  if (!id || !name) {
    return;
  }

  const { error } = await supabase
    .from("countries")
    .update({
      name,
      emoji: emoji || "🌏",
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/countries");
}

export async function deleteCountry(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");

  if (!id) {
    return;
  }

  const { error } = await supabase
    .from("countries")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/countries");
}
