import React from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Slider, 
  IconButton, 
  Paper,
  Grid,
  Divider,
  Avatar,
  Tooltip,
  useTheme
} from '@mui/material';
import { 
  VolumeUp as VolumeUpIcon, 
  VolumeMute as VolumeMuteIcon,
  OpenInNew as OpenInNewIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon
} from '@mui/icons-material';
import { useWebRTC } from '../../contexts/webrtc/WebRTCContext';
import { useTranslation } from 'react-i18next';
import ConnectionQualityIndicator from '../audio/ConnectionQualityIndicator';
import VUMeter from '../audio/VUMeter';

const INSTRUMENT_COLORS = {
  violao: '#8B4513',
  guitarra: '#DC143C',
  guitar: '#DC143C',
  baixo: '#4169E1',
  bass: '#4169E1',
  bateria: '#8B4513',
  drums: '#8B4513',
  piano: '#1E1E1E',
  voz: '#FF6347',
  vocals: '#FF6347',
  violino: '#8B008B',
  violin: '#8B008B',
  saxofone: '#FFD700',
  saxophone: '#FFD700',
  trompete: '#B8860B',
  trumpet: '#B8860B',
  outro: '#696969',
  other: '#696969'
};

const faderSx = (color) => ({
  flexGrow: 1,
  '& .MuiSlider-thumb': { width: 14, height: 14, bgcolor: color },
  '& .MuiSlider-track': { bgcolor: color },
  '& .MuiSlider-rail': { bgcolor: color, opacity: 0.3 }
});

/**
 * Componente resumido de mesa de mixagem para o painel lateral
 */
const MixerPanel = ({ onShowFullMixer }) => {
  const { 
    users, 
    localUser, 
    audioEnabled, 
    toggleAudio, 
    userVolumes, 
    setUserVolume, 
    masterVolume, 
    setMasterVolume,
    audioLevels
  } = useWebRTC();
  const { t } = useTranslation();
  const theme = useTheme();

  // Função para alternar mudo/som para um usuário
  const handleToggleUserMute = (userId) => {
    const currentVolume = userVolumes[userId] || 1;
    setUserVolume(userId, currentVolume === 0 ? 1 : 0);
  };

  // Função para alternar mudo/som master
  const handleToggleMasterMute = () => {
    setMasterVolume(masterVolume === 0 ? 1 : 0);
  };
  
  // Ordenar usuários (usuário local primeiro)
  const sortedUsers = [...users].sort((a, b) => {
    if (a.id === localUser?.id) return -1;
    if (b.id === localUser?.id) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          {t('mixer.compactTitle')}
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          size="small"
          startIcon={<OpenInNewIcon />}
          onClick={onShowFullMixer}
        >
          {t('mixer.openFull')}
        </Button>
      </Box>
      
      <Divider sx={{ mb: 3 }} />
      
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom id="master-volume-label">
          {t('mixer.masterVolume')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Tooltip title={masterVolume === 0 ? t('mixer.unmute') : t('mixer.mute')} arrow>
            <IconButton
              color={masterVolume === 0 ? 'error' : 'primary'}
              onClick={handleToggleMasterMute}
              size="small"
              aria-label={masterVolume === 0 ? t('mixer.unmute') : t('mixer.mute')}
            >
              {masterVolume === 0 ? <VolumeMuteIcon /> : <VolumeUpIcon />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title={t('studio.masterVolumeTooltip', { percent: Math.round(masterVolume * 100) })} arrow>
            <Slider
              value={masterVolume * 100}
              onChange={(e, newValue) => setMasterVolume(newValue / 100)}
              aria-labelledby="master-volume-label"
              aria-valuetext={`${Math.round(masterVolume * 100)}%`}
              size="small"
              sx={faderSx(theme.palette.primary.main)}
            />
          </Tooltip>
          
          <Typography variant="body2" sx={{ minWidth: 36, textAlign: 'right' }}>
            {Math.round(masterVolume * 100)}%
          </Typography>
        </Box>
      </Box>
      
      <Divider sx={{ mb: 3 }} />
      
      <Typography variant="subtitle2" gutterBottom>
        {t('mixer.channels')}
      </Typography>
      
      <Grid container spacing={2}>
        {sortedUsers.map(user => {
          const isLocalUser = user.id === localUser?.id;
          const userVolume = userVolumes[user.id] || 1;
          const channelColor = isLocalUser
            ? theme.palette.primary.main
            : (INSTRUMENT_COLORS[user.instrument] || theme.palette.secondary.main);
          const audioLevel = audioLevels[user.id]?.level || 0;
          const audioStatus = audioLevels[user.id]?.status || 'normal';
          
          return (
            <Grid item xs={12} key={user.id}>
              <Paper
                variant="outlined"
                sx={{
                  p: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  borderColor: isLocalUser ? 'primary.main' : 'divider',
                  borderLeft: `3px solid ${channelColor}`,
                  transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: theme.shadows[4]
                  }
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: channelColor,
                      fontSize: '1rem'
                    }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </Avatar>
                  
                  <Box sx={{ position: 'absolute', top: -4, right: -4 }}>
                    <ConnectionQualityIndicator userId={user.id} size="small" />
                  </Box>
                </Box>
                
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 'medium' }}>
                    {user.name} {isLocalUser && `(${t('mixer.you')})`}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {user.instrument}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 170 }}>
                  {isLocalUser ? (
                    <Tooltip title={audioEnabled ? t('audio.micOn') : t('audio.micOff')} arrow>
                      <IconButton
                        size="small"
                        color={audioEnabled ? 'primary' : 'error'}
                        onClick={() => toggleAudio(!audioEnabled)}
                        aria-label={audioEnabled ? t('audio.micOn') : t('audio.micOff')}
                      >
                        {audioEnabled ? <MicIcon fontSize="small" /> : <MicOffIcon fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <>
                      <Tooltip title={userVolume === 0 ? t('mixer.unmute') : t('mixer.mute')} arrow>
                        <IconButton
                          size="small"
                          color={userVolume === 0 ? 'error' : 'default'}
                          onClick={() => handleToggleUserMute(user.id)}
                          aria-label={`${userVolume === 0 ? t('mixer.unmute') : t('mixer.mute')} - ${user.name}`}
                        >
                          {userVolume === 0 ? <VolumeMuteIcon fontSize="small" /> : <VolumeUpIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      
                      <Tooltip title={`${t('mixer.volume')}: ${Math.round(userVolume * 100)}%`} arrow>
                        <Slider
                          value={userVolume * 100}
                          onChange={(e, newValue) => setUserVolume(user.id, newValue / 100)}
                          aria-label={`${t('mixer.volume')} - ${user.name}`}
                          aria-valuetext={`${Math.round(userVolume * 100)}%`}
                          size="small"
                          sx={faderSx(channelColor)}
                        />
                      </Tooltip>
                      
                      <Typography variant="caption" sx={{ minWidth: 32, textAlign: 'right' }}>
                        {Math.round(userVolume * 100)}%
                      </Typography>
                    </>
                  )}
                  
                  <VUMeter
                    level={audioLevel}
                    status={audioStatus}
                    height={28}
                    width={5}
                    orientation="horizontal"
                  />
                </Box>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
      
      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Button
          variant="contained"
          color="primary"
          onClick={onShowFullMixer}
          startIcon={<OpenInNewIcon />}
        >
          {t('mixer.openFullMixer')}
        </Button>
      </Box>
    </Box>
  );
};

export default MixerPanel;
