
// Socket.IO handlers - extrair do index.js original, com correcoes do FIX_PLAN.
const rooms = new Map();
exports.rooms = rooms;
const handleWebRTCSignaling = require('../webrtc/signaling');

function handleConnection(io, socket) {
  console.log('Novo cliente conectado:', socket.id);

  // Aplicar handlers de sinalizaÃ§Ã£o WebRTC
  handleWebRTCSignaling(io, socket, rooms);

  // Quando um cliente cria uma sala
  socket.on('create_room', async (data, callback) => {
    try {
      const { name, instrument, noMedia } = data;

      console.log(`Tentando criar sala por ${name} (${instrument})`);

      // Valida os dados
      if (!name || !instrument) {
        if (callback) callback({ error: 'Nome e instrumento sÃ£o obrigatÃ³rios' });
        return;
      }

      // Gera um ID Ãºnico para a sala
      const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();

      // Cria a sala
      const room = {
        id: roomId,
        users: new Map(),
        messages: [],
        createdAt: new Date()
      };

      // Adiciona a sala ao mapa
      rooms.set(roomId, room);

      // Adiciona o usuÃ¡rio Ã  sala
      room.users.set(socket.id, {
        id: socket.id,
        name,
        instrument,
        noMedia,
        isAdmin: true,
        joinedAt: new Date()
      });

      // Junta o socket Ã  sala
      socket.join(roomId);
      socket.roomId = roomId;

      console.log(`Sala ${roomId} criada por ${name}`);

      // Notifica o cliente via callback
      if (callback) {
        callback({
          room: {
            id: roomId,
            userId: socket.id,
            users: Array.from(room.users.values())
          }
        });
      }

    } catch (error) {
      console.error('Erro ao criar sala:', error);
      if (callback) callback({ error: 'Erro ao criar sala' });
    }
  });

  // Quando um cliente tenta entrar em uma sala
  socket.on('join_room', async (data, callback) => {
    try {
      const { roomId, name, instrument, hasMedia } = data;

      console.log(`Tentando entrar na sala ${roomId} como ${name} (${instrument})`);
      console.log('Socket atual:', socket.id);
      console.log('Socket roomId:', socket.roomId);

      // Valida os dados
      if (!roomId || !name || !instrument) {
        if (callback) callback({ error: 'ID da sala, nome e instrumento sÃ£o obrigatÃ³rios' });
        return;
      }

      // Verifica se a sala existe
      const room = rooms.get(roomId);
      if (!room) {
        console.log(`Sala ${roomId} nÃ£o existe`);
        if (callback) callback({ error: 'Esta sala nÃ£o existe' });
        return;
      }

      // Se o usuÃ¡rio jÃ¡ estÃ¡ nesta sala especÃ­fica, nÃ£o precisa entrar novamente
      if (socket.roomId === roomId) {
        console.log(`${name} jÃ¡ estÃ¡ na sala ${roomId}`);
        if (callback) {
          callback({
            room: {
              id: roomId,
              userId: socket.id,
              users: Array.from(room.users.values())
            }
          });
        }
        return;
      }

      // Se o usuÃ¡rio estÃ¡ em outra sala, remove ele da sala anterior
      if (socket.roomId && socket.roomId !== roomId) {
        const oldRoom = rooms.get(socket.roomId);
        if (oldRoom) {
          oldRoom.users.delete(socket.id);
          socket.leave(socket.roomId);
          io.to(socket.roomId).emit('user_left', {
            userId: socket.id,
            userName: name
          });

          // Se a sala antiga ficou vazia, remove ela
          if (oldRoom.users.size === 0) {
            rooms.delete(socket.roomId);
            console.log(`Sala ${socket.roomId} removida`);
          }
        }
      }

      // Adiciona o usuÃ¡rio Ã  nova sala
      room.users.set(socket.id, {
        id: socket.id,
        name,
        instrument,
        hasMedia,
        isAdmin: false,
        joinedAt: new Date()
      });

      // Junta o socket Ã  sala
      await socket.leave(socket.roomId); // Garante que saiu da sala anterior
      socket.roomId = roomId; // Atualiza o ID da sala atual
      await socket.join(roomId); // Entra na nova sala

      console.log(`${name} entrou na sala ${roomId}`);

      // Notifica todos na sala
      io.to(roomId).emit('user_joined', {
        user: {
          id: socket.id,
          name,
          instrument,
          hasMedia,
          isAdmin: false
        }
      });
      
      // Envia lista atualizada para compatibilidade com Android e outros clientes
      io.to(roomId).emit('room_users', {
        users: Array.from(room.users.values())
      });

      // Envia dados da sala para o novo usuÃ¡rio via callback
      if (callback) {
        callback({
          room: {
            id: roomId,
            userId: socket.id,
            users: Array.from(room.users.values())
          }
        });
      }

    } catch (error) {
      console.error('Erro ao entrar na sala:', error);
      if (callback) callback({ error: 'Erro ao entrar na sala' });
    }
  });

  // Quando um cliente envia uma mensagem
  socket.on('send_message', (data) => {
    try {
      if (!socket.roomId) {
        socket.emit('message_error', { message: 'VocÃª nÃ£o estÃ¡ em nenhuma sala' });
        return;
      }

      const room = rooms.get(socket.roomId);
      if (!room) {
        socket.emit('message_error', { message: 'Sala nÃ£o encontrada' });
        return;
      }

      const user = room.users.get(socket.id);
      if (!user) {
        socket.emit('message_error', { message: 'UsuÃ¡rio nÃ£o encontrado' });
        return;
      }

      const message = {
        ...data,
        userId: socket.id,
        user: {
          id: socket.id,
          name: user.name,
          instrument: user.instrument
        },
        timestamp: new Date()
      };

      // Salva a mensagem no histÃ³rico
      room.messages.push(message);

      // Limita o histÃ³rico a 100 mensagens
      if (room.messages.length > 100) {
        room.messages.shift();
      }

      // Envia para todos na sala
      io.to(socket.roomId).emit('chat_message', message);

    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      socket.emit('message_error', { message: 'Erro ao enviar mensagem' });
    }
  });

  // Compartilhamento de Arquivos (Partituras)
  socket.on('share_file', (data) => {
    const { roomId, url, filename, type } = data;
    if (!roomId) return;

    // Recupera informaÃ§Ãµes do usuÃ¡rio
    const room = rooms.get(roomId);
    const user = room ? room.users.get(socket.id) : null;
    const userName = user ? user.name : 'UsuÃ¡rio';

    io.to(roomId).emit('file_shared', {
      url,
      filename,
      type: type || 'pdf',
      sharedBy: socket.id,
      sharedByName: userName,
      timestamp: new Date()
    });
    
    // Opcional: Adicionar mensagem no chat avisando do arquivo
    const systemMessage = {
      id: `sys_${Date.now()}`,
      type: 'system',
      text: `${userName} compartilhou uma partitura: ${filename}`,
      timestamp: new Date()
    };
    io.to(roomId).emit('chat_message', systemMessage);
  });

  // ----- Stage & Metronome Events (Ported from Flask) -----

  // Atualizar posiÃ§Ã£o espacial (pan) do usuÃ¡rio no palco
  socket.on('update_user_position', (data) => {
    const { roomId, position } = data;
    
    if (!roomId) {
      return;
    }
    
    // Broadcast para todos na sala
    io.to(roomId).emit('user_position_updated', {
      userId: socket.id,
      position: position
    });
  });

  // Toggle Audio
  socket.on('toggle_audio', (data) => {
    const { roomId, enabled } = data;
    if (!roomId) return;
    io.to(roomId).emit('user_audio_toggled', {
      userId: socket.id,
      enabled
    });
  });

  // Toggle Video
  socket.on('toggle_video', (data) => {
    const { roomId, enabled } = data;
    if (!roomId) return;
    io.to(roomId).emit('user_video_toggled', {
      userId: socket.id,
      enabled
    });
  });

  // Sincronização de tempo para o metrônomo (NTP-like)
  socket.on('time_sync', (data, callback) => {
    // Retorna o timestamp atual do servidor para calcular offset
    if (callback) {
      callback(Date.now());
    }
  });

  // Medição de latência entre músicos: reboque de ping point-to-point
  socket.on('ping_request', (data) => {
    if (!data || !data.to) return;
    io.to(data.to).emit('ping_request', { ...data, from: socket.id });
  });

  socket.on('ping_response', (data) => {
    if (!data || !data.to) return;
    io.to(data.to).emit('ping_response', { ...data, from: socket.id });
  });

  // Reconexão: quem pediu (socket) se anuncia ao peer alvo para re-negociar WebRTC
  socket.on('request_reconnect', (data) => {
    const targetUserId = data && data.userId;
    if (!targetUserId) return;
    io.to(targetUserId).emit('request_reconnect', {
      userId: socket.id,
      roomId: data.roomId || socket.roomId
    });
  });

  // Iniciar metrônomo para todos na sala
  socket.on('metronome_start', (data) => {
    const { roomId, tempo, startTime } = data;
    
    if (!roomId) return;
        
    io.to(roomId).emit('metronome_started', {
      tempo: tempo || 120,
      startTime: startTime,
      startedBy: socket.id
    });
  });

  // Parar metrÃ´nomo
  socket.on('metronome_stop', (data) => {
    const { roomId } = data;
    if (!roomId) return;
        
    io.to(roomId).emit('metronome_stopped', {});
  });

  // Alterar BPM
  socket.on('metronome_tempo_change', (data) => {
    const { roomId, tempo } = data;
    if (!roomId) return;
        
    io.to(roomId).emit('metronome_tempo_changed', { tempo });
  });

  // Quando um cliente se desconecta
  socket.on('disconnect', () => {
    try {
      console.log('Cliente desconectado:', socket.id);

      if (socket.roomId) {
        const room = rooms.get(socket.roomId);
        if (room) {
          const user = room.users.get(socket.id);

          // Remove o usuÃ¡rio da sala
          room.users.delete(socket.id);

          // Se a sala ficou vazia, remove ela
          if (room.users.size === 0) {
            rooms.delete(socket.roomId);
            console.log(`Sala ${socket.roomId} removida`);
          } else {
            // Notifica os outros usuÃ¡rios
            io.to(socket.roomId).emit('user_left', {
              userId: socket.id,
              userName: user ? user.name : 'UsuÃ¡rio desconhecido'
            });
          }
        }
        // Remove o socket da sala ANTES de limpar o roomId
        const leftRoomId = socket.roomId;
        socket.leave(leftRoomId);
        socket.roomId = null;
      }
    } catch (error) {
      console.error('Erro ao desconectar:', error);
    }
  });

  // Quando um cliente sai da sala manualmente
  socket.on('leave_room', () => {
    try {
      if (socket.roomId) {
        const room = rooms.get(socket.roomId);
        if (room) {
          const user = room.users.get(socket.id);

          // Remove o usuÃ¡rio da sala
          room.users.delete(socket.id);

          // Se a sala ficou vazia, remove ela
          if (room.users.size === 0) {
            rooms.delete(socket.roomId);
            console.log(`Sala ${socket.roomId} removida`);
          } else {
            // Notifica os outros usuÃ¡rios
            io.to(socket.roomId).emit('user_left', {
              userId: socket.id,
              userName: user ? user.name : 'UsuÃ¡rio desconhecido'
            });
          }
        }
        // Remove o socket da sala ANTES de limpar o roomId
        const leftRoomId = socket.roomId;
        socket.leave(leftRoomId);
        socket.roomId = null;
      }
    } catch (error) {
      console.error('Erro ao sair da sala:', error);
      socket.emit('leave_room_error', { message: 'Erro ao sair da sala' });
    }
  });

  // Lista todas as salas ativas
  socket.on('list_rooms', (...args) => {
    const callback = args.find(arg => typeof arg === 'function');
    try {
      const activeRooms = Array.from(rooms.values()).map(room => ({
        id: room.id,
        usersCount: room.users.size,
        createdAt: room.createdAt,
        // Pegar o nome do admin ou o primeiro usuÃ¡rio como "dono" para exibiÃ§Ã£o
        owner: Array.from(room.users.values()).find(u => u.isAdmin)?.name || 'Desconhecido'
      }));

      if (callback) {
        callback({ rooms: activeRooms });
      } else {
        socket.emit('rooms_list', activeRooms);
      }
    } catch (error) {
      console.error('Erro ao listar salas:', error);
      if (callback) callback({ error: 'Erro ao listar salas' });
    }
  });
}

module.exports = { rooms, handleConnection };
