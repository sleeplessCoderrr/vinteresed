import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function RegisterPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await authApi.register({ email, username, password });
      login(data.accessToken, data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#111111] p-6">
      <div className="w-full max-w-[400px]">
        <div className="bg-[#282828] rounded-lg p-8 shadow-xl border border-[#404040]">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-[#e60023] rounded-full mb-4">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-white mb-1">Welcome to Vinteresed</h1>
            <p className="text-[#b3b3b3] text-sm">Find new ideas to try</p>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6 bg-[#e60023]/10 border-[#e60023]/30 text-[#e60023] p-4 rounded-md">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 bg-[#3a3a3a] border-[#505050] rounded-md text-white placeholder:text-[#808080] focus:border-[#e60023] focus:ring-1 focus:ring-[#e60023] px-4"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username" className="text-white text-sm font-medium">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-11 bg-[#3a3a3a] border-[#505050] rounded-md text-white placeholder:text-[#808080] focus:border-[#e60023] focus:ring-1 focus:ring-[#e60023] px-4"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white text-sm font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="h-11 bg-[#3a3a3a] border-[#505050] rounded-md text-white placeholder:text-[#808080] focus:border-[#e60023] focus:ring-1 focus:ring-[#e60023] px-4"
              />
            </div>
            
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#e60023] hover:bg-[#ad081b] text-white font-semibold rounded-full text-sm mt-4"
            >
              {loading ? 'Creating account...' : 'Continue'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#404040]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#282828] text-[#808080]">OR</span>
            </div>
          </div>

          <p className="text-center text-[#b3b3b3] text-sm">
            Already a member?{' '}
            <Link to="/login" className="text-white font-medium hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
