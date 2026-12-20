import React, { useEffect, useRef } from 'react';
import { Box, Paper, Typography, Avatar, Tooltip } from '@mui/material';
import { MicOff, VideocamOff } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useWebRTC } from '../../contexts/webrtc/WebRTCContext';
import { getInstrumentIcon } from '../icons/InstrumentIcons';
import { ConnectionQualityIcon, ReconnectingIcon } from '../icons/ConnectionQualityIcon';

const VideoPlayer = ({ stream, isLocal = false, name, instrument, isAudioMuted, isVideoMuted, isSpeaking, connectionState, connectionQuality }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const Icon = getInstrumentIcon(instrument);
  
  // Determinar se o vídeo deve ser exibido
  // Prioriza o estado explícito (isVideoMuted), mas também verifica a track se disponível
  const showVideo = !isVideoMuted && stream && stream.getVideoTracks().length > 0;

  // Renderizar ícone de qualidade ou reconexão
  const renderConnectionStatus = () => {
    if (isLocal) return null; // Não mostrar para usuário local
    
    if (connectionState === 'reconnecting') {
      return (
        <Tooltip title="Reconectando...">
          <Box sx={{ animation: 'pulse 1.5s infinite' }}>
            <ReconnectingIcon size={20} color="#ff9800" />
          </Box>
        </Tooltip>
      );
    }
    
    if (connectionState === 'disconnected' || connectionState === 'failed') {
      return (
        <Tooltip title="Desconectado">
          <Box>
            <ReconnectingIcon size={20} color="#f44336" />
          </Box>
        </Tooltip>
      );
    }
    
    return <ConnectionQualityIcon quality={connectionQuality} size={20} color="auto" />;
  };

  return (
    <Paper 
      sx={{ 
        position: 'relative', 
        width: '100%', 
        paddingTop: '56.25%', // 16:9 Aspect Ratio
        bgcolor: '#000',
        overflow: 'hidden',
        borderRadius: 2,
        border: isSpeaking ? '3px solid #4caf50' : '1px solid #333',
        transition: 'border 0.2s ease-in-out',
        boxShadow: isSpeaking ? '0 0 10px rgba(76, 175, 80, 0.5)' : 'none'
      }}
    >
      <Box sx={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}>
        {showVideo ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={isLocal} // Always mute local video to avoid feedback
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <Box sx={{ 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center',
            bgcolor: '#1a1a1a',
            color: '#555'
          }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', mb: 2 }}>
              <Icon sx={{ fontSize: 40 }} />
            </Avatar>
            <VideocamOff sx={{ fontSize: 30, opacity: 0.5 }} />
          </Box>
        )}

        {/* Overlay de reconexão */}
        {connectionState === 'reconnecting' && (
          <Box sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            bgcolor: 'rgba(0,0,0,0.55)'
          }}>
            <Box sx={{ animation: 'pulse 1.5s infinite' }}>
              <ReconnectingIcon size={28} color="#ff9800" />
            </Box>
            <Typography variant="caption" sx={{ color: '#ffb74d' }}>
              Reconectando...
            </Typography>
          </Box>
        )}

        {/* Overlay Info */}
        <Box sx={{ 
          position: 'absolute', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          p: 1, 
          background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Typography variant="subtitle2" sx={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>
            {name} {isLocal && '(Você)'}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {renderConnectionStatus()}
            {isAudioMuted && <MicOff fontSize="small" color="error" />}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

const VideoGrid = () => {
  const { users, userStreams, localUser, audioEnabled, videoEnabled, audioLevels, connectionStates } = useWebRTC();

  // Helper para simular score de qualidade (já que não temos dados reais em tempo real ainda)
  const getConnectionQualityScore = (userId, state) => {
    if (state === 'reconnecting') return 0.3;
    if (state === 'disconnected' || state === 'failed') return 0;

    // Simulação estável baseada no ID (evita variação a cada render)
    const baseScore = 0.8;
    const fluctuation = Math.sin(userId.charCodeAt(0) || 0) * 0.1;
    return Math.max(0, Math.min(1, baseScore + fluctuation));
  };

  // Combine local user and remote users
  const allParticipants = [
    {
      id: localUser?.id || 'local',
      name: localUser?.name || 'Você',
      instrument: localUser?.instrument || 'microphone',
      stream: localUser?.stream,
      isLocal: true,
      isAudioMuted: !audioEnabled,
      isVideoMuted: !videoEnabled,
      isSpeaking: audioLevels?.[localUser?.id]?.status === 'speaking',
      connectionState: 'connected',
      connectionQuality: 1
    },
    ...users.map(u => ({
      ...u,
      stream: userStreams[u.id],
      isLocal: false,
      isAudioMuted: u.isAudioMuted,
      isVideoMuted: u.isVideoMuted,
      isSpeaking: audioLevels?.[u.id]?.status === 'speaking',
      connectionState: connectionStates[u.id] || 'connected',
      connectionQuality: getConnectionQualityScore(u.id, connectionStates[u.id])
    }))
  ];

  // Foco no falante: quem está falando ganha destaque no mosaico
  const activeSpeaker = allParticipants.find(p => p.isSpeaking);
  const orderedParticipants = activeSpeaker
    ? [activeSpeaker, ...allParticipants.filter(p => p.id !== activeSpeaker.id)]
    : allParticipants;

  const count = allParticipants.length;
  const columns = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 1, sm: 2 }, overflowY: 'auto', height: '100%' }}>
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 1, sm: 2 },
          alignItems: 'center',
          minHeight: '100%',
          gridTemplateColumns: {
            xs: '1fr',
            sm: `repeat(${Math.min(columns, 2)}, minmax(0, 1fr))`,
            md: `repeat(${Math.min(columns, 3)}, minmax(0, 1fr))`,
            lg: `repeat(${columns}, minmax(0, 1fr))`
          }
        }}
      >
        {orderedParticipants.map((participant, index) => {
          const isSpotlight = participant.id === activeSpeaker?.id && count > 1;
          return (
            <Box
              key={participant.id}
              component={motion.div}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2) }}
              sx={{
                minWidth: 0,
                gridColumn: isSpotlight ? { xs: 'span 1', sm: 'span 2' } : 'span 1'
              }}
            >
              <VideoPlayer {...participant} />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default VideoGrid;
