import { Link, useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { PageHeader } from '@/components/admin/PageHeader'
import { FloatingInput, FloatingTextarea } from '@/components/admin/FloatingField'
import { FieldError } from '@/components/admin/FieldError'
import type { PageRow, TextRow } from './PagesIndexPage'

// GET /admin/pages/create and /admin/pages/{id}/edit; saved by POST /admin/pages or /admin/pages/{id}.
// English is required, other languages optional (an empty part shows the English one).
export default function PageFormPage({ page, texts }: { page: PageRow; texts: TextRow[] }) {
  const initial: Record<string, string | boolean | number> = { slug: page.slug, sort_order: page.sort_order, is_published: page.is_published }
  for (const text of texts) {
    initial[`title_${text.locale}`] = text.title
    initial[`description_${text.locale}`] = text.description
    initial[`body_${text.locale}`] = text.body
  }
  const form = useForm(initial)
  const value = (key: string) => String(form.data[key] ?? '')
  const set = (key: string, next: string | boolean) => form.setData(key, next)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    form.transform((data) => ({ ...data, sort_order: String(data.sort_order ?? '0'), is_published: data.is_published ? '1' : '0' }))
    form.post(page.id ? `/admin/pages/${page.id}` : '/admin/pages')
  }
  return (
    <>
      <PageHeader />
      <form onSubmit={submit} className="max-w-4xl space-y-5" data-testid="page-form">
        <Card>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <FloatingInput label="Address (/pages/…)" required value={value('slug')} onChange={(e) => set('slug', e.target.value)}
              error={form.errors.slug} errorTestid="error-slug" className="sm:col-span-2" placeholder="about-us" />
            <FloatingInput label="Order" type="number" value={value('sort_order')} onChange={(e) => set('sort_order', e.target.value)} />
            <label className="flex items-center gap-2 text-sm sm:col-span-3">
              <Checkbox checked={Boolean(form.data.is_published)} onCheckedChange={(on) => set('is_published', on === true)} /> Published
            </label>
          </CardContent>
        </Card>
        <FieldError message={form.errors.en} testid="error-en" />
        {texts.map((text) => (
          <Card key={text.locale}>
            <CardHeader>
              <CardTitle className="text-base">
                {text.locale === 'en' ? 'English (required)' : `${text.locale.toUpperCase()} (optional: empty parts show the English)`}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <FloatingInput label="Title" required={text.locale === 'en'} value={value(`title_${text.locale}`)} onChange={(e) => set(`title_${text.locale}`, e.target.value)} />
              <FloatingInput label="Description" value={value(`description_${text.locale}`)} onChange={(e) => set(`description_${text.locale}`, e.target.value)} />
              <FloatingTextarea label="Text (HTML: headings, lists, links)" rows={8} mono value={value(`body_${text.locale}`)} onChange={(e) => set(`body_${text.locale}`, e.target.value)} />
            </CardContent>
          </Card>
        ))}
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={form.processing} className="h-11 px-6" data-testid="save-page">Save</Button>
          <Button variant="ghost" asChild className="h-11"><Link href={page.id ? `/admin/pages/${page.id}` : '/admin/pages'}>Cancel</Link></Button>
        </div>
      </form>
    </>
  )
}
