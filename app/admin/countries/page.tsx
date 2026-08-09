import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DeleteButton from "@/components/DeleteButton";

import {
  addCountry,
  updateCountry,
  deleteCountry,
} from "./actions";

export default async function CountriesAdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: countries, error } = await supabase
    .from("countries")
    .select("*")
    .order("id");

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <Link
          href="/admin"
          className="text-sm text-neutral-500 hover:text-black"
        >
          ← 返回管理後台
        </Link>

        <section className="py-12">
          <p className="text-sm font-semibold tracking-widest text-neutral-400">
            TRAVEL WIKI ADMIN
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            🌏 國家管理
          </h1>

          <p className="mt-3 text-neutral-500">
            新增、編輯與刪除國家
          </p>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增國家
          </h2>

          <form
            action={addCountry}
            className="mt-6 grid gap-4 md:grid-cols-[120px_1fr_auto]"
          >
            <input
              type="text"
              name="emoji"
              placeholder="🇰🇷"
              defaultValue="🌏"
              className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <input
              type="text"
              name="name"
              placeholder="例如：泰國"
              required
              className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
            />

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white hover:bg-neutral-700"
            >
              新增
            </button>
          </form>
        </section>

        {error ? (
          <p className="text-red-600">
            資料讀取失敗：{error.message}
          </p>
        ) : countries && countries.length > 0 ? (
          <section className="space-y-4">
            {countries.map((country) => (
              <div
                key={country.id}
                className="rounded-3xl border border-neutral-200 bg-white p-6"
              >
                <form
                  action={updateCountry}
                  className="grid gap-4 md:grid-cols-[120px_1fr_auto]"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={country.id}
                  />

                  <input
                    type="text"
                    name="emoji"
                    defaultValue={country.emoji}
                    className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                  />

                  <input
                    type="text"
                    name="name"
                    defaultValue={country.name}
                    required
                    className="rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
                  />

                  <button
                    type="submit"
                    className="rounded-xl border border-neutral-300 bg-white px-5 py-3 font-medium hover:bg-neutral-100"
                  >
                    儲存修改
                  </button>
                </form>

                <div className="mt-5 border-t border-neutral-100 pt-4">
                  <p className="mb-3 text-xs text-neutral-400">
                    注意：刪除國家會連同底下所有城市、分類、品牌與分店一起刪除。
                  </p>

                  <form action={deleteCountry}>
                    <input
                      type="hidden"
                      name="id"
                      value={country.id}
                    />

                    <DeleteButton
                      label="刪除這個國家"
                      message={`確定要刪除「${country.name}」嗎？底下所有城市、分類、品牌和分店都會一起被刪除，而且無法復原。`}
                    />
                  </form>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有國家資料
          </p>
        )}

      </div>
    </main>
  );
}
