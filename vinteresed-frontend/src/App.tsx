import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { CacheProvider } from '@/context/CacheContext';
import { HomePage, LoginPage, RegisterPage, CreatePinPage, PinDetailPage, UserProfilePage, SearchPage } from '@/pages';
import '@/index.css';

function App() {
  return (
    <ThemeProvider>
      <CacheProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/create" element={<CreatePinPage />} />
              <Route path="/pin/:id" element={<PinDetailPage />} />
              <Route path="/profile/:userId" element={<UserProfilePage />} />
              <Route path="/search" element={<SearchPage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </CacheProvider>
    </ThemeProvider>
  );
}

export default App;
