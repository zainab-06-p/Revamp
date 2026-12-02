import { useRef, useState } from 'react';
import { startListening, stopListening } from '../services/speechService';
import { apiClient } from '../services/apiClient.js';

const LANGUAGES = [
  { code: 'hi-IN', shortCode: 'hi', label: 'हिंदी', nativeName: 'Hindi' },
  { code: 'es-ES', shortCode: 'es', label: 'Español', nativeName: 'Spanish' },
  { code: 'fr-FR', shortCode: 'fr', label: 'Français', nativeName: 'French' },
  { code: 'pt-BR', shortCode: 'pt', label: 'Português', nativeName: 'Portuguese' },
  { code: 'de-DE', shortCode: 'de', label: 'Deutsch', nativeName: 'German' },
  { code: 'ja-JP', shortCode: 'ja', label: '日本語', nativeName: 'Japanese' },
  { code: 'en-IN', shortCode: 'en', label: 'English (India)', nativeName: 'English' },
  { code: 'en-US', shortCode: 'en', label: 'English (US)', nativeName: 'English' }
];

const HELP_TEXT = {
  'hi-IN': 'उदाहरण: मेरा नाम राज है, मैं दिल्ली में एक फार्मेसी चलाता हूं, सुबह 9 से रात 10 बजे तक खुला रहता है।',
  'es-ES': 'Ejemplo: Mi nombre es Raj, dirijo una farmacia en Madrid, abierto de 9 AM a 10 PM diariamente.',
  'fr-FR': 'Exemple: Mon nom est Raj, je gère une pharmacie à Paris, ouverte de 9h à 22h quotidiennement.',
  'pt-BR': 'Exemplo: Meu nome é Raj, gerencio uma farmácia em São Paulo, aberta de 9h às 22h diariamente.',
  'de-DE': 'Beispiel: Mein Name ist Raj, ich betreibe eine Apotheke in Berlin, täglich von 9 bis 22 Uhr geöffnet.',
  'ja-JP': '例：私の名前はRajです。東京で薬局を運営しており、毎日午前9時から午後10時まで営業しています。',
  'en-IN': 'Example: I run a local shop in Mumbai, open from 9 AM to 10 PM daily.',
  'en-US': 'Example: My name is Raj, I run a pharmacy in London, open from 9 AM to 10 PM daily.'
};

