import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Breadcrumb from "@/components/Breadcrumb";

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: Props) {
  const { q } = await searchParams;

  const query = (q || "").trim();

  if (!query) {
    return (
      <main className="min-h-screen bg-[#f7f7f5]">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Breadcrumb
            items={[
              {
                label: "搜尋",
              },
            ]}
          />

          <p className="mt-12 text-neutral-500">
            請輸入搜尋內容。
          </p>
        </div>
      </main>
    );
  }

  const pattern = `%${query}%`;

  const [
    countriesResult,
    citiesResult,
    categoriesResult,
    brandsResult,
    storesNameResult,
    storesAreaResult,
    storesAddressResult,
  ] = await Promise.all([
    supabase
      .from("countries")
      .select("*")
      .ilike("name", pattern),

    supabase
      .from("cities")
      .select("*")
      .ilike("name", pattern),

    supabase
      .from("categories")
      .select("*")
      .ilike("name", pattern),

    supabase
      .from("brands")
      .select("*")
      .ilike("name", pattern),

    supabase
      .from("stores")
      .select("*")
      .ilike("name", pattern),

    supabase
      .from("stores")
      .select("*")
      .ilike("area", pattern),

    supabase
      .from("stores")
      .select("*")
      .ilike("address", pattern),
  ]);

  const storeMap = new Map();

  [
    ...(storesNameResult.data || []),
    ...(storesAreaResult.data || []),
    ...(storesAddressResult.data || []),
  ].forEach((store) => {
    storeMap.set(store.id, store);
  });

  const stores = Array.from(storeMap.values());

  const countries = countriesResult.data || [];
  const cities = citiesResult.data || [];
  const categories = categoriesResult.data || [];
  const brands = brandsResult.data || [];

  const totalResults =
    countries.length +
    cities.length +
    categories.length +
    brands.length +
    stores.length;

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Breadcrumb
          items={[
            {
              label: "搜尋",
            },
          ]}
        />

        <section className="py-12">
          <h1 className="text-4xl font-bold tracking-tight">
            搜尋
          </h1>

          <p className="mt-3 text-neutral-500">
            「{query}」共找到 {totalResults} 筆結果
          </p>
        </section>

        <form
          action="/search"
          method="GET"
          className="mb-12"
        >
          <div className="flex overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <input
              type="search"
              name="q"
              defaultValue={query}
              required
              className="min-w-0 flex-1 px-5 py-4 outline-none"
            />

            <button
              type="submit"
              className="m-2 rounded-xl bg-black px-6 text-white"
            >
              搜尋
            </button>
          </div>
        </form>

        {totalResults === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center">
            <div className="text-4xl">
              🔍
            </div>

            <h2 className="mt-4 text-xl font-bold">
              找不到相關資料
            </h2>

            <p className="mt-2 text-neutral-500">
              試試其他品牌、地區或分類名稱。
            </p>
          </div>
        ) : (
          <div className="space-y-10">

            {countries.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-bold">
                  🌏 國家
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                  {countries.map((country) => (
                    <Link
                      key={country.id}
                      href={`/country/${country.id}`}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:shadow-md"
                    >
                      <div className="text-2xl">
                        {country.emoji}
                      </div>

                      <div className="mt-3 font-bold">
                        {country.name}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {cities.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-bold">
                  🏙️ 城市
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                  {cities.map((city) => (
                    <Link
                      key={city.id}
                      href={`/city/${city.id}`}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:shadow-md"
                    >
                      <div className="text-2xl">
                        {city.emoji}
                      </div>

                      <div className="mt-3 font-bold">
                        {city.name}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {categories.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-bold">
                  🗂️ 分類
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${category.id}`}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:shadow-md"
                    >
                      <div className="text-2xl">
                        {category.emoji}
                      </div>

                      <div className="mt-3 font-bold">
                        {category.name}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {brands.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-bold">
                  🏷️ 品牌
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                  {brands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={`/brand/${brand.id}`}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:shadow-md"
                    >
                      <div className="font-bold">
                        {brand.name}
                      </div>

                      {brand.type && (
                        <div className="mt-2 text-sm text-neutral-500">
                          {brand.type}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {stores.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-bold">
                  📍 分店 / 地區
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                  {stores.map((store) => (
                    <Link
                      key={store.id}
                      href={`/brand/${store.brand_id}`}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:shadow-md"
                    >
                      <div className="font-bold">
                        {store.name}
                      </div>

                      {store.area && (
                        <div className="mt-2 text-sm text-neutral-500">
                          📍 {store.area}
                        </div>
                      )}

                      {store.address && (
                        <div className="mt-2 text-sm text-neutral-500">
                          {store.address}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

          </div>
        )}

      </div>
    </main>
  );
}
