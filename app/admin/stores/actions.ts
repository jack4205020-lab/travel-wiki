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

export async function addStore(formData: FormData) {
  const supabase = await requireUser();

  const brandId = String(formData.get("brand_id") || "");
  const name = String(formData.get("name") || "").trim();
  const area = String(formData.get("area") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const hours = String(formData.get("hours") || "").trim();

  const nearestStation = String(
    formData.get("nearest_station") || ""
  ).trim();

  const stationLine = String(
    formData.get("station_line") || ""
  ).trim();

  const stationExit = String(
    formData.get("station_exit") || ""
  ).trim();

  const walkMinutesRaw = String(
    formData.get("station_walk_minutes") || ""
  ).trim();

  const naverMapUrl = String(
    formData.get("naver_map_url") || ""
  ).trim();

  const googleMapUrl = String(
    formData.get("google_map_url") || ""
  ).trim();

  if (!brandId || !name) return;

  const walkMinutes =
    walkMinutesRaw === ""
      ? null
      : Number(walkMinutesRaw);

  const { error } = await supabase
    .from("stores")
    .insert({
      brand_id: Number(brandId),
      name,
      area: area || null,
      address: address || null,
      hours: hours || null,
      nearest_station: nearestStation || null,
      station_line: stationLine || null,
      station_exit: stationExit || null,
      station_walk_minutes:
        Number.isNaN(walkMinutes)
          ? null
          : walkMinutes,
      naver_map_url: naverMapUrl || null,
      google_map_url: googleMapUrl || null,
    });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/stores");
  revalidatePath(`/brand/${brandId}`);
}

export async function updateStore(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const brandId = String(formData.get("brand_id") || "");
  const name = String(formData.get("name") || "").trim();
  const area = String(formData.get("area") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const hours = String(formData.get("hours") || "").trim();

  const nearestStation = String(
    formData.get("nearest_station") || ""
  ).trim();

  const stationLine = String(
    formData.get("station_line") || ""
  ).trim();

  const stationExit = String(
    formData.get("station_exit") || ""
  ).trim();

  const walkMinutesRaw = String(
    formData.get("station_walk_minutes") || ""
  ).trim();

  const naverMapUrl = String(
    formData.get("naver_map_url") || ""
  ).trim();

  const googleMapUrl = String(
    formData.get("google_map_url") || ""
  ).trim();

  if (!id || !brandId || !name) return;

  const walkMinutes =
    walkMinutesRaw === ""
      ? null
      : Number(walkMinutesRaw);

  const { error } = await supabase
    .from("stores")
    .update({
      brand_id: Number(brandId),
      name,
      area: area || null,
      address: address || null,
      hours: hours || null,
      nearest_station: nearestStation || null,
      station_line: stationLine || null,
      station_exit: stationExit || null,
      station_walk_minutes:
        Number.isNaN(walkMinutes)
          ? null
          : walkMinutes,
      naver_map_url: naverMapUrl || null,
      google_map_url: googleMapUrl || null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/stores");
  revalidatePath(`/brand/${brandId}`);
}

export async function deleteStore(formData: FormData) {
  const supabase = await requireUser();

  const id = String(formData.get("id") || "");
  const brandId = String(formData.get("brand_id") || "");

  if (!id) return;

  const { error } = await supabase
    .from("stores")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/stores");

  if (brandId) {
    revalidatePath(`/brand/${brandId}`);
  }
}
