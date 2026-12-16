import { StrictMode, useEffect, type ComponentProps } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router'
import './main.css'

import Details from './details.tsx'
import Discovery from './discovery.tsx'
import Profile from './profile.tsx'
import Sidebar from './components/side-bar/side-bar.tsx'
import TopBar from './components/top-bar/top-bar.tsx'
import useFavorites from "./hooks/useFavorites.ts";
import useCurrentlyReading from "./hooks/useCurrentlyReading.ts";
import useCompleted from "./hooks/useCompleted.ts";
import useWantToRead from "./hooks/useWantToRead.ts";

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function SearchPage({myFavorites, currentlyReading, completed, wantToRead}:{myFavorites: string[], currentlyReading: string[], completed: string[], wantToRead: string[]}) {
  // React Router already decodes URL params.
  const { query = "" } = useParams()
  return <Discovery query={query} myFavorites={myFavorites} currentlyReading={currentlyReading} completed={completed} wantToRead={wantToRead} />
}

function DetailsPage(props: Omit<ComponentProps<typeof Details>, "isbn">) {
  const { isbn = "" } = useParams()
  return <Details isbn={isbn} {...props} />
}

export default function MainContent() {
  const { favorites, toggleFavorite } = useFavorites();
  const { currentlyReading, toggleCurrentlyReading } = useCurrentlyReading();
  const { completed, toggleCompleted } = useCompleted();
  const { wantToRead, toggleWantToRead } = useWantToRead();

  return (
    <Routes>
      <Route index element={<Discovery 
          myFavorites={favorites}
          currentlyReading={currentlyReading}
          completed={completed}
          wantToRead={wantToRead}
        />} />
      <Route path="details/:isbn" element={<DetailsPage favorites={favorites} toggleFavorite={toggleFavorite} currentlyReading={currentlyReading} toggleCurrentlyReading={toggleCurrentlyReading} completed={completed} toggleCompleted={toggleCompleted} wantToRead={wantToRead} toggleWantToRead={toggleWantToRead}/>} />
      <Route path="profile" element={<Profile favorites={favorites} currentlyReading={currentlyReading} completed={completed} wantToRead={wantToRead}/>} />
      <Route path="search/:query" element={<SearchPage myFavorites={favorites} currentlyReading={currentlyReading} completed={completed} wantToRead={wantToRead}/>} />
      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Sidebar />

      <main id="top" className="main-content mobile-main-content">
        <TopBar/>
        <MainContent/>
      </main>
    </BrowserRouter>
  </StrictMode>,
)
