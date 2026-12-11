const getServerUrl = () => {
  const envUrl = process.env.REACT_APP_SERVER_URL;
  if (envUrl) {
    // Ensure URL is properly formatted
    const url = new URL(envUrl);
    return url.origin;
  }
  if (typeof window !== 'undefined' && window.location) {
    // Use window.location.origin for production
    return window.location.origin;
  }
  return 'http://localhost';
};

const config = {
  // URL do servidor: variável de ambiente (REACT_APP_SERVER_URL) ou a origin atual (permite acesso via LAN/WiFi)
  SERVER_URL: getServerUrl(),
  SOCKET_OPTIONS: {
    transports: ['websocket', 'polling'], // WebSocket direto: evita 1+ round-trips de polling+upgrade (mais rápido p/ sala)
    tryAllTransports: true, // Se WS for bloqueado (proxy corporativo), cai para polling sozinho
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000
  }
};

export default config;
