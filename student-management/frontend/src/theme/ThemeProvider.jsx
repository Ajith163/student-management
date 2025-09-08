import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createTheme, CssBaseline, ThemeProvider as MuiThemeProvider } from '@mui/material';

const ThemeModeContext = createContext({ mode: 'light', toggle: () => {} });

export function useThemeMode() {
	return useContext(ThemeModeContext);
}

export default function ThemeProvider({ children }) {
	const [mode, setMode] = useState(() => localStorage.getItem('themeMode') || 'light');

	useEffect(() => {
		localStorage.setItem('themeMode', mode);
	}, [mode]);

	const toggle = useCallback(() => setMode((m) => (m === 'light' ? 'dark' : 'light')), []);

	const theme = useMemo(
		() =>
			createTheme({
				palette: {
					mode,
					primary: { main: '#1976d2' },
					background: { },
				},
				typography: {
					fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
					h5: { fontWeight: 600 },
					subtitle1: { fontWeight: 600 },
				},
				components: {
					MuiContainer: { styleOverrides: { root: { paddingTop: 16, paddingBottom: 16 } } },
				},
			}),
		[mode],
	);

	return (
		<ThemeModeContext.Provider value={{ mode, toggle }}>
			<MuiThemeProvider theme={theme}>
				<CssBaseline />
				{children}
			</MuiThemeProvider>
		</ThemeModeContext.Provider>
	);
}


