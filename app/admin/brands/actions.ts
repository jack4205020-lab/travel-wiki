"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const IMAGE_BUCKET = "brand-images";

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

function textValue(
  formData: FormData,
  name: string
) {
  return String(
    formData.get(name) || ""
  ).trim();
}

function numberOrNull(value: string) {
  if (!value) {
    return null;
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    return null;
  }

  return number;
}

async function uploadBrandImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File
) {
  if (!file || file.size === 0) {
    return null;
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "圖片格式只接受 JPG、PNG、WebP"
    );
  }

  // 建議單張壓在 800 KB 以下，
  // 避免圖片太大，也比較適合網站使用。
  const maxSize = 800 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      "圖片太大，請壓縮到 800 KB 以下"
    );
  }

  const extension =
    file.name.split(".").pop()?.toLowerCase() ||
    "jpg";

  const safeFileName =
    `${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const filePath =
    `brands/${safeFileName}`;

  const { error: uploadError } =
    await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(
        filePath,
        file,
        {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        }
      );

  if (uploadError) {
    throw new Error(
      `圖片上傳失敗：${uploadError.message}`
    );
  }

  const {
    data: publicUrlData,
  } = supabase.storage
    .from(IMAGE_BUCKET)
    .getPublicUrl(filePath);

  return {
    path: filePath,
    url: publicUrlData.publicUrl,
  };
}

export async function addBrand(
  formData: FormData
) {
  const supabase = await requireUser();

  const categoryId =
    textValue(formData, "category_id");

  const name =
    textValue(formData, "name");

  const type =
    textValue(formData, "type");

  const description =
    textValue(formData, "description");

  const area =
    textValue(formData, "area");

  const address =
    textValue(formData, "address");

  const hours =
    textValue(formData, "hours");

  const nearestStation =
    textValue(
      formData,
      "nearest_station"
    );

  const stationLine =
    textValue(
      formData,
      "station_line"
    );

  const stationExit =
    textValue(
      formData,
      "station_exit"
    );

  const walkMinutes =
    numberOrNull(
      textValue(
        formData,
        "station_walk_minutes"
      )
    );

  const naverMapUrl =
    textValue(
      formData,
      "naver_map_url"
    );

  const googleMapUrl =
    textValue(
      formData,
      "google_map_url"
    );

  const image =
    formData.get("image");

  if (!categoryId || !name) {
    return;
  }

  let uploadedImage:
    | {
        path: string;
        url: string;
      }
    | null = null;

  if (
    image instanceof File &&
    image.size > 0
  ) {
    uploadedImage =
      await uploadBrandImage(
        supabase,
        image
      );
  }

  const { error } = await supabase
    .from("brands")
    .insert({
      category_id: Number(categoryId),
      name,
      type: type || null,
      description:
        description || null,

      image_url:
        uploadedImage?.url || null,

      image_path:
        uploadedImage?.path || null,

      area: area || null,
      address: address || null,
      hours: hours || null,

      nearest_station:
        nearestStation || null,

      station_line:
        stationLine || null,

      station_exit:
        stationExit || null,

      station_walk_minutes:
        walkMinutes,

      naver_map_url:
        naverMapUrl || null,

      google_map_url:
        googleMapUrl || null,
    });

  if (error) {
    if (uploadedImage?.path) {
      await supabase.storage
        .from(IMAGE_BUCKET)
        .remove([
          uploadedImage.path,
        ]);
    }

    throw new Error(error.message);
  }

  revalidatePath(
    "/admin/brands"
  );

  revalidatePath(
    `/category/${categoryId}`
  );
}

export async function updateBrand(
  formData: FormData
) {
  const supabase = await requireUser();

  const id =
    textValue(formData, "id");

  const categoryId =
    textValue(
      formData,
      "category_id"
    );

  const name =
    textValue(formData, "name");

  const type =
    textValue(formData, "type");

  const description =
    textValue(
      formData,
      "description"
    );

  const area =
    textValue(formData, "area");

  const address =
    textValue(
      formData,
      "address"
    );

  const hours =
    textValue(formData, "hours");

  const nearestStation =
    textValue(
      formData,
      "nearest_station"
    );

  const stationLine =
    textValue(
      formData,
      "station_line"
    );

  const stationExit =
    textValue(
      formData,
      "station_exit"
    );

  const walkMinutes =
    numberOrNull(
      textValue(
        formData,
        "station_walk_minutes"
      )
    );

  const naverMapUrl =
    textValue(
      formData,
      "naver_map_url"
    );

  const googleMapUrl =
    textValue(
      formData,
      "google_map_url"
    );

  const image =
    formData.get("image");

  if (
    !id ||
    !categoryId ||
    !name
  ) {
    return;
  }

  const {
    data: oldBrand,
    error: oldBrandError,
  } = await supabase
    .from("brands")
    .select(
      `
      image_url,
      image_path
      `
    )
    .eq("id", id)
    .single();

  if (oldBrandError) {
    throw new Error(
      oldBrandError.message
    );
  }

  let newImage:
    | {
        path: string;
        url: string;
      }
    | null = null;

  if (
    image instanceof File &&
    image.size > 0
  ) {
    newImage =
      await uploadBrandImage(
        supabase,
        image
      );
  }

  const { error } = await supabase
    .from("brands")
    .update({
      category_id:
        Number(categoryId),

      name,

      type:
        type || null,

      description:
        description || null,

      area:
        area || null,

      address:
        address || null,

      hours:
        hours || null,

      nearest_station:
        nearestStation || null,

      station_line:
        stationLine || null,

      station_exit:
        stationExit || null,

      station_walk_minutes:
        walkMinutes,

      naver_map_url:
        naverMapUrl || null,

      google_map_url:
        googleMapUrl || null,

      ...(newImage
        ? {
            image_url:
              newImage.url,

            image_path:
              newImage.path,
          }
        : {}),
    })
    .eq("id", id);

  if (error) {
    if (newImage?.path) {
      await supabase.storage
        .from(IMAGE_BUCKET)
        .remove([
          newImage.path,
        ]);
    }

    throw new Error(
      error.message
    );
  }

  // DB 更新成功後才刪舊圖
  if (
    newImage &&
    oldBrand?.image_path
  ) {
    await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([
        oldBrand.image_path,
      ]);
  }

  revalidatePath(
    "/admin/brands"
  );

  revalidatePath(
    `/category/${categoryId}`
  );

  revalidatePath(
    `/brand/${id}`
  );
}

export async function removeBrandImage(
  formData: FormData
) {
  const supabase =
    await requireUser();

  const id =
    textValue(formData, "id");

  const categoryId =
    textValue(
      formData,
      "category_id"
    );

  if (!id) {
    return;
  }

  const { data: brand } =
    await supabase
      .from("brands")
      .select(
        `
        image_path
        `
      )
      .eq("id", id)
      .single();

  const { error } =
    await supabase
      .from("brands")
      .update({
        image_url: null,
        image_path: null,
      })
      .eq("id", id);

  if (error) {
    throw new Error(
      error.message
    );
  }

  if (brand?.image_path) {
    await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([
        brand.image_path,
      ]);
  }

  revalidatePath(
    "/admin/brands"
  );

  if (categoryId) {
    revalidatePath(
      `/category/${categoryId}`
    );
  }

  revalidatePath(
    `/brand/${id}`
  );
}

export async function deleteBrand(
  formData: FormData
) {
  const supabase =
    await requireUser();

  const id =
    textValue(formData, "id");

  const categoryId =
    textValue(
      formData,
      "category_id"
    );

  if (!id) {
    return;
  }

  const { data: brand } =
    await supabase
      .from("brands")
      .select(
        `
        image_path
        `
      )
      .eq("id", id)
      .single();

  const { error } =
    await supabase
      .from("brands")
      .delete()
      .eq("id", id);

  if (error) {
    throw new Error(
      error.message
    );
  }

  if (brand?.image_path) {
    await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([
        brand.image_path,
      ]);
  }

  revalidatePath(
    "/admin/brands"
  );

  if (categoryId) {
    revalidatePath(
      `/category/${categoryId}`
    );
  }
}
