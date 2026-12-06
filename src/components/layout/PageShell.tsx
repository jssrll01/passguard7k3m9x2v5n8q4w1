import { ReactNode } from 'react'
import { usePageFocus } from '../../hooks/usePageFocus'
export const PageShell = ({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) => {
  const ref = usePageFocus()
  return <section>
    <h1 ref={ref} tabIndex={-1} className="text-3xl md:text-5xl font-semibold outline-none">{title}</h1>
    {lead && <p className="text-muted mt-3 max-w-2xl">{lead}</p>}
    <div className="mt-8 space-y-6">{children}</div>
  </section>
}