export default function VoiceInput({ onTranscriptReady }) {
  const [isListening, setIsListening] = useState(false);
  const [selectedLang, setSelectedLang] = useState('hi-IN');
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState('');
  const [showTypingMode, setShowTypingMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAwsRecording, setIsAwsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState({
    customerAuth: true,
    appointments: true,
    orderTracking: true,
    reviews: true,
    adminPanel: true
  });

  const recognitionRef = useRef(null);
  const recorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimeRef = useRef(null);

  const ERROR_MESSAGES = {
    'hi-IN': {
      'no-speech': 'ध्वनि सुनाई नहीं दी। कृपया साफ़ आवाज़ में बोलें।',
      'network': 'नेटवर्क त्रुटि। कृपया अपना इंटरनेट कनेक्शन जांचें।',
      'failed': 'माफ़ करें, समझ नहीं आया। कृपया फिर से बोलें या टाइप करें।',
      'mic': 'माइक त्रुटि: कृपया माइक्रोफ़ोन एक्सेस की अनुमति दें।',
      'empty': 'कृपया कुछ कहें या टाइप करें।'
    },
    'es-ES': {
      'no-speech': 'No se escuchó sonido. Por favor, hable claramente.',
      'network': 'Error de red. Verifique su conexión a Internet.',
      'failed': 'Lo siento, no entendí. Por favor, hable de nuevo o escriba.',
      'mic': 'Error del micrófono: permita el acceso al micrófono.',
      'empty': 'Por favor, diga algo o escriba algo.'
    },
    'fr-FR': {
      'no-speech': 'Aucun son détecté. Veuillez parler clairement.',
      'network': 'Erreur réseau. Vérifiez votre connexion Internet.',
      'failed': 'Désolé, je n\'ai pas compris. Veuillez réessayer ou écrire.',
      'mic': 'Erreur du microphone : autorisez l\'accès au microphone.',
      'empty': 'Veuillez parler ou écrire quelque chose.'
    },
    'pt-BR': {
      'no-speech': 'Nenhum som detectado. Por favor, fale claramente.',
      'network': 'Erro de rede. Verifique sua conexão com a Internet.',
      'failed': 'Desculpe, não entendi. Por favor, tente novamente ou digite.',
      'mic': 'Erro do microfone: permita o acesso ao microfone.',
      'empty': 'Por favor, diga ou digite algo.'
    },
    'de-DE': {
      'no-speech': 'Kein Ton erkannt. Bitte sprechen Sie deutlich.',
      'network': 'Netzwerkfehler. Überprüfen Sie Ihre Internetverbindung.',
      'failed': 'Entschuldigung, ich habe das nicht verstanden. Bitte versuchen Sie es erneut oder schreiben Sie.',
      'mic': 'Mikrofonfehler: Ermöglichen Sie den Mikrofonzugriff.',
      'empty': 'Bitte sagen oder schreiben Sie etwas.'
    },
    'ja-JP': {
      'no-speech': '音声が検出されません。明確に話してください。',
      'network': 'ネットワークエラー。インターネット接続を確認してください。',
      'failed': '申し訳ございません。理解できませんでした。もう一度お試しください。',
      'mic': 'マイクエラー：マイクアクセスを許可してください。',
      'empty': '何か言うか入力してください。'
    },
    'en-IN': {
      'no-speech': 'No sound detected. Please speak clearly.',
      'network': 'Network error. Check your internet connection.',
      'failed': 'Sorry, I did not understand. Please try again or type.',
      'mic': 'Microphone error: allow microphone access.',
      'empty': 'Please say or type something.'
    },
    'en-US': {
      'no-speech': 'No sound detected. Please speak clearly',
      'network': 'Network error. Check your internet connection.',
      'failed': 'Sorry, I didn\'t understand. Please try again or type.',
      'mic': 'Microphone error: allow microphone access.',
      'empty': 'Please say or type something.'
    }
  };

  function getErrorMessage(errorType) {
    const langCode = selectedLang;
    return ERROR_MESSAGES[langCode]?.[errorType] || ERROR_MESSAGES['en-US'][errorType];
  }

  function normalizeTranscriptForSubmit(value) {
    const compact = String(value || '')
      .replace(/\s+/g, ' ')
      .replace(/([,.;!?])\1+/g, '$1')
      .trim();

    if (!compact) {
      return '';
    }

    const words = compact.split(' ');
    const deduped = [];

    for (const word of words) {
      const prev = deduped[deduped.length - 1] || '';
      if (prev.toLowerCase() === word.toLowerCase()) {
        continue;
      }
      deduped.push(word);
    }

    return deduped.join(' ').trim();
  }

  function handleStart() {
    setError('');
    setTranscript('');
    setInterimText('');
    recordingTimeRef.current = Date.now();

    const recognition = startListening({
      language: selectedLang,
      onResult: ({ final, interim }) => {
        setTranscript(final);
        setInterimText(interim);
      },
      onError: (message) => {
        setIsListening(false);
        
        // Get localized error messages
        let errorKey = 'failed';
        if (message.includes('no-speech')) {
          errorKey = 'no-speech';
        } else if (message.includes('network')) {
          errorKey = 'network';
        }
        
        setError(errorKey === 'mic' ? getErrorMessage('mic') : getErrorMessage(errorKey));
      },
      onEnd: () => {
        setIsListening(false);
        setInterimText('');
      }
    });

    if (!recognition) {
      return;
    }

    recognitionRef.current = recognition;
    setIsListening(true);
  }

  function handleStop() {
    stopListening(recognitionRef.current);
    setIsListening(false);
    setInterimText('');
  }

  async function handleStartAwsTranscription() {
    setError('');
    if (!['en-IN', 'hi-IN'].includes(selectedLang)) {
      setError('AWS Transcribe currently supports English (India) and Hindi (India) in this app.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error('This browser cannot record WebM audio. Use the regular voice button or type instead.');
      }
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaStreamRef.current = stream;
      recorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) audioChunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        setIsAwsRecording(false);
        setIsListening(false);
        mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setIsTranscribing(true);
        try {
          const audio = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          if (!audio.size || audio.size > 5 * 1024 * 1024) throw new Error('Recording must be between 1 byte and 5MB. Please record a shorter clip.');
          const upload = await apiClient.post('/api/voice/upload-url', {});
          const form = new FormData();
          Object.entries(upload.fields).forEach(([key, value]) => form.append(key, value));
          form.append('file', audio, 'request.webm');
          const uploaded = await fetch(upload.uploadUrl, { method: 'POST', body: form });
          if (!uploaded.ok) throw new Error('Could not upload the audio recording.');
          const started = await apiClient.post('/api/voice/start', { key: upload.key, languageCode: selectedLang });
          const deadline = Date.now() + 90_000;
          while (Date.now() < deadline) {
            await new Promise((resolve) => setTimeout(resolve, 2500));
            const job = await apiClient.get(`/api/voice/${encodeURIComponent(started.jobName)}`);
            if (job.status === 'COMPLETED') {
              setTranscript(job.transcript || '');
              setShowTypingMode(true);
              if (!job.transcript) setError('No speech was detected. You can type your request instead.');
              return;
            }
            if (job.status === 'FAILED') throw new Error(job.failureReason || 'Transcription failed. Please type your request instead.');
          }
          throw new Error('Transcription is taking longer than expected. Please try again or type your request.');
        } catch (error) {
          setError(error.message || 'Transcription failed. Please type your request instead.');
        } finally {
          setIsTranscribing(false);
        }
      };
      recorder.start();
      setIsAwsRecording(true);
      setIsListening(true);
    } catch (error) {
      setError(error.message || 'Microphone access is unavailable. Please type your request instead.');
    }
  }

  function handleStopAwsTranscription() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  }

  function handleSubmit() {
    const clean = normalizeTranscriptForSubmit(transcript);
    if (!clean) {
      setError(getErrorMessage('empty'));
      return;
    }

    setIsProcessing(true);
    setTranscript(clean);
    const lang = LANGUAGES.find((item) => item.code === selectedLang)?.shortCode || 'en';
    
    // Pass both transcript and selected features
    onTranscriptReady(clean, lang, selectedFeatures);
  }

  return (
    <div className="glass-card w-full rounded-3xl p-5 sm:p-6">
      {/* Language Selector */}
      <div className="mb-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#666]">Choose Language</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                setSelectedLang(lang.code);
                setError('');
                setTranscript('');
                setInterimText('');
              }}
              disabled={isListening}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all disabled:opacity-50 ${
                selectedLang === lang.code
                  ? 'border-[#2563EB] bg-[#2563EB] text-[#EFF6FF] shadow-md'
                  : 'border-[#93C5FD] bg-[#FFFFFF]/80 text-[#333333] hover:border-[#60A5FA]'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mic Button */}
      <div className="mt-7 flex flex-col items-center">
        <button
          type="button"
          onClick={isListening ? handleStop : handleStart}
          disabled={isProcessing || isAwsRecording || isTranscribing}
          className={`h-28 w-28 rounded-full text-4xl transition-all disabled:opacity-50 ${
            isListening
              ? 'mic-ring bg-[#FFFFFF]/80 text-[#333333] shadow-[0_10px_30px_rgba(59,130,246,0.3)]'
              : 'bg-gradient-to-br from-[#2563EB] to-[#3D5AFE] text-[#FFFFFF] shadow-[0_10px_30px_rgba(37,99,235,0.35)] hover:scale-105'
          }`}
        >
          {isProcessing ? '⏳' : isListening ? '■' : '🎙'}
        </button>

        <p className="mt-3 text-sm font-semibold text-[#333333]">
          {isProcessing ? 'Creating your site... please wait' : isTranscribing ? 'Transcribing your recording...' : isListening ? 'Listening... tap to stop' : 'Tap and describe your shop'}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {isAwsRecording ? (
            <button type="button" onClick={handleStopAwsTranscription} className="rounded-full border border-red-300 px-4 py-2 text-sm font-bold text-red-700">Stop AWS transcription recording</button>
          ) : (
            <button type="button" onClick={handleStartAwsTranscription} disabled={isListening || isTranscribing || isProcessing} className="rounded-full border border-[#2563EB] px-4 py-2 text-sm font-bold text-[#2563EB] disabled:opacity-50">
              {isTranscribing ? 'Transcribing with AWS…' : 'Record with AWS Transcribe (India languages)'}
            </button>
          )}
        </div>
      </div>

      {/* Transcript Display */}
      {(transcript || interimText) && (
        <div className="mt-5 rounded-2xl border border-[#93C5FD] bg-[#FFFFFF]/80 p-4 text-sm leading-relaxed text-[#333333]">
          <span>{transcript} </span>
          <span className="text-[#999] italic">{interimText}</span>
        </div>
      )}

      {/* Features Checklist */}
      {transcript.trim() && (
        <div className="mt-5 rounded-2xl border border-[#93C5FD] bg-[#F8FAFC] p-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#333333] mb-3">
            ✨ Add Features to Your Site
          </p>
          <div className="space-y-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedFeatures.customerAuth}
                onChange={(e) => setSelectedFeatures({...selectedFeatures, customerAuth: e.target.checked})}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span className="text-sm font-semibold text-[#333333]">👤 Customer Login & Signup</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedFeatures.appointments}
                onChange={(e) => setSelectedFeatures({...selectedFeatures, appointments: e.target.checked})}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span className="text-sm font-semibold text-[#333333]">📅 Appointment Booking</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedFeatures.orderTracking}
                onChange={(e) => setSelectedFeatures({...selectedFeatures, orderTracking: e.target.checked})}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span className="text-sm font-semibold text-[#333333]">📦 Order Tracking & Status</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedFeatures.reviews}
                onChange={(e) => setSelectedFeatures({...selectedFeatures, reviews: e.target.checked})}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span className="text-sm font-semibold text-[#333333]">⭐ Customer Reviews & Ratings</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedFeatures.adminPanel}
                onChange={(e) => setSelectedFeatures({...selectedFeatures, adminPanel: e.target.checked})}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span className="text-sm font-semibold text-[#333333]">⚙️ Admin Dashboard</span>
            </label>
          </div>
        </div>
      )}

      {/* Help Text */}
      {!isListening && !transcript && !error && (
        <div className="mt-4 rounded-2xl border border-[#93C5FD]/50 bg-[#F8FAFC] p-3 text-xs text-[#666]">
          <p className="font-semibold mb-1">उदाहरण:</p>
          <p>{HELP_TEXT[selectedLang]}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-4">
          <p className="text-center text-sm font-semibold text-[#c53232] mb-2">{error}</p>
          <button
            type="button"
            onClick={() => setError('')}
            className="w-full px-3 py-2 text-xs bg-[#c53232]/10 text-[#c53232] rounded-lg hover:bg-[#c53232]/20 transition-all"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Typing Mode Toggle */}
      {!isListening && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setShowTypingMode(!showTypingMode)}
            className="text-xs font-semibold text-[#2563EB] hover:text-[#3D5AFE] transition-colors"
          >
            {showTypingMode ? '← Back to Voice' : 'Type instead →'}
          </button>
        </div>
      )}

      {/* Typing Mode */}
      {showTypingMode && !isListening && (
        <div className="mt-5">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-[#8b8f8f]">
            Type your shop description
          </p>
          <textarea
            rows={4}
            value={transcript}
            onChange={(event) => {
              setTranscript(event.target.value);
              setError('');
            }}
            placeholder={HELP_TEXT[selectedLang]}
            className="w-full resize-none rounded-2xl border border-[#93C5FD] bg-[#FFFFFF]/80 px-4 py-3 text-sm text-[#333333] outline-none transition-all focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB1f]"
          />
        </div>
      )}

      {/* Submit Button */}
      {transcript.trim() && !isListening && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isProcessing}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#3D5AFE] px-4 py-3 text-base font-extrabold uppercase tracking-[0.08em] text-[#FFFFFF] shadow-lg transition-all hover:translate-y-[-1px] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isProcessing ? '⏳ Creating Site...' : '✨ Generate My Site'}
        </button>
      )}

      {/* Info Message */}
      <div className="mt-4 text-center text-xs text-[#999]">
        <p>💡 Tip: You can also add custom pages and features while describing your shop!</p>
        <p className="mt-2">e.g., "also add a menu page", "include appointment booking", "I want a gallery"</p>
      </div>
    </div>
  );
}

