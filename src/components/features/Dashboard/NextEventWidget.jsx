import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { format, differenceInDays, startOfWeek, addWeeks } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';

const NextEventWidget = () => {
    const { t } = useTranslation();
    const [nextEvent, setNextEvent] = useState(null);
    const [weekTrend, setWeekTrend] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/events')
            .then(res => res.json())
            .then(data => {
                const now = new Date();
                const upcoming = data
                    .map(e => ({ ...e, start: new Date(e.start) }))
                    .filter(e => e.start > now)
                    .sort((a, b) => a.start - b.start);
                setNextEvent(upcoming[0]);

                const weekStart = startOfWeek(now);
                const counts = Array.from({ length: 6 }, (_, i) => {
                    const from = addWeeks(weekStart, i);
                    const to = addWeeks(from, 1);
                    return upcoming.filter(e => e.start >= from && e.start < to).length;
                });
                setWeekTrend(counts);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Typography>{t('dashboard.nextEvent.loading')}</Typography></Card>;

    if (!nextEvent) {
        return (
            <Card sx={{ height: '100%', bgcolor: 'primary.main', color: 'white' }}>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <Calendar size={48} style={{ opacity: 0.8, marginBottom: 16 }} />
                    <Typography variant="h6">{t('dashboard.nextEvent.emptyTitle')}</Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>{t('dashboard.nextEvent.emptySubtitle')}</Typography>
                </CardContent>
            </Card>
        );
    }

    const daysLeft = differenceInDays(nextEvent.start, new Date());
    const maxWeek = Math.max(...weekTrend, 1);
    const hasWeekTrend = weekTrend.some(value => value > 0);

    return (
        <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: 4,
                bgcolor: daysLeft < 3 ? 'error.main' : 'primary.main'
            }} />
            <CardContent>
                <Typography variant="overline" color="text.secondary">{t('dashboard.nextEvent.title')}</Typography>
                <Typography variant="h5" fontWeight="bold" gutterBottom>{nextEvent.title}</Typography>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Chip icon={<Calendar size={14} />} label={format(nextEvent.start, "dd 'de' MMMM", { locale: ptBR })} size="small" />
                    <Chip icon={<Clock size={14} />} label={format(nextEvent.start, "HH:mm")} size="small" />
                </Box>

                {nextEvent.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', mb: 2 }}>
                        <MapPin size={16} />
                        <Typography variant="body2">{nextEvent.location}</Typography>
                    </Box>
                )}

                {hasWeekTrend && (
                    <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.75, height: 36 }}>
                            {weekTrend.map((value, index) => (
                                <Box
                                    key={index}
                                    sx={{
                                        flex: 1,
                                        height: value === 0 ? '10%' : `${Math.max((value / maxWeek) * 100, 25)}%`,
                                        borderRadius: '4px 4px 0 0',
                                        bgcolor: index === 0 ? 'primary.main' : 'primary.light',
                                        opacity: value === 0 ? 0.35 : 1,
                                        transition: 'height 0.3s ease'
                                    }}
                                />
                            ))}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                            {t('dashboard.nextEvent.weekTrend')}
                        </Typography>
                    </Box>
                )}

                <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h3" fontWeight="900" color="primary.main">
                        {daysLeft === 0 ? t('dashboard.nextEvent.today') : daysLeft}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {daysLeft === 0
                            ? t('dashboard.nextEvent.todayCaption')
                            : t(daysLeft === 1 ? 'dashboard.nextEvent.dayLeft' : 'dashboard.nextEvent.daysLeft')}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
};

export default NextEventWidget;
