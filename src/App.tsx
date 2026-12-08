import { Navigate, Route, Routes } from 'react-router-dom'
import { DevAuthProvider, DevLayout, DevLogin } from './dev/DevShell'
import { frontend4Routes } from './routes/frontend4Routes'

export default function App() {
  return (
    <DevAuthProvider>
      <Routes>
        <Route path="/login" element={<DevLogin />} />
        <Route element={<DevLayout />}>{frontend4Routes}</Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DevAuthProvider>
  )
}
