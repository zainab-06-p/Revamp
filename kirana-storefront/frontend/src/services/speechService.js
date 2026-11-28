const SARVAM_API_KEY = import.meta.env.VITE_SARVAM_API_KEY;

let mediaRecorder = null;
let audioChunks = [];
let recordingStartTime = 0;

export function startListening({ language = 'hi-IN', onResult, onError, onEnd }) {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    onError?.('Speech recognition is not supported in this browser. Please use Chrome.');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = language;
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';
  let hasContent = false;

  // Try to start audio recording for fallback transcription
  startAudioRecording(language);

  recognition.onstart = () => {
    recordingStartTime = Date.now();
  };

  recognition.onresult = (event) => {
    let interim = '';

    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const text = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += `${text} `;
        hasContent = true;
      } else {
        interim += text;
        if (interim.trim()) hasContent = true;
      }
    }

    onResult?.({ final: finalTranscript.trim(), interim: interim.trim() });
  };

  recognition.onerror = (event) => {
    const errorCode = event.error || 'unknown';
    let userMessage = errorCode;

    if (errorCode === 'no-speech') {
      userMessage = 'Could not hear you. Please speak clearly and try again.';
    } else if (errorCode === 'network') {
      userMessage = 'Network error. Please check your internet connection.';
    } else if (errorCode === 'audio-max-length-exceeded') {
      userMessage = 'Recording too long. Please try a shorter message.';
    }

    onError?.(`Failed to understand: ${userMessage}`);
  };

  recognition.onend = async () => {
    stopAudioRecording();
    
    // If no final transcript and audio was recorded, try fallback transcription
    if (!finalTranscript.trim() && hasContent && SARVAM_API_KEY) {
      try {
        const audioBlob = await getAudioBlob();
        if (audioBlob && audioBlob.size > 100) {
          const langMap = {
            'hi': 'hi-IN',
            'es': 'es-ES',
            'fr': 'fr-FR',
            'pt': 'pt-BR',
            'de': 'de-DE',
            'ja': 'ja-JP',
            'en': 'en-US'
          };
          const langCode = langMap[language.slice(0, 2).toLowerCase()] || 'en-US';
          const fallbackTranscript = await transcribeWithSarvam(audioBlob, langCode);
          if (fallbackTranscript) {
            finalTranscript = fallbackTranscript;
            onResult?.({ final: finalTranscript.trim(), interim: '' });
          }
        }
      } catch (err) {
        console.warn('Fallback transcription failed:', err);
      }
    }

    onEnd?.(finalTranscript.trim());
  };

  recognition.start();
  return recognition;
}

function startAudioRecording(language) {
  audioChunks = [];
  
  navigator.mediaDevices
    .getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    .then((stream) => {
      mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };
      
      mediaRecorder.start();
    })
    .catch((err) => {
      console.warn('Could not start audio recording:', err.message);
    });
}

function stopAudioRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
}

function getAudioBlob() {
  return new Promise((resolve) => {
    if (!mediaRecorder || audioChunks.length === 0) {
      resolve(null);
      return;
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunks, { type: 'audio/webm' });
      resolve(blob);
    };
  });
}

export function stopListening(recognition) {
  if (recognition) {
    recognition.stop();
  }
}

export async function transcribeWithSarvam(audioBlob, languageCode = 'mr-IN') {
  if (!SARVAM_API_KEY || !audioBlob) {
    return null;
  }

  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.wav');
  formData.append('language_code', languageCode);
  formData.append('model', 'saarika:v1');

  const response = await fetch('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: {
      'api-subscription-key': SARVAM_API_KEY
    },
    body: formData
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.transcript || null;
}
