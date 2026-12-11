/**
 * AudioProcessor.js
 * Processa streams de áudio com buffer adaptativo para otimizar latência e qualidade
 */

class AudioProcessor {
  constructor(audioContext) {
    this.audioContext = audioContext;
    this.sources = new Map();
    this.analyzers = new Map();
    this.bufferSize = 256; // Valor inicial, será adaptativo
    this.processors = new Map();
    this.gainNodes = new Map();
    this.masterGainNode = this.audioContext.createGain();
    this.masterGainNode.connect(this.audioContext.destination);
    this.masterGainNode.gain.value = 1.0;
    this.callbacks = {};
    this.musicMode = false; // Estado do modo música
    this.lastAnalysisTime = {}; // Timestamp da última análise por usuário
    this.analysisInterval = 100; // Intervalo mínimo entre eventos de análise (ms)
    
    // Suporte a gravação
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.recordingDestination = this.audioContext.createMediaStreamDestination();
    
    // Conectar saída master também ao destino de gravação (para gravar áudio remoto)
    this.masterGainNode.connect(this.recordingDestination);
    
    this.localSource = null;
  }

  /**
   * Adiciona o stream local para gravação (sem enviar para saída de áudio para evitar eco)
   * @param {MediaStream} stream - Stream local
   */
  addLocalStream(stream) {
    if (this.localSource) {
      this.localSource.disconnect();
    }
    
    try {
      this.localSource = this.audioContext.createMediaStreamSource(stream);
      // Conectar APENAS ao destino de gravação, não ao destination principal
      this.localSource.connect(this.recordingDestination);
      console.log('AudioProcessor: Stream local adicionado à mixagem de gravação');
    } catch (e) {
      console.error('Erro ao adicionar stream local à gravação:', e);
    }
  }

