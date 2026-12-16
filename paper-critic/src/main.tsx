import { StrictMode, useEffect, type ComponentProps } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router'

import { Amplify } from 'aws-amplify'

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
    },
  },
})

import './main.css'

import Details from './details.tsx'
import Discovery from './discovery.tsx'
import { MyProfile, PublicProfile } from './profile.tsx'
import SignIn from './sign-in.tsx'
import Sidebar from './components/side-bar/side-bar.tsx'
import TopBar from './components/top-bar/top-bar.tsx'
import useShelves from "./hooks/useShelves.ts";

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
  // Saved to your profile when signed in, or this browser when logged out.
  const {
    favorites, toggleFavorite,
    currentlyReading, toggleCurrentlyReading,
    completed, toggleCompleted,
    wantToRead, toggleWantToRead,
  } = useShelves();

  return (
    <Routes>
      <Route index element={<Discovery 
          myFavorites={favorites}
          currentlyReading={currentlyReading}
          completed={completed}
          wantToRead={wantToRead}
        />} />
      <Route path="details/:isbn" element={<DetailsPage favorites={favorites} toggleFavorite={toggleFavorite} currentlyReading={currentlyReading} toggleCurrentlyReading={toggleCurrentlyReading} completed={completed} toggleCompleted={toggleCompleted} wantToRead={wantToRead} toggleWantToRead={toggleWantToRead}/>} />
      <Route path="profile" element={<MyProfile favorites={favorites} currentlyReading={currentlyReading} completed={completed} wantToRead={wantToRead}/>} />
      <Route path="profile/:username" element={<PublicProfile />} />
      <Route path="search/:query" element={<SearchPage myFavorites={favorites} currentlyReading={currentlyReading} completed={completed} wantToRead={wantToRead}/>} />
      <Route path="login" element={<SignIn />} />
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
