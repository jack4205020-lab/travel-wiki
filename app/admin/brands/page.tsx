import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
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
    .select(`
      id,
      name,
      emoji,
      city_id,
      cities (
        id,
        name,
        emoji,
        country_id,
        countries (
          id,
          name,
          emoji
        )
      )
    `)
    .order("id");

  const { data: brands, error } = await supabase
    .from("brands")
    .select(`
      id,
      name,
      type,
      description,
      category_id,
      categories (
        id,
        name,
        emoji,
        city_id,
        cities (
          id,
          name,
          emoji,
          country_id,
          countries (
            id,
            name,
            emoji
          )
        )
      )
    `)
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

          <p className="mt-3 text-neutral-500">
            選擇分類後新增、編輯或刪除品牌
          </p>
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
              <option value="">
                選擇分類
              </option>

              {categories?.map((category) => {
                const city = Array.isArray(category.cities)
                  ? category.cities[0]
                  : category.cities;

                const country = city
                  ? Array.isArray(city.countries)
                    ? city.countries[0]
                    : city.countries
                  : null;

                return (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {country?.emoji} {country?.name} / {city?.emoji} {city?.name} / {category.emoji} {category.name}
                  </option>
                );
              })}
            </select>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                name="name"
                required
                placeholder="例如：Gentle Monster"
                className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
              />

              <input
                type="text"
                name="type"
                placeholder="例如：眼鏡"
                className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <textarea
              name="description"
              placeholder="品牌簡介"
              rows={4}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white hover:bg-neutral-700"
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
                    {categories?.map((category) => {
                      const city = Array.isArray(category.cities)
                        ? category.cities[0]
                        : category.cities;

                      const country = city
                        ? Array.isArray(city.countries)
                          ? city.countries[0]
                          : city.countries
                        : null;

                      return (
                        <option
                          key={category.id}
                          value={category.id}
                        >
                          {country?.emoji} {country?.name} / {city?.emoji} {city?.name} / {category.emoji} {category.name}
                        </option>
                      );
                    })}
                  </select>

                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      type="text"
                      name="name"
                      defaultValue={brand.name}
                      required
                      className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                    />

                    <input
                      type="text"
                      name="type"
                      defaultValue={brand.type || ""}
                      placeholder="類型"
                      className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                    />
                  </div>

                  <textarea
                    name="description"
                    defaultValue={brand.description || ""}
                    rows={4}
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                  />

                  <button
                    type="submit"
                    className="rounded-xl border border-neutral-300 bg-white px-5 py-3 font-medium hover:bg-neutral-100"
                  >
                    儲存修改
                  </button>
                </form>

                <form
                  action={deleteBrand}
                  className="mt-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={brand.id}
                  />

                  <input
                    type="hidden"
                    name="category_id"
                    value={brand.category_id}
                  />

                  <button
                    type="submit"
                    className="text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    刪除這個品牌
                  </button>
                </form>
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
