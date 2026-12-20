import React from 'react';
import { Box, Chip, Divider, Paper, Typography } from '@mui/material';
import { Keyboard as KeyboardIcon } from '@mui/icons-material';

/**
 * Painel de referência com os atalhos de teclado disponíveis.
 */
const ShortcutsPanel = ({ title, shortcuts }) => (
  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <KeyboardIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
      <Typography variant="subtitle1">{title}</Typography>
    </Box>
    <Divider sx={{ mb: 1 }} />
    {shortcuts.map(({ keys, description }) => (
      <Box
        key={keys}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          py: 0.5
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
        <Chip label={keys} size="small" variant="outlined" />
      </Box>
    ))}
  </Paper>
);

export default ShortcutsPanel;
