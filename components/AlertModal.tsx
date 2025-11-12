import React, { useEffect, useRef } from 'react';
import { AlertLog, AlertCode, SoundOption } from '../types';
import { RED_CODE_SOUND_PREFERENCE_KEY, BLUE_CODE_SOUND_PREFERENCE_KEY } from '../constants';

interface AlertModalProps {
  alert: AlertLog;
  onClose: () => void;
}

// Web Audio API helpers
let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;

const stopGeneratedSound = () => {
    if (oscillator) {
        try {
            oscillator.stop();
            oscillator.disconnect();
        } catch (e) { /* Already stopped */ }
        oscillator = null;
    }
    if (gainNode) {
        gainNode.disconnect();
        gainNode = null;
    }
};

const playGeneratedSound = (type: 'alarm' | 'beep'): (() => void) => {
    stopGeneratedSound();
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    gainNode.gain.setValueAtTime(0.4, audioCtx.currentTime);

    if (type === 'alarm') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
        oscillator.frequency.linearRampToValueAtTime(1000, audioCtx.currentTime + 0.5);
        oscillator.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 1);
    } else { // beep
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(1500, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
    }
    
    oscillator.start();

    if (type === 'alarm') {
        // Let the alarm run until stopped
    } else {
        oscillator.stop(audioCtx.currentTime + 0.5);
    }
    
    return stopGeneratedSound;
};


const AlertModal: React.FC<AlertModalProps> = ({ alert, onClose }) => {
  const soundIntervalRef = useRef<number | null>(null);
  
  useEffect(() => {
    const preferenceKey = alert.code === AlertCode.RED ? RED_CODE_SOUND_PREFERENCE_KEY : BLUE_CODE_SOUND_PREFERENCE_KEY;
    const soundOption = (localStorage.getItem(preferenceKey) as SoundOption) || 'voice';

    let stopSound: (() => void) | null = null;

    const playSound = () => {
        // Clear any previous sound interval
        if (soundIntervalRef.current) clearInterval(soundIntervalRef.current);
        stopGeneratedSound();
        window.speechSynthesis.cancel();
    
        switch (soundOption) {
            case 'voice':
                const textToSpeak = `${alert.code}, ${alert.triggeredBy.name}.`;
                const utterance = new SpeechSynthesisUtterance(textToSpeak);
                utterance.lang = 'vi-VN';
                utterance.rate = 0.9;
                window.speechSynthesis.speak(utterance);
                // Repeat voice every 5 seconds
                soundIntervalRef.current = window.setInterval(() => window.speechSynthesis.speak(utterance), 5000);
                break;
            case 'alarm':
                playGeneratedSound('alarm');
                soundIntervalRef.current = window.setInterval(() => playGeneratedSound('alarm'), 1000);
                break;
            case 'beep':
                playGeneratedSound('beep');
                soundIntervalRef.current = window.setInterval(() => playGeneratedSound('beep'), 1000);
                break;
            case 'vibrate':
                if ('vibrate' in navigator) {
                    navigator.vibrate([500, 200, 500]); // Vibrate once
                    soundIntervalRef.current = window.setInterval(() => navigator.vibrate([500, 200, 500]), 1200);
                }
                break;
            case 'silent':
                // Do nothing
                break;
        }
    }

    playSound();

    return () => {
        if (soundIntervalRef.current) {
            clearInterval(soundIntervalRef.current);
        }
        window.speechSynthesis.cancel();
        stopGeneratedSound();
    };
  }, [alert]);

  const isRedCode = alert.code === AlertCode.RED;
  const bgColor = isRedCode ? 'bg-red-600' : 'bg-blue-600';
  const ringColor = isRedCode ? 'ring-red-500' : 'ring-blue-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className={`relative w-11/12 max-w-2xl p-8 text-white transform ${bgColor} rounded-xl shadow-2xl animate-pulse`}>
        <div className={`absolute top-0 right-0 p-4 -m-4 text-5xl font-extrabold tracking-widest uppercase opacity-10`}>
          {alert.code}
        </div>
        <div className="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <h2 id="modal-title" className="mt-4 text-5xl font-extrabold tracking-wider">
            {alert.code.toUpperCase()}
          </h2>
          <p className="mt-4 text-2xl font-semibold">
            Kích hoạt bởi: <span className="font-bold">{alert.triggeredBy.name}</span>
          </p>
          <p className="mt-2 text-lg">
            {new Date(alert.timestamp).toLocaleString('vi-VN')}
          </p>
          <button
            onClick={onClose}
            className={`w-full px-6 py-3 mt-8 text-lg font-bold ${isRedCode ? 'bg-red-800 hover:bg-red-900' : 'bg-blue-800 hover:bg-blue-900'} rounded-md shadow-lg focus:outline-none focus:ring-4 ${ringColor}`}
          >
            Đã Hiểu & Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertModal;
