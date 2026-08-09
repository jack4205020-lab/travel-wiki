import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Breadcrumb from "@/components/Breadcrumb";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CountryPage({
  params,
}: Props) {
  const { id } = await params;

  const { data: country, error: countryError } =
    await supabase
      .from("countries")
      .select("*")
      .eq("id", id)
      .single();

  if (countryError || !country) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <p>找不到這個國家</p>
      </main>
    );
  }

  const { data: cities, error: citiesError } =
    await supabase
      .from("cities")
      .select("*")
      .eq("country_id", id)
      .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Breadcrumb
          items={[
            {
              label: `${country.emoji} ${country.name}`,
            },
          ]}
        />

        <section className="py-16">
          <h1 className="text-5xl font-bold tracking-tight">
            {country.emoji} {country.name}
          </h1>

          <p className="mt-4 text-lg text-neutral-500">
            選擇城市
          </p>
        </section>

        {citiesError ? (
          <p className="text-red-600">
            城市讀取失敗：{citiesError.message}
          </p>
        ) : (
          <section className="grid gap-5 md:grid-cols-2">
            {cities?.map((city) => (
              <Link
                key={city.id}
                href={`/city/${city.id}`}
                className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-6 text-4xl">
                  {city.emoji}
                </div>

                <h2 className="text-2xl font-bold">
                  {city.name}
                </h2>
              </Link>
            ))}
          </section>
        )}

      </div>
    </main>
  );
}
