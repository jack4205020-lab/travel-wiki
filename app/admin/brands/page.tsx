import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DeleteForm from "@/components/DeleteForm";

import {
  addBrand,
  updateBrand,
  deleteBrand,
  removeBrandImage,
} from "./actions";

export default async function BrandsAdminPage() {
  const supabase =
    await createClient();

  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: categories } =
    await supabase
      .from("categories")
      .select(`
        id,
        name,
        emoji,
        city_id,
        cities (
          id,
          name,
          emoji,
          country_id,
          countries (
            id,
            name,
            emoji
          )
        )
      `)
      .order("id");

  const {
    data: brands,
    error,
  } = await supabase
    .from("brands")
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
            🏷️ 品牌 / 店家管理
          </h1>

          <p className="mt-3 max-w-2xl text-neutral-500">
            購物品牌可以再建立分店；
            餐廳、咖啡廳等單店則可以直接在這裡填地址、交通與圖片，不需要另外建立分店。
          </p>
        </section>

        <section className="mb-10 rounded-3xl border border-neutral-200 bg-white p-8">
          <h2 className="text-xl font-bold">
            ＋ 新增品牌 / 店家
          </h2>

          <form
            action={addBrand}
            className="mt-6 space-y-6"
          >
            <select
              name="category_id"
              required
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
            >
              <option value="">
                選擇分類
              </option>

              {categories?.map(
                (category) => {
                  const city =
                    Array.isArray(
                      category.cities
                    )
                      ? category
                          .cities[0]
                      : category.cities;

                  const country =
                    city
                      ? Array.isArray(
                          city.countries
                        )
                        ? city
                            .countries[0]
                        : city.countries
                      : null;

                  return (
                    <option
                      key={
                        category.id
                      }
                      value={
                        category.id
                      }
                    >
                      {country?.emoji}{" "}
                      {country?.name}
                      {" / "}
                      {city?.emoji}{" "}
                      {city?.name}
                      {" / "}
                      {category.emoji}{" "}
                      {category.name}
                    </option>
                  );
                }
              )}
            </select>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                name="name"
                required
                placeholder="品牌 / 店家名稱"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />

              <input
                type="text"
                name="type"
                placeholder="例如：參雞湯、咖啡廳、眼鏡"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />
            </div>

            <textarea
              name="description"
              placeholder="介紹"
              rows={4}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />

            <div className="rounded-2xl bg-neutral-50 p-5">
              <h3 className="font-bold">
                🖼️ 代表圖片
              </h3>

              <p className="mt-2 text-sm text-neutral-500">
                JPG / PNG / WebP，建議壓縮至 800 KB 以下。
              </p>

              <input
                type="file"
                name="image"
                accept="image/jpeg,image/png,image/webp"
                className="mt-4 block w-full text-sm"
              />
            </div>

            <div className="rounded-2xl bg-neutral-50 p-5">
              <h3 className="font-bold">
                📍 單店資訊
              </h3>

              <p className="mt-2 text-sm text-neutral-500">
                餐廳 / 咖啡廳如果只有一間店，可以直接填這裡。
                購物品牌有多間分店則可留空。
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  name="area"
                  placeholder="區域，例如：景福宮"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="text"
                  name="hours"
                  placeholder="營業時間"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />
              </div>

              <input
                type="text"
                name="address"
                placeholder="地址"
                className="mt-4 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
              />
            </div>

            <div className="rounded-2xl bg-neutral-50 p-5">
              <h3 className="font-bold">
                🚇 最近地鐵站
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  name="nearest_station"
                  placeholder="最近地鐵站"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="text"
                  name="station_line"
                  placeholder="例如：3號線"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="text"
                  name="station_exit"
                  placeholder="例如：2號出口"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />

                <input
                  type="number"
                  min="0"
                  name="station_walk_minutes"
                  placeholder="步行分鐘"
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="url"
                name="naver_map_url"
                placeholder="Naver Map URL"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />

              <input
                type="url"
                name="google_map_url"
                placeholder="Google Maps URL"
                className="rounded-xl border border-neutral-300 px-4 py-3"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white"
            >
              新增品牌 / 店家
            </button>
          </form>
        </section>

        {error ? (
          <p className="text-red-600">
            資料讀取失敗：
            {error.message}
          </p>
        ) : brands &&
          brands.length > 0 ? (
          <section className="space-y-6">
            {brands.map(
              (brand) => (
                <div
                  key={brand.id}
                  className="rounded-3xl border border-neutral-200 bg-white p-6"
                >
                  <form
                    action={
                      updateBrand
                    }
                    className="space-y-5"
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={brand.id}
                    />

                    <select
                      name="category_id"
                      defaultValue={
                        brand.category_id
                      }
                      required
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
                    >
                      {categories?.map(
                        (
                          category
                        ) => {
                          const city =
                            Array.isArray(
                              category.cities
                            )
                              ? category
                                  .cities[0]
                              : category.cities;

                          const country =
                            city
                              ? Array.isArray(
                                  city.countries
                                )
                                ? city
                                    .countries[0]
                                : city.countries
                              : null;

                          return (
                            <option
                              key={
                                category.id
                              }
                              value={
                                category.id
                              }
                            >
                              {
                                country?.emoji
                              }{" "}
                              {
                                country?.name
                              }
                              {" / "}
                              {
                                city?.emoji
                              }{" "}
                              {
                                city?.name
                              }
                              {" / "}
                              {
                                category.emoji
                              }{" "}
                              {
                                category.name
                              }
                            </option>
                          );
                        }
                      )}
                    </select>

                    <div className="grid gap-4 md:grid-cols-2">
                      <input
                        type="text"
                        name="name"
                        defaultValue={
                          brand.name
                        }
                        required
                        className="rounded-xl border border-neutral-300 px-4 py-3"
                      />

                      <input
                        type="text"
                        name="type"
                        defaultValue={
                          brand.type ||
                          ""
                        }
                        placeholder="類型"
                        className="rounded-xl border border-neutral-300 px-4 py-3"
                      />
                    </div>

                    <textarea
                      name="description"
                      defaultValue={
                        brand.description ||
                        ""
                      }
                      rows={4}
                      className="w-full rounded-xl border border-neutral-300 px-4 py-3"
                    />

                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <h3 className="font-bold">
                        🖼️ 代表圖片
                      </h3>

                      {brand.image_url && (
                        <div className="mt-4">
                          <img
                            src={
                              brand.image_url
                            }
                            alt={
                              brand.name
                            }
                            className="h-48 w-full max-w-md rounded-2xl object-cover"
                          />
                        </div>
                      )}

                      <input
                        type="file"
                        name="image"
                        accept="image/jpeg,image/png,image/webp"
                        className="mt-4 block w-full text-sm"
                      />

                      <p className="mt-2 text-xs text-neutral-400">
                        不選圖片就保留原圖；選新圖片會自動取代。
                      </p>
                    </div>

                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <h3 className="font-bold">
                        📍 單店資訊
                      </h3>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <input
                          type="text"
                          name="area"
                          defaultValue={
                            brand.area ||
                            ""
                          }
                          placeholder="區域"
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                        />

                        <input
                          type="text"
                          name="hours"
                          defaultValue={
                            brand.hours ||
                            ""
                          }
                          placeholder="營業時間"
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                        />
                      </div>

                      <input
                        type="text"
                        name="address"
                        defaultValue={
                          brand.address ||
                          ""
                        }
                        placeholder="地址"
                        className="mt-4 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3"
                      />
                    </div>

                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <h3 className="font-bold">
                        🚇 最近地鐵站
                      </h3>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <input
                          type="text"
                          name="nearest_station"
                          defaultValue={
                            brand.nearest_station ||
                            ""
                          }
                          placeholder="最近地鐵站"
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                        />

                        <input
                          type="text"
                          name="station_line"
                          defaultValue={
                            brand.station_line ||
                            ""
                          }
                          placeholder="地鐵路線"
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                        />

                        <input
                          type="text"
                          name="station_exit"
                          defaultValue={
                            brand.station_exit ||
                            ""
                          }
                          placeholder="出口"
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                        />

                        <input
                          type="number"
                          min="0"
                          name="station_walk_minutes"
                          defaultValue={
                            brand.station_walk_minutes ??
                            ""
                          }
                          placeholder="步行分鐘"
                          className="rounded-xl border border-neutral-300 bg-white px-4 py-3"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <input
                        type="url"
                        name="naver_map_url"
                        defaultValue={
                          brand.naver_map_url ||
                          ""
                        }
                        placeholder="Naver Map URL"
                        className="rounded-xl border border-neutral-300 px-4 py-3"
                      />

                      <input
                        type="url"
                        name="google_map_url"
                        defaultValue={
                          brand.google_map_url ||
                          ""
                        }
                        placeholder="Google Maps URL"
                        className="rounded-xl border border-neutral-300 px-4 py-3"
                      />
                    </div>

                    <button
                      type="submit"
                      className="rounded-xl border border-neutral-300 bg-white px-5 py-3 font-medium hover:bg-neutral-100"
                    >
                      儲存修改
                    </button>
                  </form>

                  {brand.image_url && (
                    <form
                      action={
                        removeBrandImage
                      }
                      className="mt-4"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={
                          brand.id
                        }
                      />

                      <input
                        type="hidden"
                        name="category_id"
                        value={
                          brand.category_id
                        }
                      />

                      <button
                        type="submit"
                        className="text-sm text-neutral-500 hover:text-red-600"
                      >
                        移除代表圖片
                      </button>
                    </form>
                  )}

                  <div className="mt-5 border-t border-neutral-100 pt-4">
                    <DeleteForm
                      action={
                        deleteBrand
                      }
                      id={
                        brand.id
                      }
                      extraFields={{
                        category_id:
                          brand.category_id,
                      }}
                      label="刪除這個品牌 / 店家"
                      message={`確定要刪除「${brand.name}」嗎？

如果底下有分店，分店也會一起被刪除，而且無法復原。`}
                    />
                  </div>
                </div>
              )
            )}
          </section>
        ) : (
          <p className="text-neutral-500">
            目前還沒有品牌 /
            店家資料
          </p>
        )}

      </div>
    </main>
  );
}
