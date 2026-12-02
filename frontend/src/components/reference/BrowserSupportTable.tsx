import { BROWSERS, supportCell, type BrowserKey } from "@/lib/browsers";

const MARK = { yes: "✓", partial: "~", no: "✕" } as const;
const CELL = {
  yes: "bg-[#e8f3ef] text-[#1f5f4c]",
  partial: "bg-[#f6f0de] text-[#6b5419]",
  no: "bg-[#f6e9e7] text-[#7d2f28]",
} as const;

/**
 * htmlbook.ru kabi jadval: yuqorida brauzerlar (ikonka + nom), pastda versiya.
 * `icons` — `public/browsers/` dagi rasmlar (bo'lmasa brauzer nomining bosh harfi).
 */
export function BrowserSupportTable({ support, icons = {} }: { support: Record<string, string>; icons?: Partial<Record<BrowserKey, string>> }) {
  const columns = BROWSERS.filter((b) => support[b.key]);
  if (columns.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse overflow-hidden rounded-xl text-center text-sm">
        <thead>
          <tr>
            {columns.map((b) => (
              <th key={b.key} scope="col" className="border border-line bg-surface px-3 py-2.5 font-semibold">
                <span className="inline-flex items-center justify-center gap-2">
                  {icons[b.key] ? (
                    // eslint-disable-next-line @next/next/no-img-element -- kichik statik ikonka
                    <img src={icons[b.key]} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                  ) : (
                    <span aria-hidden="true" className="inline-flex h-[18px] w-[18px] items-center justify-center rounded bg-[#dfe7ec] text-[0.6875rem] font-bold text-[#334155]">
                      {b.name.charAt(0)}
                    </span>
                  )}
                  {b.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {columns.map((b) => {
              const cell = supportCell(support[b.key]);
              return (
                <td key={b.key} className={`border border-line px-3 py-2 font-medium ${CELL[cell.kind]}`}>
                  <span aria-hidden="true" className="mr-1.5">{MARK[cell.kind]}</span>{cell.text}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
