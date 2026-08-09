import Link from "next/link";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export default function Breadcrumb({
  items,
}: BreadcrumbProps) {
  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm text-neutral-500">
      <Link
        href="/"
        className="transition hover:text-black"
      >
        首頁
      </Link>

      {items.map((item, index) => (
        <div
          key={`${item.label}-${index}`}
          className="flex items-center gap-2"
        >
          <span className="text-neutral-300">
            /
          </span>

          {item.href ? (
            <Link
              href={item.href}
              className="transition hover:text-black"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-neutral-800">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
