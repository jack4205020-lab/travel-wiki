import { supabase } from "@/lib/supabase";
import Breadcrumb from "@/components/Breadcrumb";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function MapButtons({
  naver,
  google,
}: {
  naver?: string | null;
  google?: string | null;
}) {
  if (
    !naver &&
    !google
  ) {
    return null;
  }

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {naver && (
        <a
          href={naver}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          Naver Map ↗
        </a>
      )}

      {google && (
        <a
          href={google}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-medium transition hover:bg-neutral-100"
        >
          Google Maps ↗
        </a>
      )}
    </div>
  );
}

function StationInfo({
  nearestStation,
  stationLine,
  stationExit,
  walkMinutes,
}: {
  nearestStation?: string | null;
  stationLine?: string | null;
  stationExit?: string | null;
  walkMinutes?: number | null;
}) {
  if (!nearestStation) {
    return null;
  }

  return (
    <div className="mt-5 rounded-2xl bg-neutral-50 p-4">
      <p className="font-medium">
        🚇 {nearestStation}
      </p>

      {(stationLine ||
        stationExit) && (
        <p className="mt-1 text-sm text-neutral-500">
          {[
            stationLine,
            stationExit,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      {walkMinutes !== null &&
        walkMinutes !==
          undefined && (
          <p className="mt-1 text-sm text-neutral-500">
            步行約{" "}
            {walkMinutes} 分鐘
          </p>
        )}
    </div>
  );
}

export default async function BrandPage({
  params,
}: Props) {
  const { id } =
    await params;

  const {
    data: brand,
    error: brandError,
  } = await supabase
    .from("brands")
    .select("*")
    .eq("id", id)
    .single();

  if (
    brandError ||
    !brand
  ) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <p>
          找不到這個品牌 /
          店家
        </p>
      </main>
    );
  }

  const { data: category } =
    await supabase
      .from("categories")
      .select("*")
      .eq(
        "id",
        brand.category_id
      )
      .single();

  const { data: city } =
    category
      ? await supabase
          .from("cities")
          .select("*")
          .eq(
            "id",
            category.city_id
          )
          .single()
      : { data: null };

  const { data: country } =
    city
      ? await supabase
          .from("countries")
          .select("*")
          .eq(
            "id",
            city.country_id
          )
          .single()
      : { data: null };

  const {
    data: stores,
    error: storesError,
  } = await supabase
    .from("stores")
    .select("*")
    .eq(
      "brand_id",
      id
    )
    .order("id");

  const hasStores =
    !!stores &&
    stores.length > 0;

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Breadcrumb
          items={[
            {
              label:
                `${country?.emoji || ""} ${country?.name || ""}`,
              href:
                country
                  ? `/country/${country.id}`
                  : undefined,
            },
            {
              label:
                `${city?.emoji || ""} ${city?.name || ""}`,
              href:
                city
                  ? `/city/${city.id}`
                  : undefined,
            },
            {
              label:
                `${category?.emoji || ""} ${category?.name || ""}`,
              href:
                category
                  ? `/category/${category.id}`
                  : undefined,
            },
            {
              label:
                brand.name,
            },
          ]}
        />

        <section className="py-12">
          {brand.image_url && (
            <div className="mb-10 overflow-hidden rounded-3xl bg-neutral-100">
              <img
                src={
                  brand.image_url
                }
                alt={
                  brand.name
                }
                className="max-h-[520px] w-full object-cover"
              />
            </div>
          )}

          <h1 className="text-5xl font-bold tracking-tight">
            {brand.name}
          </h1>

          {brand.type && (
            <p className="mt-4 text-sm text-neutral-500">
              {brand.type}
            </p>
          )}

          {brand.description && (
            <p className="mt-5 max-w-2xl text-lg leading-8 text-neutral-600">
              {
                brand.description
              }
            </p>
          )}
        </section>

        {storesError ? (
          <p className="text-red-600">
            資料讀取失敗：
            {storesError.message}
          </p>
        ) : hasStores ? (
          <section>
            <h2 className="mb-6 text-2xl font-bold">
              分店
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              {stores!.map(
                (store) => (
                  <div
                    key={
                      store.id
                    }
                    className="rounded-3xl border border-neutral-200 bg-white p-8"
                  >
                    <h3 className="text-xl font-bold">
                      {
                        store.name
                      }
                    </h3>

                    {store.area && (
                      <p className="mt-3 text-neutral-500">
                        📍{" "}
                        {
                          store.area
                        }
                      </p>
                    )}

                    {store.address && (
                      <p className="mt-2 leading-7 text-neutral-600">
                        {
                          store.address
                        }
                      </p>
                    )}

                    {store.hours && (
                      <p className="mt-2 text-neutral-500">
                        🕐{" "}
                        {
                          store.hours
                        }
                      </p>
                    )}

                    <StationInfo
                      nearestStation={
                        store.nearest_station
                      }
                      stationLine={
                        store.station_line
                      }
                      stationExit={
                        store.station_exit
                      }
                      walkMinutes={
                        store.station_walk_minutes
                      }
                    />

                    <MapButtons
                      naver={
                        store.naver_map_url
                      }
                      google={
                        store.google_map_url
                      }
                    />
                  </div>
                )
              )}
            </div>
          </section>
        ) : (
          <section>
            <div className="rounded-3xl border border-neutral-200 bg-white p-8">

              {brand.area && (
                <p className="text-neutral-500">
                  📍 {brand.area}
                </p>
              )}

              {brand.address && (
                <p className="mt-3 leading-7 text-neutral-700">
                  {
                    brand.address
                  }
                </p>
              )}

              {brand.hours && (
                <p className="mt-3 text-neutral-500">
                  🕐 {brand.hours}
                </p>
              )}

              <StationInfo
                nearestStation={
                  brand.nearest_station
                }
                stationLine={
                  brand.station_line
                }
                stationExit={
                  brand.station_exit
                }
                walkMinutes={
                  brand.station_walk_minutes
                }
              />

              <MapButtons
                naver={
                  brand.naver_map_url
                }
                google={
                  brand.google_map_url
                }
              />

            </div>
          </section>
        )}

      </div>
    </main>
  );
}
