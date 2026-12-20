import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Slider,
  Switch,
  FormControlLabel,
  Divider,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button,
  Alert,
  Grid,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Mic as MicIcon,
  Settings as SettingsIcon,
  Save as SaveIcon,
  RestartAlt as ResetIcon,
  InfoOutlined as InfoIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useWebRTC } from '../../contexts/webrtc/WebRTCContext';
import { useTranslation } from 'react-i18next';
import ShortcutsPanel from '../common/ShortcutsPanel';

const ANIMATION_DURATION = 0.4;
const STORAGE_KEY = 'studio_settings';

const DEFAULT_SETTINGS = {
  bufferSize: 512,
  noiseSuppression: true,
  echoCancellation: true,
  autoGainControl: true,
  latencyHint: 'interactive',
  bitrate: 96
};

const loadSettings = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

/**
 * Seção do painel com cabeçalho e animação de entrada
 */
const SettingsSection = ({ icon, title, delay = 0, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: ANIMATION_DURATION, delay }}
    style={{ height: '100%' }}
  >
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        {icon}
        <Typography variant="subtitle1">{title}</Typography>
      </Box>
      {children}
    </Paper>
  </motion.div>
);

/**
 * Linha de configuração com switch, rótulo e tooltip opcional
 */
const SettingSwitch = ({ checked, onChange, label, tooltip, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: ANIMATION_DURATION, delay }}
  >
    <FormControlLabel
      control={
        <Switch checked={checked} onChange={onChange} color="primary" />
      }
      label={
        tooltip ? (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {label}
            <Tooltip title={tooltip} arrow placement="top">
              <IconButton
                size="small"
                aria-label={label}
                sx={{ ml: 0.5 }}
                onClick={(e) => e.stopPropagation()}
              >
                <InfoIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ) : (
          label
        )
      }
      sx={{ display: 'block', mb: 1 }}
    />
  </motion.div>
);

/**
 * Painel de configurações da sala
 */
