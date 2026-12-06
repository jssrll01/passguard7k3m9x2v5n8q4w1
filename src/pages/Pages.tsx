import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { Card } from '../components/ui/Card'
export const NotFound = () => <PageShell title="404"><Card>That page doesn’t exist. <Link className="text-cyan underline" to="/">Go home</Link></Card></PageShell>
