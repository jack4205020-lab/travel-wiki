import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Breadcrumb from "@/components/Breadcrumb";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CategoryPage({
  params,
}: Props) {
  const { id } =
    await params;

  const {
    data: category,
    error: categoryError,
  } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (
    categoryError ||
    !category
  ) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <p>
          找不到這個分類
        </p>
      </main>
    );
  }

  const { data: city } =
    await supabase
      .from("cities")
      .select("*")
      .eq(
        "id",
        category.city_id
      )
      .single();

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
    data: brands,
    error: brandsError,
  } = await supabase
    .from("brands")
    .select("*")
    .eq(
      "category_id",
      id
    )
    .order("id");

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
                `${category.emoji} ${category.name}`,
            },
          ]}
        />

        <section className="py-16">
          <h1 className="text-5xl font-bold tracking-tight">
            {category.emoji}{" "}
            {category.name}
          </h1>

          <p className="mt-4 text-lg text-neutral-500">
            選擇品牌 / 店家
          </p>
        </section>

        {brandsError ? (
          <p className="text-red-600">
            資料讀取失敗：
            {brandsError.message}
          </p>
        ) : brands &&
          brands.length > 0 ? (
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map(
              (brand) => (
                <Link
                  key={brand.id}
                  href={`/brand/${brand.id}`}
                  className="group overflow-hidden rounded-3xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {brand.image_url ? (
                    <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                      <img
                        src={
                          brand.image_url
                        }
                        alt={
                          brand.name
                        }
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-neutral-100 text-4xl">
                      {
                        category.emoji
                      }
                    </div>
                  )}

                  <div className="p-6">
                    <h2 className="text-xl font-bold">
                      {
                        brand.name
                      }
                    </h2>

                    {brand.type && (
                      <p className="mt-2 text-sm text-neutral-500">
                        {
                          brand.type
                        }
                      </p>
                    )}

                    {brand.nearest_station && (
                      <p className="mt-3 text-sm text-neutral-500">
                        🚇{" "}
                        {
                          brand.nearest_station
                        }
                      </p>
                    )}

                    {brand.area && (
                      <p className="mt-2 text-sm text-neutral-500">
                        📍{" "}
                        {
                          brand.area
                        }
                      </p>
                    )}
                  </div>
                </Link>
              )
            )}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有品牌 /
            店家資料
          </p>
        )}

      </div>
    </main>
  );
}
