import { useState } from 'react';
import {
    AppBar,
    Box,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography
} from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Calendar, ListMusic, Mic2, Home, LogOut, Menu } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const DRAWER_WIDTH = 240;

const drawerPaperSx = {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box',
    bgcolor: 'background.paper',
    borderRight: '1px solid rgba(255, 255, 255, 0.12)'
};

const DashboardLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const menuItems = [
        { text: 'Início', icon: <Home size={20} />, path: '/dashboard' },
        { text: 'Agenda', icon: <Calendar size={20} />, path: '/agenda' },
        { text: 'Setlists', icon: <ListMusic size={20} />, path: '/setlists' },
        { text: 'Ferramentas', icon: <Mic2 size={20} />, path: '/tools' },
    ];

    const handleNavigate = (path) => {
        navigate(path);
        setMobileOpen(false);
    };

    const drawerContent = (
        <>
            <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box component="img" src="/logo-musical.svg" alt="Mesa Digital" sx={{ width: 32, height: 32 }} />
                <Typography variant="h6" fontWeight="bold">Mesa Digital</Typography>
            </Box>

            <List sx={{ px: 2 }}>
                {menuItems.map((item) => (
                    <ListItemButton
                        key={item.text}
                        onClick={() => handleNavigate(item.path)}
                        sx={{
                            borderRadius: 2,
                            mb: 1,
                            bgcolor: location.pathname === item.path ? 'action.selected' : 'transparent',
                            color: location.pathname === item.path ? 'primary.main' : 'text.secondary',
                            '&:hover': {
                                bgcolor: 'action.hover',
                                color: 'text.primary'
                            }
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                            {item.icon}
                        </ListItemIcon>
                        <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 500 }} />
                    </ListItemButton>
                ))}
            </List>

            <Box sx={{ mt: 'auto', p: 2 }}>
                <ListItemButton onClick={() => handleNavigate('/')} sx={{ borderRadius: 2, color: 'error.main' }}>
                    <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}><LogOut size={20} /></ListItemIcon>
                    <ListItemText primary="Sair" />
                </ListItemButton>
            </Box>
        </>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: 'none', md: 'block' },
                    width: DRAWER_WIDTH,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': drawerPaperSx,
                }}
            >
                {drawerContent}
            </Drawer>

            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiDrawer-paper': drawerPaperSx,
                }}
            >
                {drawerContent}
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                <AppBar
                    position="sticky"
                    sx={{
                        display: { md: 'none' },
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        boxShadow: 'none'
                    }}
                >
                    <Toolbar>
                        <IconButton
                            edge="start"
                            aria-label="Abrir menu"
                            onClick={() => setMobileOpen(true)}
                            sx={{ mr: 1, color: 'inherit' }}
                        >
                            <Menu size={22} />
                        </IconButton>
                        <Typography variant="h6" fontWeight="bold" noWrap>Mesa Digital</Typography>
                    </Toolbar>
                </AppBar>

                <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            style={{ height: '100%' }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </Box>
            </Box>
        </Box>
    );
};

export default DashboardLayout;
