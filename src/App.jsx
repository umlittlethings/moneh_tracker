/**
 * App — Root component Money Tracker.
 * Membungkus DashboardPage dengan Redux Provider.
 * Import global styles.
 */
import { Provider } from 'react-redux';
import store from './store';
import DashboardPage from './pages/DashboardPage';

import './styles/variables.css';
import './styles/reset.css';
import './styles/global.css';

const App = () => (
  <Provider store={store}>
    <DashboardPage />
  </Provider>
);

export default App;
