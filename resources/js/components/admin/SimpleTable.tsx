import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

export type Column<Row> = { header: ReactNode; cell: (row: Row) => ReactNode; className?: string }

// A card with a table: one row per item, an empty message when there are none. rowTestid marks each row.
export function SimpleTable<Row>({
  rows, columns, rowKey, empty, rowTestid, testid,
}: {
  rows: Row[]
  columns: Column<Row>[]
  rowKey: (row: Row, index: number) => string | number
  empty: ReactNode
  rowTestid?: string
  testid?: string
}) {
  return (
    <Card className="py-0">
      <Table data-testid={testid}>
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => (
              <TableHead key={index} className={cn(index === 0 && 'pl-4', index === columns.length - 1 && 'pr-4', column.className)}>{column.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow key={rowKey(row, rowIndex)} data-testid={rowTestid}>
              {columns.map((column, index) => (
                <TableCell key={index} className={cn(index === 0 && 'pl-4', index === columns.length - 1 && 'pr-4', column.className)}>{column.cell(row)}</TableCell>
              ))}
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow><TableCell colSpan={columns.length} className="py-8 text-center text-muted-foreground">{empty}</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  )
}
