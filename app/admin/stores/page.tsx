import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DeleteForm from "@/components/DeleteForm";

import {
  addStore,
  updateStore,
  deleteStore,
} from "./actions";

export default async function StoresAdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: brands } = await supabase
    .from("brands")
    .select("*")
    .order("id");

  const { data: stores, error } = await supabase
    .from("stores")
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
            📍 分店管理
          </h1>

          <p className="mt-3 text-neutral-500">
            管理地址、營業時間、地鐵站與地圖連結
          </p>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增分店
          </h2>

          <form
            action={addStore}
            className="mt-6 space-y-4"
          >
            <select
              name="brand_id"
              required
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
            >
              <option value="">
                選擇品牌
              </option>

              {brands?.map((brand) => (
                <option
                  key={brand.id}
                  value={brand.id}
                >
                  {brand.name}
                </option>
              ))}
            </select>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                name="name"
                required
                placeholder="分店名稱"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />

              <input
                type="text"
                name="area"
                placeholder="區域，例如：聖水"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />
            </div>

            <input
              type="text"
              name="address"
              placeholder="地址"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />

            <input
              type="text"
              name="hours"
              placeholder="營業時間，例如：11:00–21:00"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />

            <div className="rounded-2xl bg-neutral-50 p-5">
              <h3 className="font-bold">
                🚇 最近地鐵站
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  name="nearest_station"
                  placeholder="例如：聖水站"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="text"
                  name="station_line"
                  placeholder="例如：2號線"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="text"
                  name="station_exit"
                  placeholder="例如：3號出口"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="number"
                  min="0"
                  name="station_walk_minutes"
                  placeholder="步行分鐘，例如：6"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />
              </div>
            </div>

            <input
              type="url"
              name="naver_map_url"
              placeholder="Naver Map URL"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />

            <input
              type="url"
              name="google_map_url"
              placeholder="Google Maps URL"
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white"
            >
              新增分店
            </button>
          </form>
        </section>

        {error ? (
          <p className="text-red-600">
            資料讀取失敗：{error.message}
          </p>
        ) : stores && stores.length > 0 ? (
          <section className="space-y-5">
            {stores.map((store) => (
              <div
                key={store.id}
                className="rounded-3xl border border-neutral-200 bg-white p-6"
              >
                <form
                  action={updateStore}
                  className="space-y-4"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={store.id}
                  />

                  <select
                    name="brand_id"
                    defaultValue={store.brand_id}
                    required
                    className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
                  >
                    {brands?.map((brand) => (
                      <option
                        key={brand.id}
                        value={brand.id}
                      >
                        {brand.name}
                      </option>
                    ))}
                  </select>

                  <div className="grid gap-4 md:grid-cols-2">
                    <input
                      type="text"
                      name="name"
                      defaultValue={store.name}
                      required
                      className="rounded-xl border border-neutral-300 px-4 py-3"
                    />

                    <input
                      type="text"
                      name="area"
                      defaultValue={store.area || ""}
                      placeholder="區域"
                      className="rounded-xl border border-neutral-300 px-4 py-3"
                    />
                  </div>

                  <input
                    type="text"
                    name="address"
                    defaultValue={store.address || ""}
                    placeholder="地址"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <input
                    type="text"
                    name="hours"
                    defaultValue={store.hours || ""}
                    placeholder="營業時間"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <div className="rounded-2xl bg-neutral-50 p-5">
                    <h3 className="font-bold">
                      🚇 最近地鐵站
                    </h3>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <input
                        type="text"
                        name="nearest_station"
                        defaultValue={
                          store.nearest_station || ""
                        }
                        placeholder="最近地鐵站"
                        className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                      />

                      <input
                        type="text"
                        name="station_line"
                        defaultValue={
                          store.station_line || ""
                        }
                        placeholder="路線"
                        className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                      />

                      <input
                        type="text"
                        name="station_exit"
                        defaultValue={
                          store.station_exit || ""
                        }
                        placeholder="出口"
                        className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                      />

                      <input
                        type="number"
                        min="0"
                        name="station_walk_minutes"
                        defaultValue={
                          store.station_walk_minutes ?? ""
                        }
                        placeholder="步行分鐘"
                        className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                      />
                    </div>
                  </div>

                  <input
                    type="url"
                    name="naver_map_url"
                    defaultValue={
                      store.naver_map_url || ""
                    }
                    placeholder="Naver Map URL"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <input
                    type="url"
                    name="google_map_url"
                    defaultValue={
                      store.google_map_url || ""
                    }
                    placeholder="Google Maps URL"
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3"
                  />

                  <button
                    type="submit"
                    className="rounded-xl border border-neutral-300 bg-white px-5 py-3"
                  >
                    儲存修改
                  </button>
                </form>

                <div className="mt-5 border-t border-neutral-100 pt-4">
                  <DeleteForm
                    action={deleteStore}
                    id={store.id}
                    extraFields={{
                      brand_id: store.brand_id,
                    }}
                    label="刪除這間分店"
                    message={`確定要刪除「${store.name}」嗎？

這個動作無法復原。`}
                  />
                </div>
              </div>
            ))}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有分店資料
          </p>
        )}

      </div>
    </main>
  );
}
