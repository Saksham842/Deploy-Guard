import ContiantHero from '../components/ContiantHero';
import ContiantSections from '../components/ContiantSections';
import ContiantTerminal from '../components/ContiantTerminal';

export default function Login() {
  const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

  function handleLogin() {
    window.location.href = `${API_URL}/api/auth/github`;
  }

  function handleDemoLogin() {
    localStorage.setItem('dg_token', 'demo_token');
    localStorage.setItem('dg_username', 'deployguard-demo');
    localStorage.setItem('dg_avatar', 'https://avatars.githubusercontent.com/u/9919?s=200&v=4');
    window.location.href = '/dashboard';
  }

  return (
    <div className="w-full min-h-screen dg-canvas overflow-x-hidden">
      <ContiantHero onLogin={handleLogin} onDemoLogin={handleDemoLogin} />
      <ContiantSections />
      <ContiantTerminal onLogin={handleLogin} onDemoLogin={handleDemoLogin} />
    </div>
  );
}
