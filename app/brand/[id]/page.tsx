import { supabase } from "@/lib/supabase";
import Breadcrumb from "@/components/Breadcrumb";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function BrandPage({
  params,
}: Props) {
  const { id } = await params;

  const { data: brand, error: brandError } =
    await supabase
      .from("brands")
      .select("*")
      .eq("id", id)
      .single();

  if (brandError || !brand) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <p>找不到這個品牌</p>
      </main>
    );
  }

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("id", brand.category_id)
    .single();

  const { data: city } = category
    ? await supabase
        .from("cities")
        .select("*")
        .eq("id", category.city_id)
        .single()
    : { data: null };

  const { data: country } = city
    ? await supabase
        .from("countries")
        .select("*")
        .eq("id", city.country_id)
        .single()
    : { data: null };

  const { data: stores, error: storesError } =
    await supabase
      .from("stores")
      .select("*")
      .eq("brand_id", id)
      .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Breadcrumb
          items={[
            {
              label: `${country?.emoji || ""} ${country?.name || ""}`,
              href: country
                ? `/country/${country.id}`
                : undefined,
            },
            {
              label: `${city?.emoji || ""} ${city?.name || ""}`,
              href: city
                ? `/city/${city.id}`
                : undefined,
            },
            {
              label: `${category?.emoji || ""} ${category?.name || ""}`,
              href: category
                ? `/category/${category.id}`
                : undefined,
            },
            {
              label: brand.name,
            },
          ]}
        />

        <section className="py-16">
          <h1 className="text-5xl font-bold tracking-tight">
            {brand.name}
          </h1>

          {brand.type && (
            <p className="mt-4 text-sm text-neutral-500">
              {brand.type}
            </p>
          )}

          {brand.description && (
            <p className="mt-5 max-w-2xl text-lg text-neutral-600">
              {brand.description}
            </p>
          )}
        </section>

        <section>
          <h2 className="mb-6 text-2xl font-bold">
            分店
          </h2>

          {storesError ? (
            <p className="text-red-600">
              分店讀取失敗：{storesError.message}
            </p>
          ) : stores && stores.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {stores.map((store) => (
                <div
                  key={store.id}
                  className="rounded-3xl border border-neutral-200 bg-white p-8"
                >
                  <h3 className="text-xl font-bold">
                    {store.name}
                  </h3>

                  {store.area && (
                    <p className="mt-3 text-neutral-500">
                      📍 {store.area}
                    </p>
                  )}

                  {store.address && (
                    <p className="mt-2 text-neutral-600">
                      {store.address}
                    </p>
                  )}

                  {store.hours && (
                    <p className="mt-2 text-neutral-500">
                      🕐 {store.hours}
                    </p>
                  )}

                  {store.nearest_station && (
                    <div className="mt-5 rounded-2xl bg-neutral-50 p-4">
                      <p className="font-medium">
                        🚇 {store.nearest_station}
                      </p>

                      {(store.station_line ||
                        store.station_exit) && (
                        <p className="mt-1 text-sm text-neutral-500">
                          {[
                            store.station_line,
                            store.station_exit,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}

                      {store.station_walk_minutes !== null &&
                        store.station_walk_minutes !== undefined && (
                          <p className="mt-1 text-sm text-neutral-500">
                            步行約 {store.station_walk_minutes} 分鐘
                          </p>
                        )}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap gap-3">
                    {store.naver_map_url && (
                      <a
                        href={store.naver_map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-700"
                      >
                        在 Naver Map 開啟 ↗
                      </a>
                    )}

                    {store.google_map_url && (
                      <a
                        href={store.google_map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-neutral-100"
                      >
                        Google Maps ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-neutral-500">
              目前還沒有分店資料
            </p>
          )}
        </section>

      </div>
    </main>
  );
}
