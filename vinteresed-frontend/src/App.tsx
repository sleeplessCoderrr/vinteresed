import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { HomePage, LoginPage, RegisterPage, CreatePinPage } from '@/pages';
import '@/index.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/create" element={<CreatePinPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
