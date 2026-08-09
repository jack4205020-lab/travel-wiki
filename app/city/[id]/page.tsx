import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Breadcrumb from "@/components/Breadcrumb";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CityPage({
  params,
}: Props) {
  const { id } = await params;

  const { data: city, error: cityError } =
    await supabase
      .from("cities")
      .select("*")
      .eq("id", id)
      .single();

  if (cityError || !city) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <p>找不到這個城市</p>
      </main>
    );
  }

  const { data: country } = await supabase
    .from("countries")
    .select("*")
    .eq("id", city.country_id)
    .single();

  const { data: categories, error: categoriesError } =
    await supabase
      .from("categories")
      .select("*")
      .eq("city_id", id)
      .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Breadcrumb
          items={[
            {
              label: `${country?.emoji || ""} ${country?.name || ""}`,
              href: `/country/${city.country_id}`,
            },
            {
              label: `${city.emoji} ${city.name}`,
            },
          ]}
        />

        <section className="py-16">
          <h1 className="text-5xl font-bold tracking-tight">
            {city.emoji} {city.name}
          </h1>

          <p className="mt-4 text-lg text-neutral-500">
            選擇分類
          </p>
        </section>

        {categoriesError ? (
          <p className="text-red-600">
            分類讀取失敗：{categoriesError.message}
          </p>
        ) : categories && categories.length > 0 ? (
          <section className="grid gap-5 md:grid-cols-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.id}`}
                className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-6 text-4xl">
                  {category.emoji}
                </div>

                <h2 className="text-2xl font-bold">
                  {category.name}
                </h2>
              </Link>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有分類資料
          </p>
        )}

      </div>
    </main>
  );
}
