import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface AdminColumn<T> {
  header: string
  cell: (row: T) => ReactNode
  /** Label used in mobile cards (defaults to header) */
  mobileLabel?: string
  /** Extra classes applied to both <th> and <td> */
  className?: string
  /** Skip this column in the mobile card view */
  hideOnMobile?: boolean
}

interface AdminDataTableProps<T> {
  columns: AdminColumn<T>[]
  rows: T[]
  rowKey: (row: T, index: number) => string
  /**
   * Custom mobile/tablet card content for a row. When provided, it replaces
   * the auto-generated label/value card and is rendered inside the standard
   * padded row wrapper (`p-3.5 sm:p-4`).
   */
  renderMobileCard?: (row: T) => ReactNode
}

export default function AdminDataTable<T>({
  columns,
  rows,
  rowKey,
  renderMobileCard,
}: AdminDataTableProps<T>) {
  const mobileColumns = columns.filter((column) => !column.hideOnMobile)

  return (
    <>
      {/* Desktop table */}
      <div className="hidden w-full overflow-x-auto lg:block">
        <table className="w-full text-left">
          <thead className="bg-[#1b1b22]">
            <tr className="border-b border-white/10">
              {columns.map((column, index) => (
                <th
                  key={`${column.header}-${index}`}
                  className={cn(
                    "px-5 py-3.5 text-xs font-semibold tracking-wider whitespace-nowrap text-neutral-400 uppercase",
                    column.className
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {rows.map((row, rowIndex) => (
              <tr
                key={rowKey(row, rowIndex)}
                className="transition-colors hover:bg-[#191922]"
              >
                {columns.map((column, columnIndex) => (
                  <td
                    key={`${column.header}-${columnIndex}`}
                    className={cn(
                      "px-5 py-3.5 align-middle text-sm text-neutral-200",
                      column.className
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / tablet cards */}
      <div className="divide-y divide-white/10 lg:hidden">
        {rows.map((row, rowIndex) =>
          renderMobileCard ? (
            <div key={rowKey(row, rowIndex)} className="p-3.5 sm:p-4">
              {renderMobileCard(row)}
            </div>
          ) : (
            <div key={rowKey(row, rowIndex)} className="p-3.5 sm:p-4">
              <div className="overflow-hidden rounded-lg border border-white/10 bg-[#101015] text-xs">
                {mobileColumns.map((column, columnIndex) => (
                  <div
                    key={`${column.header}-${columnIndex}`}
                    className={cn(
                      "grid grid-cols-[105px_1fr] divide-x divide-white/10",
                      columnIndex < mobileColumns.length - 1 &&
                        "border-b border-white/10"
                    )}
                  >
                    <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                      {column.mobileLabel ?? column.header}
                    </span>
                    <span className="min-w-0 truncate px-2.5 py-1.5 text-neutral-200">
                      {column.cell(row)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </>
  )
}
