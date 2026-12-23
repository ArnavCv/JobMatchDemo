import { Compass } from 'lucide-react'
import { Link } from 'react-router'

import { EmptyState } from '../components/ui/EmptyState'

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <EmptyState icon={Compass} title="Page not found" action={<Link to="/" className="font-semibold text-brand-600">Go home</Link>}>
        The page you're looking for doesn't exist or has moved.
      </EmptyState>
    </div>
  )
}
