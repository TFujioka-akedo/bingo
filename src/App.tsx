import { useEffect, useState } from 'react'
import { DrawScreen } from './screens/DrawScreen'
import { CardScreen } from './screens/CardScreen'
import { CheckScreen } from './screens/CheckScreen'
import { PrintScreen } from './screens/PrintScreen'

export type Route = 'draw' | 'card' | 'print' | 'check'

export function routeFromHash(hash: string): Route {
  switch (hash.replace(/^#/, '').split('?')[0]!.replace(/\/+$/, '')) {
    case '/card':
      return 'card'
    case '/print':
      return 'print'
    case '/check':
      return 'check'
    default:
      return 'draw'
  }
}

function useRoute(): Route {
  const [route, setRoute] = useState(() => routeFromHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(routeFromHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function App() {
  const route = useRoute()
  switch (route) {
    case 'card':
      return <CardScreen />
    case 'print':
      return <PrintScreen />
    case 'check':
      return <CheckScreen />
    default:
      return <DrawScreen />
  }
}
