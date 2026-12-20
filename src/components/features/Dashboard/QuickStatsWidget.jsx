import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';
import { Music, ListMusic } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const QuickStatsWidget = () => {
    const { t } = useTranslation();
    const [stats, setStats] = useState({ setlists: 0, songs: 0 });
    const [trend, setTrend] = useState([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        fetch('/api/setlists')
            .then(res => res.json())
            .then(data => {
                const totalSongs = data.reduce((acc, curr) => acc + (curr.songs?.length || 0), 0);
                setStats({ setlists: data.length, songs: totalSongs });
                setTrend(data.slice(-8).map(s => s.songs?.length || 0));
                setLoaded(true);
            })
            .catch(err => {
                console.error(err);
                setLoaded(true);
            });
    }, []);

    const maxTrend = Math.max(...trend, 1);
    const average = stats.setlists > 0 ? Math.round(stats.songs / stats.setlists) : 0;

    return (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Typography variant="overline" color="text.secondary">{t('dashboard.stats.title')}</Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={6}>
                        <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, textAlign: 'center' }}>
                            <ListMusic color="#666" size={24} />
                            <Typography variant="h4" fontWeight="bold">{stats.setlists}</Typography>
                            <Typography variant="caption">{t('dashboard.stats.setlists')}</Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={6}>
                        <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, textAlign: 'center' }}>
                            <Music color="#666" size={24} />
                            <Typography variant="h4" fontWeight="bold">{stats.songs}</Typography>
                            <Typography variant="caption">{t('dashboard.stats.songs')}</Typography>
                        </Box>
                    </Grid>
                </Grid>
                {trend.length > 0 && (
                    <Box sx={{ mt: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.75, height: 44 }}>
                            {trend.map((value, index) => (
                                <Box
                                    key={index}
                                    sx={{
                                        flex: 1,
                                        height: `${Math.max((value / maxTrend) * 100, 8)}%`,
                                        borderRadius: '4px 4px 0 0',
                                        bgcolor: index === trend.length - 1 ? 'primary.main' : 'primary.light',
                                        transition: 'height 0.3s ease'
                                    }}
                                />
                            ))}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                            {t('dashboard.stats.trendLabel', { value: average })}
                        </Typography>
                    </Box>
                )}
                {loaded && stats.setlists === 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                        {t('dashboard.stats.empty')}
                    </Typography>
                )}
            </CardContent>
        </Card>
    );
};

export default QuickStatsWidget;
