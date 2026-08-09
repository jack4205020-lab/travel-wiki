import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import {
  addStore,
  updateStore,
  deleteStore,
} from "./actions";

export default async function StoresAdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: brands } = await supabase
    .from("brands")
    .select(`
      id,
      name,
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

  const { data: stores, error } = await supabase
    .from("stores")
    .select(`
      id,
      brand_id,
      name,
      area,
      address,
      hours,
      naver_map_url,
      google_map_url,
      brands (
        id,
        name,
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
            📍 分店管理
          </h1>

          <p className="mt-3 text-neutral-500">
            新增、編輯地址、營業時間與地圖連結
          </p>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增分店
          </h2>

          <form
            action={addStore}
            className="mt-6 space-y-4"
          >
            <select
              name="brand_id"
              required
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
            >
              <option value="">
                選擇品牌
              </option>

              {brands?.map((brand) => {
                const category = Array.isArray(brand.categories)
                  ? brand.categories[0]
                  : brand.categories;

                const city = category
                  ? Array.isArray(category.cities)
                    ? category.cities[0]
                    : category.cities
                  : null;

                const country = city
                  ? Array.isArray(city.countries)
                    ? city.countries[0]
                    : city.countries
                  : null;

                return (
                  <option
                    key={brand.id}
                    value={brand.id}
                  >
                    {country?.emoji} {country?.name}
                    {" / "}
                    {city?.emoji} {city?.name}
                    {" / "}
                    {category?.emoji} {category?.name}
                    {" / "}
                    {brand.name}
                  </option>
                );
              })}
            </select>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                name="name"
                required
                placeholder="分店名稱"
                className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
              />

              <input
                type="text"
                name="area"
                placeholder="區域，例如：聖水"
                className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
              />
            </div>

            <input
              type="text"
              name="address"
              placeholder="地址，例如：서울 성동구..."
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <input
              type="text"
              name="hours"
              placeholder="營業時間，例如：11:00–21:00"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <input
              type="url"
              name="naver_map_url"
              placeholder="Naver Map URL"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <input
              type="url"
              name="google_map_url"
              placeholder="Google Maps URL（選填）"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white hover:bg-neutral-700"
            >
              新增分店
            </button>
          </form>
        </section>

        {error ? (
          <p className="text-red-600">
            資料讀取失敗：{error.message}
          </p>
        ) : stores && stores.length > 0 ? (
          <section className="space-y-5">
            {stores.map((store) => (
              <div
                key={store.id}
                className="rounded-3xl border border-neutral-200 bg-white p-6"
              >
                <form
                  action={updateStore}
                  className="space-y-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={store.id}
                  />

                  <select
                    name="brand_id"
                    defaultValue={store.brand_id}
                    required
                    className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
                  >
                    {brands?.map((brand) => {
                      const category = Array.isArray(brand.categories)
                        ? brand.categories[0]
                        : brand.categories;

                      const city = category
                        ? Array.isArray(category.cities)
                          ? category.cities[0]
                          : category.cities
                        : null;

                      const country = city
                        ? Array.isArray(city.countries)
                          ? city.countries[0]
                          : city.countries
                        : null;

                      return (
                        <option
                          key={brand.id}
                          value={brand.id}
                        >
                          {country?.emoji} {country?.name}
                          {" / "}
                          {city?.emoji} {city?.name}
                          {" / "}
                          {category?.emoji} {category?.name}
                          {" / "}
                          {brand.name}
                        </option>
                      );
                    })}
                  </select>

                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      type="text"
                      name="name"
                      defaultValue={store.name}
                      required
                      placeholder="分店名稱"
                      className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                    />

                    <input
                      type="text"
                      name="area"
                      defaultValue={store.area || ""}
                      placeholder="區域"
                      className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                    />
                  </div>

                  <input
                    type="text"
                    name="address"
                    defaultValue={store.address || ""}
                    placeholder="地址"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                  />

                  <input
                    type="text"
                    name="hours"
                    defaultValue={store.hours || ""}
                    placeholder="營業時間"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                  />

                  <input
                    type="url"
                    name="naver_map_url"
                    defaultValue={store.naver_map_url || ""}
                    placeholder="Naver Map URL"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                  />

                  <input
                    type="url"
                    name="google_map_url"
                    defaultValue={store.google_map_url || ""}
                    placeholder="Google Maps URL"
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
                  action={deleteStore}
                  className="mt-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={store.id}
                  />

                  <input
                    type="hidden"
                    name="brand_id"
                    value={store.brand_id}
                  />

                  <button
                    type="submit"
                    className="text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    刪除這間分店
                  </button>
                </form>
              </div>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有分店資料
          </p>
        )}

      </div>
    </main>
  );
}
