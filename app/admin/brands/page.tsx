import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DeleteForm from "@/components/DeleteForm";

import {
  addBrand,
  updateBrand,
  deleteBrand,
} from "./actions";

export default async function BrandsAdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("id");

  const { data: brands, error } = await supabase
    .from("brands")
    .select("*")
    .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Link
          href="/admin"
          className="text-sm text-neutral-500 hover:text-black"
        >
          ← 返回管理後台
        </Link>

        <section className="py-12">
          <p className="text-sm font-semibold tracking-widest text-neutral-400">
            TRAVEL WIKI ADMIN
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            🏷️ 品牌管理
          </h1>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增品牌
          </h2>

          <form
            action={addBrand}
            className="mt-6 space-y-4"
          >
            <select
              name="category_id"
              required
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
            >
              <option value="">選擇分類</option>

              {categories?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.emoji} {category.name}
                </option>
              ))}
            </select>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                name="name"
                required
                placeholder="品牌名稱"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />

              <input
                type="text"
                name="type"
                placeholder="類型"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />
            </div>

            <textarea
              name="description"
              placeholder="品牌簡介"
              rows={4}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white"
            >
              新增品牌
            </button>
          </form>
        </section>

        {error ? (
          <p className="text-red-600">
            資料讀取失敗：{error.message}
          </p>
        ) : brands && brands.length > 0 ? (
          <section className="space-y-5">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="rounded-3xl border border-neutral-200 bg-white p-6"
              >
                <form
                  action={updateBrand}
                  className="space-y-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={brand.id}
                  />

                  <select
                    name="category_id"
                    defaultValue={brand.category_id}
                    required
                    className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
                  >
                    {categories?.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.emoji} {category.name}
                      </option>
                    ))}
                  </select>

                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      type="text"
                      name="name"
                      defaultValue={brand.name}
                      required
                      className="rounded-xl border border-neutral-300 px-4 py-3"
                    />

                    <input
                      type="text"
                      name="type"
                      defaultValue={brand.type || ""}
                      className="rounded-xl border border-neutral-300 px-4 py-3"
                    />
                  </div>

                  <textarea
                    name="description"
                    defaultValue={brand.description || ""}
                    rows={4}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <button
                    type="submit"
                    className="rounded-xl border border-neutral-300 bg-white px-5 py-3"
                  >
                    儲存修改
                  </button>
                </form>

                <div className="mt-5 border-t border-neutral-100 pt-4">
                  <p className="mb-3 text-xs text-neutral-400">
                    注意：刪除品牌會連同底下所有分店一起刪除。
                  </p>

                  <DeleteForm
                    action={deleteBrand}
                    id={brand.id}
                    extraFields={{
                      category_id: brand.category_id,
                    }}
                    label="刪除這個品牌"
                    message={`確定要刪除「${brand.name}」嗎？

底下所有分店都會一起被刪除，而且無法復原。`}
                  />
                </div>
              </div>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有品牌資料
          </p>
        )}

      </div>
    </main>
  );
}
