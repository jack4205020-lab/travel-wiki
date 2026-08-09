import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DeleteForm from "@/components/DeleteForm";

import {
  addCategory,
  updateCategory,
  deleteCategory,
} from "./actions";

export default async function CategoriesAdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: cities } = await supabase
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

  const { data: categories, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      emoji,
      city_id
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
            🗂️ 分類管理
          </h1>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增分類
          </h2>

          <form
            action={addCategory}
            className="mt-6 grid gap-4 md:grid-cols-4"
          >
            <select
              name="city_id"
              required
              className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
            >
              <option value="">選擇城市</option>

              {cities?.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.emoji} {city.name}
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
              placeholder="例如：咖啡廳"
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
        ) : categories && categories.length > 0 ? (
          <section className="space-y-4">
            {categories.map((category) => (
              <div
                key={category.id}
                className="rounded-3xl border border-neutral-200 bg-white p-6"
              >
                <form
                  action={updateCategory}
                  className="grid gap-4 md:grid-cols-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={category.id}
                  />

                  <select
                    name="city_id"
                    defaultValue={category.city_id}
                    required
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                  >
                    {cities?.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.emoji} {city.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    name="emoji"
                    defaultValue={category.emoji}
                    className="rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <input
                    type="text"
                    name="name"
                    defaultValue={category.name}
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
                    注意：刪除分類會連同底下所有品牌與分店一起刪除。
                  </p>

                  <DeleteForm
                    action={deleteCategory}
                    id={category.id}
                    extraFields={{
                      city_id: category.city_id,
                    }}
                    label="刪除這個分類"
                    message={`確定要刪除「${category.name}」嗎？

底下所有品牌和分店都會一起被刪除，而且無法復原。`}
                  />
                </div>
              </div>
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