const SettingsPanel = () => {
  const { t } = useTranslation();
  const { audioEnabled, toggleAudio } = useWebRTC();

  // Configurações persistidas
  const [settings, setSettings] = useState(loadSettings);
  const {
    bufferSize,
    noiseSuppression,
    echoCancellation,
    autoGainControl,
    latencyHint,
    bitrate
  } = settings;
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Manipulador de salvamento
  const handleSaveSettings = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  // Manipulador de redefinição
  const handleResetSettings = () => {
    setSettings({ ...DEFAULT_SETTINGS });
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <SettingsIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">{t('settings.audioSettings')}</Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {showSuccessMessage && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {t('settings.saved')}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Configurações do microfone */}
          <Grid item xs={12} md={6}>
            <SettingsSection
              icon={<MicIcon fontSize="small" sx={{ mr: 1 }} />}
              title={t('settings.microphone')}
            >
              <SettingSwitch
                checked={audioEnabled}
                onChange={() => toggleAudio(!audioEnabled)}
                label={t('settings.enableMicrophone')}
                delay={0.1}
              />
              <SettingSwitch
                checked={noiseSuppression}
                onChange={() => updateSetting('noiseSuppression', !noiseSuppression)}
                label={t('settings.noiseSuppression')}
                tooltip={t('settings.noiseSuppressionTooltip')}
                delay={0.18}
              />
              <SettingSwitch
                checked={echoCancellation}
                onChange={() => updateSetting('echoCancellation', !echoCancellation)}
                label={t('settings.echoCancellation')}
                tooltip={t('settings.echoCancellationTooltip')}
                delay={0.26}
              />
              <SettingSwitch
                checked={autoGainControl}
                onChange={() => updateSetting('autoGainControl', !autoGainControl)}
                label={t('settings.autoGainControl')}
                tooltip={t('settings.autoGainControlTooltip')}
                delay={0.34}
              />
            </SettingsSection>
          </Grid>

          {/* Configurações avançadas */}
          <Grid item xs={12} md={6}>
            <SettingsSection
              icon={<SettingsIcon fontSize="small" sx={{ mr: 1 }} />}
              title={t('settings.advanced')}
              delay={0.1}
            >
              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>{t('settings.bufferSize')}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Slider
                    value={bufferSize}
                    onChange={(_, newValue) => updateSetting('bufferSize', newValue)}
                    step={null}
                    marks={[
                      { value: 256, label: '256' },
                      { value: 512, label: '512' },
                      { value: 1024, label: '1024' },
                      { value: 2048, label: '2048' },
                      { value: 4096, label: '4096' }
                    ]}
                    min={256}
                    max={4096}
                    valueLabelDisplay="auto"
                  />
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {t('settings.bufferSizeDescription')}
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <FormControl fullWidth>
                  <InputLabel id="latency-hint-label">{t('settings.latencyHint')}</InputLabel>
                  <Select
                    labelId="latency-hint-label"
                    value={latencyHint}
                    onChange={(e) => updateSetting('latencyHint', e.target.value)}
                    label={t('settings.latencyHint')}
                  >
                    <MenuItem value="balanced">{t('settings.balanced')}</MenuItem>
                    <MenuItem value="interactive">{t('settings.interactive')}</MenuItem>
                    <MenuItem value="playback">{t('settings.playback')}</MenuItem>
                  </Select>
                </FormControl>
                <Typography variant="caption" color="text.secondary">
                  {t('settings.latencyHintDescription')}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography gutterBottom>{t('settings.bitrate')}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Slider
                    value={bitrate}
                    onChange={(_, newValue) => updateSetting('bitrate', newValue)}
                    step={8}
                    marks={[
                      { value: 32, label: '32' },
                      { value: 64, label: '64' },
                      { value: 96, label: '96' },
                      { value: 128, label: '128' },
                      { value: 256, label: '256' }
                    ]}
                    min={32}
                    max={256}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${value} kbps`}
                  />
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {t('settings.bitrateDescription')}
                </Typography>
              </Box>
            </SettingsSection>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Tooltip title={t('settings.resetTooltip')} arrow placement="top">
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<ResetIcon />}
              onClick={handleResetSettings}
            >
              {t('settings.reset')}
            </Button>
          </Tooltip>

          <Tooltip title={t('settings.saveTooltip')} arrow placement="top">
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSaveSettings}
            >
              {t('settings.save')}
            </Button>
          </Tooltip>
        </Box>
      </Paper>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: ANIMATION_DURATION, delay: 0.2 }}
      >
        <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            {t('settings.connectionInfo')}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Alert severity="info" sx={{ mb: 2 }}>
            {t('settings.connectionInfoDescription')}
          </Alert>

          <Typography variant="body2" gutterBottom>
            <strong>{t('settings.webRTCVersion')}:</strong> 1.0 (RTCPeerConnection)
          </Typography>

          <Typography variant="body2" gutterBottom>
            <strong>{t('settings.serverRegion')}:</strong> {t('settings.serverRegionValue')}
          </Typography>

          <Typography variant="body2" gutterBottom>
            <strong>{t('settings.iceServers')}:</strong> {t('settings.iceServersValue')}
          </Typography>

          <Typography variant="body2">
            <strong>{t('settings.audioContext')}:</strong>{' '}
            {t('settings.audioContextValue', { hz: 48000, samples: bufferSize })}
          </Typography>
        </Paper>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: ANIMATION_DURATION, delay: 0.3 }}
        style={{ marginTop: 24 }}
      >
        <ShortcutsPanel
          title={t('settings.keyboardShortcuts')}
          shortcuts={[
            { keys: 'M', description: t('settings.shortcutToggleMic') },
            { keys: 'V', description: t('settings.shortcutToggleVideo') },
            { keys: 'Ctrl + K', description: t('settings.shortcutOpenChat') },
            { keys: 'Ctrl + S', description: t('settings.shortcutSave') }
          ]}
        />
      </motion.div>
    </Box>
  );
};

export default SettingsPanel;
