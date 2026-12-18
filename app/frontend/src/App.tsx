import { Provider } from 'react-redux';
import { Toaster } from 'sonner';
import { DashboardPage } from './pages/Dashboard';
import { store } from './store/store';

export function App() {
  return (
    <Provider store={store}>
      <Toaster richColors position="top-right" theme="dark" />
      <DashboardPage />
    </Provider>
  );
}

export default App;
