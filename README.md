# MesaDigital - Real-time Music Collaboration Platform

MesaDigital is a web-based platform that enables musicians to collaborate remotely through video, audio, and chat features. Musicians can create or join virtual rooms where they can perform music together with low latency communication.

## Features

- Real-time video and audio streaming
- Multiple input support (camera, microphone, and instrument)
- Professional audio mixer with individual channel controls
- Real-time chat with participant status
- Room creation and management
- Device selection and configuration
- Modern and responsive UI
- **Virtual Stage**: Spatial audio positioning
- **Video Grid**: Gallery view of all participants
- **Sheet Music Sharing**: Upload and view PDF scores in real-time
- **Session Recording**: Record and download rehearsals
- **Metronome**: Synchronized shared metronome

## Technical Stack

- **Frontend**: React.js with Material-UI
- **Backend**: Node.js with Socket.io
- **Media Streaming**: WebRTC
- **State Management**: React Hooks
- **Styling**: Material-UI theming and styled-components
- **Deployment**: Render (Node.js web service)

## Prerequisites

- Node.js 20.0 or later
- npm or yarn
- Modern web browser with WebRTC support
- Audio/Video input devices

## Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd mesa-digital
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run start:dev
```

This will start both the backend server (port 5000) and the frontend development server (port 3000).

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Enter your name, select your instrument, and choose your media devices
3. Create a new room or join an existing one using a room ID
4. Share the room ID with other musicians to collaborate

## Features Details

### Video/Audio Streaming
- Support for multiple video and audio inputs
- Device selection for camera, microphone, and instrument
- Quality control and network status monitoring

### Audio Mixer
- Individual volume controls
- Pan controls
- Mute/unmute capabilities
- VU meters
- EQ controls (coming soon)

### Chat
- Real-time messaging
- Participant status
- Message history
- System notifications

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Deployment on Render

The repository ships with a `render.yaml` blueprint that provisions the web service:

```yaml
services:
  - type: web
    name: mesa-digital
    runtime: node
    plan: free
    nodeVersion: "20"
    buildCommand: npm ci && npm run build
    startCommand: npm start
```

1. Create a Render account at https://render.com

2. In the dashboard, choose **New > Blueprint** and connect the GitHub repository:
   ```bash
   git remote add origin https://github.com/kluferso/MesaDigital.git
   git push -u origin main
   ```

3. Render reads `render.yaml` and configures the service automatically:
   - Build command: `npm ci && npm run build`
   - Start command: `npm start` (serves the API, Socket.io, and the built React app)
   - Environment variables: `PORT=5000`, `NODE_ENV=production`

4. Deploy the service. Your app will be available at `https://mesa-digital.onrender.com`

## Automated Deployment

Render deploys automatically on every push to the `main` branch:

1. Push your changes:
   ```bash
   git add .
   git commit -m "Your commit message"
   git push
   ```

2. Render picks up the commit, runs the build command, and restarts the service.

3. Monitor deployments in the **Events** tab of your Render service — detailed build and deploy logs are available for each run.

## Troubleshooting Render Deployment

1. Check the logs:
   - Open your service in Render and go to the **Logs** tab
   - Look for error messages from the build or the Node.js server

2. Common issues:
   - If the build fails, check that `npm ci` and `npm run build` succeed locally
   - If the app doesn't start, verify `npm start` runs `server/index.js` and respects the `PORT` environment variable
   - If clients can't connect via Socket.io, check for CORS or mixed-content errors in the browser console

3. Updating the deployment:
   ```bash
   git pull
   npm ci
   npm run build
   git push
   ```
   Render rebuilds and reloads the service automatically.

## GitHub Configuration

1. Create a new repository on GitHub

2. Push the code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/kluferso/MesaDigital.git
   git push -u origin main
   ```

3. For updates:
   ```bash
   git add .
   git commit -m "Your commit message"
   git push
   ```

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with React and Material-UI
- WebRTC for real-time communication
- Socket.io for signaling and data exchange
