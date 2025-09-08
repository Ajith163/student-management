import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import ThemeProvider from './theme/ThemeProvider.jsx';
import { SnackbarProvider } from 'notistack';
import { attachUnauthorizedInterceptor } from './lib/apiClient.js';
import './index.css';
import App from './App.jsx';

const queryClient = new QueryClient();
attachUnauthorizedInterceptor(store);

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<Provider store={store}>
			<QueryClientProvider client={queryClient}>
				<BrowserRouter>
					<ThemeProvider>
						<SnackbarProvider maxSnack={3} autoHideDuration={2500} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
							<App />
						</SnackbarProvider>
					</ThemeProvider>
				</BrowserRouter>
			</QueryClientProvider>
		</Provider>
	</StrictMode>,
);
