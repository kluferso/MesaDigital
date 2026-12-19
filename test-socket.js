const io = require('socket.io-client');
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  socket.emit('create_room', { room: 'test-room' });
  socket.emit('join_room', { room: 'test-room' });
});

socket.on('room_created', data => console.log('Room created:', data));
socket.on('room_joined', data => console.log('Room joined:', data));
