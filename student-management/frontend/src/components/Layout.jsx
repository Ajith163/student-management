import { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, IconButton, Chip, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Divider, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import UploadIcon from '@mui/icons-material/CloudUpload';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/index.js';
import { useThemeMode } from '../theme/ThemeProvider.jsx';

const drawerWidth = 240;

export default function Layout() {
	const navigate = useNavigate();
	const location = useLocation();
	const dispatch = useDispatch();
	const user = useSelector((s) => s.auth.user);
	const isMdUp = useMediaQuery('(min-width:900px)');
	const [open, setOpen] = useState(false);
	const { mode, toggle } = useThemeMode();

	const Nav = (
		<Box sx={{ width: drawerWidth }} role="presentation" onClick={() => !isMdUp && setOpen(false)}>
			<Toolbar />
			<Divider />
			<List>
				<ListItemButton selected={location.pathname === '/'} onClick={() => navigate('/')}> 
					<ListItemIcon><DashboardIcon /></ListItemIcon>
					<ListItemText primary="Dashboard" />
				</ListItemButton>
				<ListItemButton selected={location.pathname.startsWith('/students')} onClick={() => navigate('/students')}>
					<ListItemIcon><PeopleIcon /></ListItemIcon>
					<ListItemText primary="Students" />
				</ListItemButton>
				{user?.role === 'admin' && (
					<ListItemButton selected={location.pathname === '/students/import'} onClick={() => navigate('/students/import')}>
						<ListItemIcon><UploadIcon /></ListItemIcon>
						<ListItemText primary="Import" />
					</ListItemButton>
				)}
			</List>
		</Box>
	);

	return (
		<Box sx={{ display: 'flex' }}>
			<AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
				<Toolbar>
					{!isMdUp && (
						<IconButton color="inherit" edge="start" onClick={() => setOpen(true)} sx={{ mr: 2 }} aria-label="menu">
							<MenuIcon />
						</IconButton>
					)}
					<Typography component={Link} to="/" variant="h6" sx={{ color: 'inherit', textDecoration: 'none' }}>SMS</Typography>
					<Box sx={{ flex: 1 }} />
					<IconButton color="inherit" onClick={toggle} aria-label="Theme toggle" sx={{ mr: 1 }}>
						{mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
					</IconButton>
					{user && <Chip label={`${user.name} • ${user.role}`} size="small" color="secondary" sx={{ mr: 1 }} />}
					{user ? (
						<Button color="inherit" onClick={() => { dispatch(logout()); navigate('/login'); }}>Logout</Button>
					) : (
						<Box sx={{ display: 'flex', gap: 1 }}>
							<Button color="inherit" component={Link} to="/login">Login</Button>
							<Button color="inherit" component={Link} to="/register">Register</Button>
						</Box>
					)}
				</Toolbar>
			</AppBar>

			{isMdUp ? (
				<Drawer variant="permanent" open sx={{
					width: drawerWidth,
					flexShrink: 0,
					[`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
				}}>
					{Nav}
				</Drawer>
			) : (
				<Drawer open={open} onClose={() => setOpen(false)}>{Nav}</Drawer>
			)}

			<Box component="main" sx={{ flexGrow: 1, p: 3 }}>
				<Toolbar />
				<Container maxWidth="lg">
					<Outlet />
				</Container>
			</Box>
		</Box>
	);
}


