import { useAuth } from './hooks/useAuth';
import { AuthForms } from './components/AuthForms';
import { Dashboard } from './components/Dashboard';
import { Loader2 } from 'lucide-react';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="animate-spin" size={24} />
          <span>Loading Sweet Shop...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForms />;
  }

  return <Dashboard />;
}

export default App;