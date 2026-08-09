import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function BrandPage({ params }: Props) {
  const { id } = await params;

  const { data: brand, error: brandError } = await supabase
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

  const { data: stores, error: storesError } = await supabase
    .from("stores")
    .select("*")
    .eq("brand_id", id)
    .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Link
          href={`/category/${brand.category_id}`}
          className="text-sm text-neutral-500 hover:text-black"
        >
          ← 返回
        </Link>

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

                  {store.naver_map_url && (
                    <a
                      href={store.naver_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-block rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-700"
                    >
                      在 Naver Map 開啟 ↗
                    </a>
                  )}

                  {store.google_map_url && (
                    <a
                      href={store.google_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-3 mt-6 inline-block rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-neutral-100"
                    >
                      Google Maps ↗
                    </a>
                  )}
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
