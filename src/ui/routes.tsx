import { Navigate, type RouteObject } from 'react-router'
import { PublicOnly, RequireUser, WhenReady } from './guards'
import { CheckEmail } from './pages/CheckEmail'
import { ForgotPassword } from './pages/ForgotPassword'
import { Home } from './pages/Home'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { ResetPassword } from './pages/ResetPassword'
import { Settings } from './pages/Settings'
import { SignUp } from './pages/SignUp'

export const routes: RouteObject[] = [
  {
    element: <WhenReady />,
    children: [
      {
        element: <PublicOnly />,
        children: [
          { path: '/', element: <Landing /> },
          { path: '/signup', element: <SignUp /> },
          { path: '/signup/check-email', element: <CheckEmail /> },
          { path: '/login', element: <Login /> },
          { path: '/forgot-password', element: <ForgotPassword /> },
        ],
      },
      { path: '/reset-password', element: <ResetPassword /> },
      {
        element: <RequireUser />,
        children: [
          { path: '/app', element: <Home /> },
          { path: '/app/settings', element: <Settings /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]
