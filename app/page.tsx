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

        <header className="mb-16">
          <div className="text-lg font-bold tracking-tight">
            TRAVEL WIKI
          </div>
        </header>

        <section className="mb-10">
          <h1 className="text-5xl font-bold tracking-tight">
            你的旅遊 Wiki
          </h1>

          <p className="mt-4 text-lg text-neutral-500">
            搜尋店家，或選擇國家開始探索
          </p>
        </section>

        <form
          action="/search"
          method="GET"
          className="mb-14"
        >
          <div className="flex overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm focus-within:border-neutral-400">
            <div className="flex items-center pl-5 text-xl">
              🔎
            </div>

            <input
              type="search"
              name="q"
              required
              placeholder="搜尋 Gentle Monster、聖水、購物..."
              className="min-w-0 flex-1 bg-transparent px-4 py-4 outline-none"
            />

            <button
              type="submit"
              className="m-2 rounded-xl bg-black px-6 py-2 font-medium text-white transition hover:bg-neutral-700"
            >
              搜尋
            </button>
          </div>
        </form>

        <section>
          <p className="mb-5 text-sm font-medium text-neutral-400">
            選擇國家
          </p>

          <div className="grid gap-5 md:grid-cols-2">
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
          </div>
        </section>

      </div>
    </main>
  );
}
