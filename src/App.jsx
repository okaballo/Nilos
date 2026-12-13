import { useLayoutEffect } from 'react'
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { useLang } from './lib/lang.js'
import { Nav } from './components/Nav.jsx'
import { Footer } from './components/Footer.jsx'
import { Home } from './pages/Home.jsx'
import { About, Contact, Copyright, NotFound } from './pages/Simple.jsx'

// Must render before <ScrollRestoration>, so the page is set up before it scrolls.
function PageSetup() {
  const { lang } = useLang()
  const { hash } = useLocation()
  useLayoutEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
    html.toggleAttribute('data-glide', Boolean(hash)) // glide to sections, jump between pages
  }, [lang, hash])
  return null
}

// Freshly opened pages all share the key "default", so tell them apart by address.
const scrollKey = ({ key, pathname }) => (key === 'default' ? pathname : key)

function Shell() {
  const { t } = useLang()
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">{t.skip}</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <PageSetup />
      <ScrollRestoration getKey={scrollKey} />
    </MotionConfig>
  )
}

const pages = [
  { index: true, Component: Home },
  { path: 'about', Component: About },
  { path: 'copyright', Component: Copyright },
  { path: 'contact', Component: Contact },
  { path: '*', Component: NotFound },
]

const router = createBrowserRouter(
  [{ path: '/', Component: Shell, children: [{ path: 'ar', children: pages }, ...pages] }],
  { basename: import.meta.env.BASE_URL },
)

export const App = () => <RouterProvider router={router} />
