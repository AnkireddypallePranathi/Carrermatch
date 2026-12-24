import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import { About, Home } from './pages/Site';

export default function App() {
  const loggedIn = () => Boolean(localStorage.getItem('token'));
  const Private = () => (loggedIn() ? <Dashboard /> : <Navigate to="/login" />);

  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/app" element={<Private />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
