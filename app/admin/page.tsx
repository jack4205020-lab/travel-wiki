import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/login/actions";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold tracking-widest text-neutral-400">
              TRAVEL WIKI
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              管理後台
            </h1>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm hover:bg-neutral-100"
            >
              登出
            </button>
          </form>
        </header>

        <section className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

          <Link
            href="/admin/countries"
            className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="text-3xl">🌏</div>
            <h2 className="mt-5 text-xl font-bold">國家</h2>
          </Link>

          <Link
            href="/admin/cities"
            className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="text-3xl">🏙️</div>
            <h2 className="mt-5 text-xl font-bold">城市</h2>
          </Link>

          <Link
            href="/admin/categories"
            className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="text-3xl">🗂️</div>
            <h2 className="mt-5 text-xl font-bold">分類</h2>
          </Link>

          <Link
            href="/admin/brands"
            className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="text-3xl">🏷️</div>
            <h2 className="mt-5 text-xl font-bold">品牌</h2>
          </Link>

          <Link
            href="/admin/stores"
            className="rounded-3xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="text-3xl">📍</div>
            <h2 className="mt-5 text-xl font-bold">分店</h2>

            <p className="mt-2 text-sm text-neutral-500">
              地址、營業時間與地圖連結
            </p>
          </Link>

        </section>
      </div>
    </main>
  );
}
