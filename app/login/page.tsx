import Link from "next/link";
import { login } from "./actions";

type Props = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">

        <Link
          href="/"
          className="mb-10 text-sm text-neutral-500 hover:text-black"
        >
          ← 返回 Travel Wiki
        </Link>

        <div className="rounded-3xl border border-neutral-200 bg-white p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-widest text-neutral-400">
              TRAVEL WIKI
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              管理員登入
            </h1>

            <p className="mt-3 text-neutral-500">
              登入後即可管理國家、城市、分類、品牌與分店。
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              登入失敗：{error}
            </div>
          )}

          <form action={login} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email
              </label>

              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none transition focus:border-black"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                密碼
              </label>

              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none transition focus:border-black"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-black px-5 py-3 font-medium text-white transition hover:bg-neutral-700"
            >
              登入管理後台
            </button>

          </form>
        </div>

      </div>
    </main>
  );
}
