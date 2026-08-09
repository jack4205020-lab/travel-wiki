import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default async function Home() {
  const { data: countries, error } = await supabase
    .from("countries")
    .select("*")
    .order("id");

  if (error) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <h1 className="text-3xl font-bold">
          TRAVEL WIKI
        </h1>

        <p className="mt-8 text-red-600">
          資料讀取失敗：{error.message}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <header className="mb-20">
          <div className="text-lg font-bold tracking-tight">
            TRAVEL WIKI
          </div>
        </header>

        <section className="mb-12">
          <h1 className="text-5xl font-bold tracking-tight">
            你的旅遊 Wiki
          </h1>

          <p className="mt-4 text-lg text-neutral-500">
            選擇國家開始探索
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          {countries?.map((country) => (
            <Link
              key={country.id}
              href={`/country/${country.id}`}
              className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-6 text-4xl">
                {country.emoji}
              </div>

              <h2 className="text-2xl font-bold">
                {country.name}
              </h2>
            </Link>
          ))}
        </section>

      </div>
    </main>
  );
}
