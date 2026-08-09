import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DeleteForm from "@/components/DeleteForm";

import {
  addCity,
  updateCity,
  deleteCity,
} from "./actions";

export default async function CitiesAdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: countries } = await supabase
    .from("countries")
    .select("*")
    .order("id");

  const { data: cities, error } = await supabase
    .from("cities")
    .select(`
      id,
      name,
      emoji,
      country_id,
      countries (
        id,
        name,
        emoji
      )
    `)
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
            🏙️ 城市管理
          </h1>

          <p className="mt-3 text-neutral-500">
            選擇國家後新增、編輯或刪除城市
          </p>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增城市
          </h2>

          <form
            action={addCity}
            className="mt-6 grid gap-4 md:grid-cols-4"
          >
            <select
              name="country_id"
              required
              className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
            >
              <option value="">選擇國家</option>

              {countries?.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.emoji} {country.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="emoji"
              defaultValue="📍"
              className="rounded-xl border border-neutral-300 px-4 py-3"
            />

            <input
              type="text"
              name="name"
              required
              placeholder="例如：濟州"
              className="rounded-xl border border-neutral-300 px-4 py-3"
            />

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white"
            >
              新增
            </button>
          </form>
        </section>

        {error ? (
          <p className="text-red-600">
            資料讀取失敗：{error.message}
          </p>
        ) : cities && cities.length > 0 ? (
          <section className="space-y-4">
            {cities.map((city) => (
              <div
                key={city.id}
                className="rounded-3xl border border-neutral-200 bg-white p-6"
              >
                <form
                  action={updateCity}
                  className="grid gap-4 md:grid-cols-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={city.id}
                  />

                  <select
                    name="country_id"
                    defaultValue={city.country_id}
                    required
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                  >
                    {countries?.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.emoji} {country.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    name="emoji"
                    defaultValue={city.emoji}
                    className="rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <input
                    type="text"
                    name="name"
                    defaultValue={city.name}
                    required
                    className="rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <button
                    type="submit"
                    className="rounded-xl border border-neutral-300 bg-white px-5 py-3"
                  >
                    儲存修改
                  </button>
                </form>

                <div className="mt-5 border-t border-neutral-100 pt-4">
                  <p className="mb-3 text-xs text-neutral-400">
                    注意：刪除城市會連同底下所有分類、品牌與分店一起刪除。
                  </p>

                  <DeleteForm
                    action={deleteCity}
                    id={city.id}
                    extraFields={{
                      country_id: city.country_id,
                    }}
                    label="刪除這個城市"
                    message={`確定要刪除「${city.name}」嗎？

底下所有分類、品牌和分店都會一起被刪除，而且無法復原。`}
                  />
                </div>
              </div>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有城市資料
          </p>
        )}

      </div>
    </main>
  );
}