  /**
   * Inicia a gravação do áudio (Mix = Remoto + Local)
   */
  startRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      return false;
    }

    console.log('Iniciando gravação de áudio...');
    this.recordedChunks = [];

    try {
      // Tentar usar codec otimizado se disponível
      let options = { mimeType: 'audio/webm;codecs=opus' };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'audio/webm' };
      }
      
      this.mediaRecorder = new MediaRecorder(this.recordingDestination.stream, options);
    } catch (e) {
      console.error('MediaRecorder não suportado ou erro ao criar:', e);
      return false;
    }

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.recordedChunks.push(e.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `rehearsal_${timestamp}.webm`;
      
      this.triggerCallback('onRecordingFinished', { blob, url, filename });
    };

    this.mediaRecorder.start(1000); // Coletar chunks a cada 1s
    this.triggerCallback('onRecordingStarted');
    return true;
  }

  /**
   * Para a gravação
   */
  stopRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      console.log('Parando gravação...');
      this.mediaRecorder.stop();
      return true;
    }
    return false;
  }

  /**
   * Define o modo música (alta fidelidade)
   * @param {boolean} enabled - Se o modo música deve ser ativado
   */
  setMusicMode(enabled) {
    if (this.musicMode === enabled) return;

    this.musicMode = enabled;
    console.log(`AudioProcessor: Modo Música alterado para ${enabled}`);
    // A latência do caminho de audição é fixa (Web Audio direto); o que muda por
    // modo agora são os parâmetros Opus negociados no SDP (WebRTCManager).
  }

  /**
   * Processa um stream de áudio recebido
   * @param {string} userId - ID do usuário dono do stream
   * @param {MediaStream} stream - Stream de mídia para processar
   * @returns {Object} - Informações sobre o processamento
   */
  processStream(userId, stream) {
    if (this.sources.has(userId)) {
      this.removeStream(userId);
    }

    console.log(`Processando stream de áudio para ${userId}`);

    try {
      // Criar nós de áudio. A cadeia de audição é direta (source → analyzer → gain →
      // master): um ScriptProcessorNode foi removido do caminho porque adicionava um
      // buffer inteiro de latência e rodava na main thread, causando glitches no ensaio.
      const source = this.audioContext.createMediaStreamSource(stream);
      const analyzer = this.audioContext.createAnalyser();
      analyzer.fftSize = 2048;
      analyzer.smoothingTimeConstant = 0.8;

      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = 1.0;

      // Conectar nós (AnalyserNode é pass-through, não adiciona latência)
      source.connect(analyzer);
      analyzer.connect(gainNode);
      gainNode.connect(this.masterGainNode);

      // Armazenar referências
      this.sources.set(userId, { source, stream });
      this.analyzers.set(userId, analyzer);
      this.gainNodes.set(userId, gainNode);

      // Iniciar análise periódica (espectro + nível)
      this._startAnalysis(userId, analyzer);

      return {
        userId,
        gainNode
      };
    } catch (error) {
      console.error(`Erro ao processar stream de áudio para ${userId}:`, error);
      this.triggerCallback('onError', { 
        type: 'audio_processing_error', 
        userId, 
        message: error.message,
        error
      });
      throw error;
    }
  }

  /**
   * Emite análise de nível (silêncio/picos/normal) a partir do AnalyserNode.
   * @private
   */
  _emitLevelAnalysis(userId, analyzer, timeData) {
    analyzer.getFloatTimeDomainData(timeData);

    let sum = 0;
    let max = 0;
    for (let i = 0; i < timeData.length; i++) {
      const abs = Math.abs(timeData[i]);
      sum += abs;
      if (abs > max) max = abs;
    }
    const avg = sum / timeData.length;

    const isSilent = avg < 0.005 && max < 0.01;
    const hasPeaks = max > 0.99;

    this.triggerCallback('onAudioAnalysis', {
      userId,
      status: isSilent ? 'silent' : hasPeaks ? 'peaking' : 'normal',
      level: avg,
      max
    });
  }

  /**
   * Inicia análise periódica do espectro de áudio
   * @private
   */
  _startAnalysis(userId, analyzer) {
    if (!analyzer) return;
    
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const timeData = new Float32Array(analyzer.fftSize);
    let lastLevelTime = 0;
    
    const analyze = () => {
      if (!this.analyzers.has(userId)) return;
      
      analyzer.getByteFrequencyData(dataArray);
      
      // Calcular energia média nas diferentes faixas de frequência
      const lowFreq = this._calculateBandEnergy(dataArray, 0, bufferLength * 0.1);
      const midFreq = this._calculateBandEnergy(dataArray, bufferLength * 0.1, bufferLength * 0.5);
      const highFreq = this._calculateBandEnergy(dataArray, bufferLength * 0.5, bufferLength);
      
      this.triggerCallback('onSpectrumAnalysis', {
        userId,
        lowFreq,
        midFreq,
        highFreq,
        fullSpectrum: Array.from(dataArray)
      });

      // Nível de volume com throttle (substitui a análise via ScriptProcessor)
      const now = Date.now();
      if (now - lastLevelTime >= this.analysisInterval) {
        lastLevelTime = now;
        this._emitLevelAnalysis(userId, analyzer, timeData);
      }
      
      // Continuar análise
      requestAnimationFrame(analyze);
    };
    
    analyze();
  }

  /**
   * Calcula a energia em uma banda de frequência
   * @private
   */
  _calculateBandEnergy(dataArray, start, end) {
    start = Math.floor(start);
    end = Math.floor(end);
    
    let sum = 0;
    for (let i = start; i < end; i++) {
      sum += dataArray[i];
    }
    
    return sum / (end - start);
  }

  /**
   * Mantido por compatibilidade de API: o caminho de audição não usa mais
   * ScriptProcessorNode, então não há buffer de JavaScript para redimensionar.
   * A adaptação de latência/perda agora é feita via SDP do Opus (WebRTCManager).
   * @param {string} userId - ID do usuário
   * @param {number} connectionQuality - Qualidade da conexão (0-1)
   */
  adjustBufferSize(userId, connectionQuality) {
    // no-op
  }

  /**
   * Ajusta o volume de um usuário específico
   * @param {string} userId - ID do usuário
   * @param {number} volume - Volume (0-1)
   */
  setVolume(userId, volume) {
    if (!this.gainNodes.has(userId)) {
      console.log(`Não há controle de ganho para ${userId}`);
      return false;
    }
    
    // Garantir que o volume esteja entre 0 e 1
    volume = Math.max(0, Math.min(1, volume));
    
    console.log(`Ajustando volume para ${userId}: ${volume}`);
    
    const gainNode = this.gainNodes.get(userId);
    gainNode.gain.value = volume;
    
    this.triggerCallback('onVolumeChanged', { 
      userId, 
      volume 
    });
    
    return true;
  }

  /**
   * Ajusta o volume mestre
   * @param {number} volume - Volume (0-1)
   */
  setMasterVolume(volume) {
    // Garantir que o volume esteja entre 0 e 1
    volume = Math.max(0, Math.min(1, volume));
    
    console.log(`Ajustando volume mestre: ${volume}`);
    
    this.masterGainNode.gain.value = volume;
    
    this.triggerCallback('onMasterVolumeChanged', { volume });
    
    return true;
  }

  /**
   * Remove o processamento de áudio para um usuário
   * @param {string} userId - ID do usuário
   */
  removeStream(userId) {
    if (!this.sources.has(userId)) {
      return;
    }
    
    console.log(`Removendo processamento de áudio para ${userId}`);
    
    try {
      // Desconectar e remover nós de áudio
      if (this.processors.has(userId)) {
        this.processors.get(userId).disconnect();
        this.processors.delete(userId);
      }
      
      if (this.analyzers.has(userId)) {
        this.analyzers.get(userId).disconnect();
        this.analyzers.delete(userId);
      }
      
      if (this.gainNodes.has(userId)) {
        this.gainNodes.get(userId).disconnect();
        this.gainNodes.delete(userId);
      }
      
      if (this.sources.has(userId)) {
        this.sources.get(userId).source.disconnect();
        this.sources.delete(userId);
      }
      
      this.triggerCallback('onStreamRemoved', { userId });
    } catch (error) {
      console.error(`Erro ao remover stream de ${userId}:`, error);
    }
  }

  /**
   * Registra um callback para um evento específico
   */
  on(event, callback) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    
    this.callbacks[event].push(callback);
    return () => this.off(event, callback);
  }

  /**
   * Remove um callback de um evento específico
   */
  off(event, callback) {
    if (!this.callbacks[event]) return;
    
    const index = this.callbacks[event].indexOf(callback);
    if (index !== -1) {
      this.callbacks[event].splice(index, 1);
    }
  }

  /**
   * Dispara callbacks para um evento específico
   */
  triggerCallback(event, data) {
    if (!this.callbacks[event]) return;
    
    for (const callback of this.callbacks[event]) {
      try {
        callback(data);
      } catch (error) {
        console.error(`Erro ao executar callback para evento ${event}:`, error);
      }
    }
  }
}

export default AudioProcessor;
