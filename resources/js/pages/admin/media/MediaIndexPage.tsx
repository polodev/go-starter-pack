import { useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'
import { FloatingInput, FloatingSelect } from '@/components/admin/FloatingField'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ListFooter } from '@/components/admin/ListFooter'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'
import type { Pagination } from '@/types/admin'

type MediaRow = { id: number; file_name: string; owner: string; collection: string; mime: string; kb: number; public: boolean; url: string }

// GET /admin/media: every stored file; staff with media.manage upload to the shared library and delete.
export default function MediaIndexPage({ items, pagination }: { items: MediaRow[]; pagination: Pagination }) {
  const can = useCan()
  const form = useForm<{ file: File | null; visibility: string }>({ file: null, visibility: 'private' })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    form.post('/admin/media', { forceFormData: true, onSuccess: () => { form.reset(); formElement.reset() } })
  }
  return (
    <>
      <PageHeader description="Files stored through the media module." />
      {can('media.manage') && (
        <Card className="mb-5 py-4">
          <CardContent>
            <form onSubmit={submit} className="flex flex-wrap items-start gap-2" data-testid="upload-form">
              <FloatingInput label="File" type="file" name="file" required onChange={(e) => form.setData('file', e.target.files?.[0] ?? null)} className="w-full sm:w-80" />
              <FloatingSelect label="Who can open it" value={form.data.visibility} onChange={(e) => form.setData('visibility', e.target.value)} className="w-full sm:w-64">
                <option value="private">Private (staff only)</option>
                <option value="public">Public (anyone with the link)</option>
              </FloatingSelect>
              <Button type="submit" className="h-11" disabled={form.processing || !form.data.file}><Upload /> Upload</Button>
            </form>
          </CardContent>
        </Card>
      )}
      <SimpleTable
        rows={items}
        rowKey={(item) => item.id}
        rowTestid="media-row"
        empty="No files yet."
        columns={[
          { header: 'ID', className: 'w-16', cell: (item) => <a href={item.url} className="font-medium text-primary hover:underline" data-testid="id-link">{item.id}</a> },
          { header: 'File', className: 'whitespace-normal break-all', cell: (item) => item.file_name },
          { header: 'Owner', cell: (item) => item.owner },
          { header: 'Collection', cell: (item) => item.collection },
          { header: 'Type', cell: (item) => <span className="text-muted-foreground">{item.mime}</span> },
          { header: 'Size', className: 'text-right tabular-nums', cell: (item) => `${item.kb} KB` },
          { header: 'Visibility', cell: (item) => <StatusBadge text={item.public ? 'public' : 'private'} tone={item.public ? 'info' : 'muted'} /> },
          {
            header: 'Actions',
            className: 'text-right',
            cell: (item) => (
              <span className="inline-flex items-center gap-2">
                <a href={item.url} className="text-primary hover:underline">Open</a>
                {can('media.manage') && (
                  <ConfirmAction href={`/admin/media/${item.id}/delete`} label={<span className="sr-only">Delete</span>} icon={<Trash2 />} variant="ghost" testid="delete-media"
                    title="Delete this file?" description={`${item.file_name} is removed from storage for good.`} />
                )}
              </span>
            ),
          },
        ]}
      />
      <ListFooter pagination={pagination} noun="file(s)" />
    </>
  )
}
