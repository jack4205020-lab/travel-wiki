import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CategoryPage({ params }: Props) {
  const { id } = await params;

  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (categoryError || !category) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] p-8">
        <p>找不到這個分類</p>
      </main>
    );
  }

  const { data: brands, error: brandsError } = await supabase
    .from("brands")
    .select("*")
    .eq("category_id", id)
    .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Link
          href={`/city/${category.city_id}`}
          className="text-sm text-neutral-500 hover:text-black"
        >
          ← 返回
        </Link>

        <section className="py-16">
          <h1 className="text-5xl font-bold tracking-tight">
            {category.emoji} {category.name}
          </h1>

          <p className="mt-4 text-lg text-neutral-500">
            選擇品牌
          </p>
        </section>

        {brandsError ? (
          <p className="text-red-600">
            品牌讀取失敗：{brandsError.message}
          </p>
        ) : brands && brands.length > 0 ? (
          <section className="grid gap-5 md:grid-cols-2">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brand/${brand.id}`}
                className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <h2 className="text-2xl font-bold">
                  {brand.name}
                </h2>

                {brand.type && (
                  <p className="mt-2 text-sm text-neutral-500">
                    {brand.type}
                  </p>
                )}

                {brand.description && (
                  <p className="mt-4 text-neutral-600">
                    {brand.description}
                  </p>
                )}
              </Link>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有品牌資料
          </p>
        )}

      </div>
    </main>
  );
}
