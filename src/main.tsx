import { createRoot } from 'react-dom/client'

const url = new URL(location.href)
if (['codenames', 'wordwave'].includes(url.searchParams.get('tab') ?? '')) {
  url.pathname = '/wordwave'
  url.searchParams.delete('tab')
  history.replaceState(null, '', url)
}

if (url.pathname === '/wordwave' || url.pathname === '/wordwave/') {
  document.title = 'Wordwave • Multiplayer word game'
  document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href = '/wordwave/favicon.svg'
  const { default: Wordwave } = await import('./wordwave/app/page')
  createRoot(document.getElementById('root')!).render(<Wordwave />)
} else {
  await import('./portfolio')
}
