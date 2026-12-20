import React from 'react';
import { Grid, Typography, Box, Tooltip, IconButton } from '@mui/material';
import { InfoOutlined as InfoIcon } from '@mui/icons-material';
import ShortcutsPanel from '../common/ShortcutsPanel';
import SmartMetronome from './SmartMetronome';
import SimpleTuner from './SimpleTuner';
import IdeaPad from './IdeaPad';

const TOOL_TIPS = {
    metronome: 'Mantenha o ritmo com cliques sonoros ajustáveis.',
    tuner: 'Afine seu instrumento com precisão em tempo real.',
    ideaPad: 'Anote ideias e frases musicais rapidamente.'
};

const SHORTCUTS = [
    { keys: 'Espaço', description: 'Iniciar/parar o metrônomo' },
    { keys: '+ / -', description: 'Ajustar o BPM do metrônomo' }
];

const ToolHeader = ({ label, tooltip }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle1">{label}</Typography>
        <Tooltip title={tooltip} arrow placement="top">
            <IconButton size="small" aria-label={label}>
                <InfoIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    </Box>
);

const ToolsWrapper = () => {
    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>Ferramentas de Estúdio</Typography>
            <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                    <ToolHeader label="Metrônomo" tooltip={TOOL_TIPS.metronome} />
                    <SmartMetronome />
                </Grid>
                <Grid item xs={12} md={6}>
                    <ToolHeader label="Afinador" tooltip={TOOL_TIPS.tuner} />
                    <SimpleTuner />
                </Grid>
                <Grid item xs={12}>
                    <ToolHeader label="Bloco de Ideias" tooltip={TOOL_TIPS.ideaPad} />
                    <IdeaPad />
                </Grid>
                <Grid item xs={12}>
                    <ShortcutsPanel title="Atalhos das Ferramentas" shortcuts={SHORTCUTS} />
                </Grid>
            </Grid>
        </Box>
    );
};

export default ToolsWrapper;
