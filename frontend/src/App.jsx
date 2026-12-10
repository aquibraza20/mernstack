import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Questions from './pages/Questions';
import Topics from './pages/Topics';
import Papers from './pages/Papers';
import Approvals from './pages/Approvals';
import Settings from './pages/Settings';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/questions" element={<Questions />} />
                <Route path="/questions/add" element={<Questions />} />
                <Route path="/topics" element={<Topics />} />
                <Route path="/papers" element={<Papers />} />
                <Route
                  path="/generate-paper"
                  element={<Navigate to="/" replace />}
                />

                <Route element={<ProtectedRoute allowedRoles={['admin', 'hod']} />}>
                  <Route path="/approvals/pending" element={<Approvals />} />
                  <Route path="/approvals/approved" element={<Approvals />} />
                  <Route path="/approvals/rejected" element={<Approvals />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/settings/subjects" element={<Settings />} />
                  <Route path="/settings/departments" element={<Settings />} />
                  <Route path="/settings/users" element={<Settings />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
