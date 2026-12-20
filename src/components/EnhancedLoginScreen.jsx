import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  FormControlLabel,
  FormHelperText,
  Switch,
  Stack,
  Snackbar,
  Grid,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  MicNone as MicIcon,
  VideocamOutlined as CameraIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon,
  Check as CheckIcon,
  Lock as LockIcon,
  MeetingRoom as RoomIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import { useWebRTC } from '../contexts/webrtc/WebRTCContext';

// Importar os ícones de instrumentos modernos
import {
  GuitarIcon,
  BassIcon,
  PianoIcon,
  DrumIcon,
  ViolinIcon,
  VocalIcon,
  SaxophoneIcon,
  TrumpetIcon,
  OtherInstrumentIcon
} from './icons/InstrumentIcons';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.14, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

const emptyFieldErrors = { name: '', room: '', instrument: '' };

function validateFields({ name, room, instrument }) {
  const errors = { ...emptyFieldErrors };

  if (!name.trim()) errors.name = 'Informe seu nome para entrar no estúdio.';
  if (!room.trim()) errors.room = 'Informe o ID do estúdio.';
  if (!instrument) errors.instrument = 'Escolha um instrumento.';

  return errors;
}

// Componente de painel de tabs
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`login-tabpanel-${index}`}
      aria-labelledby={`login-tab-${index}`}
      {...other}
      style={{ width: '100%' }}
    >
      {value === index && (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Lista de instrumentos com os novos ícones
const instruments = [
  { id: 'violao', name: 'Violão', icon: GuitarIcon, color: '#8B4513' },
  { id: 'guitarra', name: 'Guitarra', icon: GuitarIcon, color: '#DC143C' },
  { id: 'baixo', name: 'Baixo', icon: BassIcon, color: '#4169E1' },
  { id: 'bateria', name: 'Bateria', icon: DrumIcon, color: '#8B4513' },
  { id: 'piano', name: 'Piano/Teclado', icon: PianoIcon, color: '#1E1E1E' },
  { id: 'voz', name: 'Vocal', icon: VocalIcon, color: '#FF6347' },
  { id: 'violino', name: 'Violino', icon: ViolinIcon, color: '#8B008B' },
  { id: 'saxofone', name: 'Saxofone', icon: SaxophoneIcon, color: '#FFD700' },
  { id: 'trompete', name: 'Trompete', icon: TrumpetIcon, color: '#B8860B' },
  { id: 'outro', name: 'Outro', icon: OtherInstrumentIcon, color: '#696969' }
];

export default function EnhancedLoginScreen() {
  const navigate = useNavigate();
  const { socket, connected, error: socketError } = useSocket();
  const { createRoom, joinRoom, error: webRTCError } = useWebRTC();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const reducedMotion = useReducedMotion();
  const isDark = theme.palette.mode === 'dark';

  // Refs para foco em campos inválidos
  const nameInputRef = useRef(null);
  const roomInputRef = useRef(null);
  const instrumentSectionRef = useRef(null);

  // Estados
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [instrument, setInstrument] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [selectedInstrumentObj, setSelectedInstrumentObj] = useState(null);
  const [activeRooms, setActiveRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [showRetryPrompt, setShowRetryPrompt] = useState(false);
  const [, setUsingSimulatedAudio] = useState(false);

  // Validação inline
  const [fieldErrors, setFieldErrors] = useState(emptyFieldErrors);
  const [touched, setTouched] = useState({ name: false, room: false, instrument: false });

  // Efeitos
  useEffect(() => {
    if (connected && socketError) {
      setError(null);
    } else if (socketError) {
      setError(`Erro de conexão com o servidor: ${socketError}`);

      // Se houver múltiplas tentativas de conexão sem sucesso, mostrar opção de P2P direto
      if (connectionAttempts > 2) {
        setShowRetryPrompt(true);
      }
    }
  }, [connected, socketError, connectionAttempts]);

  useEffect(() => {
    if (webRTCError) {
      setError(`Erro WebRTC: ${webRTCError}`);
    }
  }, [webRTCError]);

  useEffect(() => {
    const handleWebRTCWarning = (event) => {
      if (event.detail?.type === 'using_simulated_audio') {
        setWarning(event.detail.message);
        setUsingSimulatedAudio(true);
      }
    };

    // Registrar um event listener para o evento warning
    window.addEventListener('webrtc_warning', handleWebRTCWarning);

    return () => {
      window.removeEventListener('webrtc_warning', handleWebRTCWarning);
    };
  }, []);

  useEffect(() => {
    if (instrument) {
      const selected = instruments.find(inst => inst.id === instrument);
      setSelectedInstrumentObj(selected);
    } else {
      setSelectedInstrumentObj(null);
    }
  }, [instrument]);

  // Funções
  const fetchActiveRooms = useCallback(() => {
    if (!socket || !connected) return;

    setLoadingRooms(true);
    socket.emit('list_rooms', (response) => {
      setLoadingRooms(false);
      if (response && response.rooms) {
        setActiveRooms(response.rooms);
      } else if (response && response.error) {
        console.error('Erro ao buscar salas:', response.error);
      }
    });
  }, [socket, connected]);

  const generateRoomId = useCallback(() => {
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoom(randomId);
    setFieldErrors(prev => ({ ...prev, room: '' }));
  }, []);

  useEffect(() => {
    generateRoomId();

    // Configurar os ouvintes para as salas ativas quando o socket estiver conectado
    if (socket && connected) {
      fetchActiveRooms();
    } else if (socket && !connected) {
      // Incrementar tentativas de conexão quando há socket mas não está conectado
      setConnectionAttempts(prev => prev + 1);
    }
  }, [socket, connected, fetchActiveRooms, generateRoomId]);

  const handleCopyRoomId = () => {
    navigator.clipboard.writeText(room);
    setCopiedToClipboard(true);
    setTimeout(() => setCopiedToClipboard(false), 2000);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleRoomSelection = (roomId) => {
    setRoom(roomId);
    setFieldErrors(prev => ({ ...prev, room: '' }));
    setTabValue(0); // Voltar para a primeira aba
  };

  const handleNameChange = (event) => {
    const value = event.target.value;
    setName(value);
    if (touched.name) {
      setFieldErrors(prev => ({
        ...prev,
        name: validateFields({ name: value, room, instrument }).name
      }));
    }
  };

  const handleNameBlur = () => {
    setTouched(prev => ({ ...prev, name: true }));
    setFieldErrors(prev => ({
      ...prev,
      name: validateFields({ name, room, instrument }).name
    }));
  };

  const handleRoomChange = (event) => {
    const value = event.target.value.toUpperCase();
    setRoom(value);
    if (touched.room) {
      setFieldErrors(prev => ({
        ...prev,
        room: validateFields({ name, room: value, instrument }).room
      }));
    }
  };

  const handleRoomBlur = () => {
    setTouched(prev => ({ ...prev, room: true }));
    setFieldErrors(prev => ({
      ...prev,
      room: validateFields({ name, room, instrument }).room
    }));
  };

  const handleInstrumentSelect = (id) => {
    setInstrument(id);
    setTouched(prev => ({ ...prev, instrument: true }));
    setFieldErrors(prev => ({
      ...prev,
      instrument: validateFields({ name, room, instrument: id }).instrument
    }));
  };

  const validateForm = () => {
    const nextErrors = validateFields({ name, room, instrument });
    const hasErrors = Object.values(nextErrors).some(Boolean);

    setTouched({ name: true, room: true, instrument: true });
    setFieldErrors(nextErrors);

    if (hasErrors) {
      requestAnimationFrame(() => {
        if (nextErrors.name) {
          nameInputRef.current?.focus();
        } else if (nextErrors.room) {
          roomInputRef.current?.focus();
        } else {
          instrumentSectionRef.current?.focus();
        }
      });
      return false;
    }

    return true;
  };

  const handleEnterRoom = async (createNewRoom) => {
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    // Armazenar dados da sala na localStorage para uso de emergência
    localStorage.setItem('mesaDigital_roomId', room);
    localStorage.setItem('mesaDigital_userName', name);
    localStorage.setItem('mesaDigital_instrument', instrument);
    localStorage.setItem('mesaDigital_isAdmin', createNewRoom ? 'true' : 'false');

    try {
      // Modo debug - contador de tentativas
      let attemptCount = 0;
      const maxAttempts = 2;

      // Primeira tentativa - caminho normal
      try {
        attemptCount++;
        console.log(`Tentativa ${attemptCount} de entrar na sala...`);

        if (createNewRoom) {
          const created = await createRoom(name, instrument);
          const createdRoomId = created?.room?.id || created?.id || created?.roomId || (typeof created === 'string' ? created : room);
          if (createdRoomId) {
            navigate(`/room/${createdRoomId}`);
            return;
          }
          console.warn("Sala criada sem ID retornado. Tentando método alternativo...");
        } else {
          const joined = await joinRoom(room, name, instrument);
          const joinedRoomId = joined?.room?.id || joined?.id || joined?.roomId || room;
          if (joined) {
            navigate(`/room/${joinedRoomId}`);
            return;
          }
          console.warn("Resposta de sucesso, mas retorno indefinido. Tentando método alternativo...");
        }
      } catch (primaryError) {
        console.error("Erro na tentativa principal:", primaryError);
        // Continuar para o fallback
      }

      // Segunda tentativa - modo emergencial
      if (attemptCount < maxAttempts) {
        attemptCount++;
        console.log(`Tentativa ${attemptCount} - usando modo emergencial`);

        // Entrar na sala diretamente sem esperar confirmação do WebRTC
        // (Conexão ocorrerá no componente da sala)
        navigate(`/room/${room}?emergencyMode=true`);
        return;
      }

      throw new Error("Todas as tentativas de entrar na sala falharam");
    } catch (err) {
      console.error('Erro ao entrar na sala:', err);
      
      const errorMessage = err.message || 'Falha de conexão';
      setError(`Erro ao entrar na sala: ${errorMessage}`);

      // Se a sala não existe, sugerir criá-la
      if (errorMessage.includes('não existe')) {
        setWarning('Esta sala ainda não foi criada. Deseja criá-la agora?');
      }

      // Adicionar botão de entrada emergencial
      setShowRetryPrompt(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Função para criar a sala que não existe
  const handleCreateMissingRoom = () => {
    setWarning(null);
    handleEnterRoom(true);
  };

  // Função para entrar na sala em modo de emergência
  const handleEmergencyEnter = () => {
    if (!validateForm()) return;

    // Armazenar dados da sala na localStorage
    localStorage.setItem('mesaDigital_roomId', room);
    localStorage.setItem('mesaDigital_userName', name);
    localStorage.setItem('mesaDigital_instrument', instrument);
    localStorage.setItem('mesaDigital_isAdmin', 'false');

    // Entrar diretamente, sem depender de socket/WebRTC
    navigate(`/room/${room}?emergencyMode=true`);
  };

  const glassBackground = isDark ? 'rgba(18, 10, 36, 0.58)' : 'rgba(255, 255, 255, 0.72)';
  const glassBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(26, 16, 51, 0.1)';
  const subtleSurface = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(26, 16, 51, 0.03)';

  // Renderização da interface
  return (
    <Box
      component="main"
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        py: { xs: 4, md: 8 }
      }}
    >
      {/* Fundo cinematográfico */}
      <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <Box
          sx={{
            position: 'absolute',
            top: '-20%',
            left: '-10%',
            width: 520,
            height: 520,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(177,77,255,0.45) 0%, transparent 70%)',
            filter: 'blur(60px)',
            animation: reducedMotion ? 'none' : 'float 12s ease-in-out infinite'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: '-25%',
            right: '-10%',
            width: 560,
            height: 560,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,229,255,0.35) 0%, transparent 70%)',
            filter: 'blur(70px)',
            animation: reducedMotion ? 'none' : 'float 15s ease-in-out infinite reverse'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '30%',
            right: '18%',
            width: 280,
            height: 280,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,43,214,0.28) 0%, transparent 70%)',
            filter: 'blur(50px)'
          }}
        />
      </Box>

      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
        <motion.div
          variants={containerVariants}
          initial={reducedMotion ? 'visible' : 'hidden'}
          animate="visible"
        >
          {/* Cabeçalho */}
          <motion.div variants={itemVariants}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                mb: 4,
                textAlign: 'center'
              }}
            >
              <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    inset: '-16px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,229,255,0.35), rgba(177,77,255,0.18) 50%, transparent 70%)',
                    filter: 'blur(16px)'
                  }}
                />
                <Box
                  component="img"
                  src="/logo-musical.svg"
                  alt="Logo Mesa Digital"
                  sx={{
                    position: 'relative',
                    width: isMobile ? 88 : 120,
                    height: isMobile ? 88 : 120,
                    display: 'block',
                    filter: 'drop-shadow(0 12px 32px rgba(124,58,237,0.45))',
                    animation: reducedMotion ? 'none' : 'float 7s ease-in-out infinite'
                  }}
                />
              </Box>

              <Typography
                variant={isMobile ? 'h4' : 'h3'}
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  background: 'linear-gradient(90deg, #00e5ff 0%, #b14dff 50%, #ff2bd6 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Mesa Digital
              </Typography>

              <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400 }}>
                Colaboração musical em tempo real
              </Typography>

              <Button
                variant="text"
                onClick={() => navigate('/dashboard')}
                sx={{ mt: 1 }}
              >
                Acessar Painel da Banda
              </Button>
            </Box>
          </motion.div>

          {/* Card de vidro */}
          <motion.div variants={itemVariants}>
            <Paper
              elevation={0}
              sx={{
                position: 'relative',
                borderRadius: { xs: 3, md: 4 },
                overflow: 'hidden',
                bgcolor: glassBackground,
                border: `1px solid ${glassBorder}`,
                backdropFilter: 'blur(22px) saturate(150%)',
                WebkitBackdropFilter: 'blur(22px) saturate(150%)',
                boxShadow: isDark
                  ? '0 24px 80px rgba(5, 2, 16, 0.55), inset 0 1px 0 rgba(255,255,255,0.08)'
                  : '0 24px 80px rgba(26, 16, 51, 0.16), inset 0 1px 0 rgba(255,255,255,0.6)'
              }}
            >
              {/* Linha de luz no topo */}
              <Box
                aria-hidden="true"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 1,
                  background: 'linear-gradient(90deg, transparent, rgba(0,229,255,0.8), rgba(255,43,214,0.8), transparent)'
                }}
              />

              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                variant="fullWidth"
                aria-label="Acesso ao estúdio"
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                  '& .MuiTab-root': { py: 2, fontWeight: 600, minHeight: 64 }
                }}
              >
                <Tab
                  id="login-tab-0"
                  aria-controls="login-tabpanel-0"
                  label="Entrar em Estúdio"
                  icon={<RoomIcon />}
                />
                <Tab
                  id="login-tab-1"
                  aria-controls="login-tabpanel-1"
                  label="Estúdios Ativos"
                  icon={<GroupIcon />}
                />
              </Tabs>

              {/* Alerta de erro */}
              <AnimatePresence initial={false}>
                {error && (
                  <motion.div
                    key="global-error"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  >
                    <Alert
                      severity="error"
                      sx={{ mx: 3, mt: 3, mb: 0 }}
                      action={
                        showRetryPrompt ? (
                          <Button
                            color="inherit"
                            size="small"
                            onClick={handleEmergencyEnter}
                          >
                            Entrar Emergencial
                          </Button>
                        ) : null
                      }
                    >
                      {error}
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Alerta de aviso */}
              <AnimatePresence initial={false}>
                {warning && (
                  <motion.div
                    key="global-warning"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  >
                    <Alert
                      severity="warning"
                      sx={{ mx: 3, mt: error ? 1 : 3, mb: 0 }}
                      action={
                        warning.includes('Deseja criá-la') ? (
                          <Button
                            color="inherit"
                            size="small"
                            onClick={handleCreateMissingRoom}
                          >
                            Criar Sala
                          </Button>
                        ) : null
                      }
                    >
                      {warning}
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Painel de Login */}
              <TabPanel value={tabValue} index={0}>
                <Box
                  component="form"
                  noValidate
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleEnterRoom(false);
                  }}
                >
                  <Stack spacing={2.5}>
                    <TextField
                      fullWidth
                      id="login-name"
                      name="name"
                      label="Seu Nome"
                      variant="outlined"
                      value={name}
                      onChange={handleNameChange}
                      onBlur={handleNameBlur}
                      disabled={isLoading}
                      autoFocus
                      required
                      autoComplete="name"
                      inputRef={nameInputRef}
                      error={Boolean(fieldErrors.name)}
                      helperText={fieldErrors.name}
                      InputProps={{
                        startAdornment: <PersonIcon color="action" sx={{ mr: 1 }} />
                      }}
                    />

                    <TextField
                      fullWidth
                      id="login-room"
                      name="room"
                      label="ID do Estúdio"
                      variant="outlined"
                      value={room}
                      onChange={handleRoomChange}
                      onBlur={handleRoomBlur}
                      disabled={isLoading}
                      required
                      autoComplete="off"
                      inputRef={roomInputRef}
                      error={Boolean(fieldErrors.room)}
                      helperText={fieldErrors.room}
                      InputProps={{
                        startAdornment: <RoomIcon color="action" sx={{ mr: 1 }} />,
                        endAdornment: (
                          <Box sx={{ display: 'flex' }}>
                            <Tooltip title="Gerar novo ID">
                              <IconButton
                                onClick={generateRoomId}
                                disabled={isLoading}
                                aria-label="Gerar novo ID do estúdio"
                              >
                                <RefreshIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={copiedToClipboard ? 'Copiado!' : 'Copiar ID'}>
                              <IconButton
                                onClick={handleCopyRoomId}
                                disabled={isLoading}
                                aria-label="Copiar ID do estúdio"
                              >
                                {copiedToClipboard ? <CheckIcon color="success" /> : <CopyIcon />}
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )
                      }}
                    />

                    <Box
                      ref={instrumentSectionRef}
                      tabIndex={-1}
                      role="group"
                      aria-labelledby="instrument-heading"
                      aria-describedby={fieldErrors.instrument ? 'instrument-error' : undefined}
                      sx={{ outline: 'none', borderRadius: 3, mt: 0.5 }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                          mb: 1.5
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          component="h2"
                          id="instrument-heading"
                          sx={{ fontWeight: 600 }}
                        >
                          Escolha seu instrumento
                        </Typography>

                        <AnimatePresence initial={false}>
                          {selectedInstrumentObj && (
                            <motion.div
                              key={selectedInstrumentObj.id}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              transition={{ duration: reducedMotion ? 0 : 0.2 }}
                            >
                              <Chip
                                label={selectedInstrumentObj.name}
                                size="small"
                                sx={{
                                  fontWeight: 600,
                                  bgcolor: `${selectedInstrumentObj.color}22`,
                                  color: selectedInstrumentObj.color
                                }}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </Box>

                      <Grid container spacing={1.5} sx={{ mb: 1 }}>
                        {instruments.map((inst) => {
                          const Icon = inst.icon;
                          const isSelected = instrument === inst.id;

                          return (
                            <Grid item xs={6} sm={4} md={3} key={inst.id}>
                              <motion.div
                                whileHover={reducedMotion ? undefined : { y: -4 }}
                                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                                style={{ height: '100%' }}
                              >
                                <Card
                                  sx={{
                                    height: '100%',
                                    borderRadius: 2.5,
                                    bgcolor: isSelected ? `${inst.color}1f` : subtleSurface,
                                    border: '1px solid',
                                    borderColor: isSelected ? inst.color : 'divider',
                                    boxShadow: isSelected ? `0 8px 24px ${inst.color}40` : 'none',
                                    transition: 'border-color 0.2s, box-shadow 0.2s, background-color 0.2s'
                                  }}
                                >
                                  <CardActionArea
                                    onClick={() => handleInstrumentSelect(inst.id)}
                                    aria-pressed={isSelected}
                                    sx={{
                                      p: 1.5,
                                      height: '100%',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      '&.Mui-focusVisible': {
                                        outline: '2px solid',
                                        outlineColor: 'primary.main',
                                        outlineOffset: 2
                                      }
                                    }}
                                  >
                                    <Icon color={inst.color} size={isMobile ? 36 : 44} />
                                    <Typography
                                      variant="subtitle2"
                                      align="center"
                                      sx={{ mt: 1, fontWeight: isSelected ? 700 : 500 }}
                                    >
                                      {inst.name}
                                    </Typography>
                                  </CardActionArea>
                                </Card>
                              </motion.div>
                            </Grid>
                          );
                        })}
                      </Grid>

                      <AnimatePresence initial={false}>
                        {fieldErrors.instrument && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: reducedMotion ? 0 : 0.2 }}
                          >
                            <FormHelperText error id="instrument-error" role="alert" sx={{ mx: 1.5, mt: 1 }}>
                              {fieldErrors.instrument}
                            </FormHelperText>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: 1,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: subtleSurface,
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Switch
                            checked={audioEnabled}
                            onChange={(e) => setAudioEnabled(e.target.checked)}
                            disabled={isLoading}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <MicIcon sx={{ mr: 0.5 }} />
                            <Typography variant="body2">Áudio</Typography>
                          </Box>
                        }
                      />

                      <FormControlLabel
                        control={
                          <Switch
                            checked={videoEnabled}
                            onChange={(e) => setVideoEnabled(e.target.checked)}
                            disabled={isLoading}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CameraIcon sx={{ mr: 0.5 }} />
                            <Typography variant="body2">Vídeo</Typography>
                          </Box>
                        }
                      />
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 2,
                        mt: 1
                      }}
                    >
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        size="large"
                        disabled={isLoading}
                        aria-busy={isLoading}
                        startIcon={isLoading ? undefined : <GroupIcon />}
                        sx={{ py: 1.5, borderRadius: 2 }}
                      >
                        {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Entrar no Estúdio'}
                      </Button>

                      <Button
                        type="button"
                        fullWidth
                        variant="outlined"
                        color="secondary"
                        size="large"
                        onClick={() => handleEnterRoom(true)}
                        disabled={isLoading}
                        aria-busy={isLoading}
                        startIcon={isLoading ? undefined : <AddIcon />}
                        sx={{ py: 1.5, borderRadius: 2 }}
                      >
                        {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Criar Estúdio'}
                      </Button>
                    </Box>
                  </Stack>
                </Box>
              </TabPanel>

              {/* Painel de Salas Ativas */}
              <TabPanel value={tabValue} index={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2 }}>
                  <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                    Estúdios Ativos
                  </Typography>

                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={fetchActiveRooms}
                    disabled={loadingRooms || !connected}
                    aria-busy={loadingRooms}
                  >
                    {loadingRooms ? <CircularProgress size={18} color="inherit" /> : 'Atualizar'}
                  </Button>
                </Box>

                {loadingRooms ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }} role="status" aria-live="polite">
                    <CircularProgress aria-label="Carregando estúdios ativos" />
                  </Box>
                ) : activeRooms.length > 0 ? (
                  <Stack spacing={2}>
                    {activeRooms.map((activeRoom) => (
                      <motion.div
                        key={activeRoom.id}
                        whileHover={reducedMotion ? undefined : { y: -2 }}
                      >
                        <Card
                          sx={{
                            borderRadius: 2.5,
                            bgcolor: subtleSurface,
                            border: '1px solid',
                            borderColor: 'divider',
                            transition: 'box-shadow 0.2s',
                            '&:hover': {
                              boxShadow: 6
                            }
                          }}
                        >
                          <CardActionArea
                            onClick={() => handleRoomSelection(activeRoom.id)}
                            sx={{
                              '&.Mui-focusVisible': {
                                outline: '2px solid',
                                outlineColor: 'primary.main',
                                outlineOffset: 2
                              }
                            }}
                          >
                            <CardContent>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                  <Typography variant="h6" component="div">
                                    Estúdio {activeRoom.id}
                                  </Typography>

                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', mt: 1 }}>
                                    <Chip
                                      icon={<GroupIcon />}
                                      label={`${activeRoom.userCount} participante${activeRoom.userCount !== 1 ? 's' : ''}`}
                                      size="small"
                                      color="primary"
                                      variant="outlined"
                                    />

                                    <Chip
                                      icon={<TimeIcon />}
                                      label={`Criado há ${activeRoom.timeAgo}`}
                                      size="small"
                                      variant="outlined"
                                    />

                                    {activeRoom.isPrivate && (
                                      <Chip
                                        icon={<LockIcon />}
                                        label="Privado"
                                        size="small"
                                        color="error"
                                      />
                                    )}
                                  </Box>
                                </Box>

                                <Box aria-hidden="true" sx={{ color: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 1 }}>
                                  <VisibilityIcon />
                                </Box>
                              </Box>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      </motion.div>
                    ))}
                  </Stack>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      Nenhum estúdio ativo encontrado
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => setTabValue(0)}
                      sx={{ mt: 2 }}
                    >
                      Criar um Estúdio
                    </Button>
                  </Box>
                )}
              </TabPanel>
            </Paper>
          </motion.div>
        </motion.div>

        {/* Snackbar para notificações */}
        <Snackbar
          open={copiedToClipboard}
          autoHideDuration={2000}
          message="ID copiado para a área de transferência"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        />
      </Container>
    </Box>
  );
}
