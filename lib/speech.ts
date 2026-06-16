import * as Speech from 'expo-speech';

let isSpeaking = false;

export function speakText(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (isSpeaking) {
      Speech.stop();
    }

    // Clean text for better speech output
    const cleanedText = text
      .replace(/```[\s\S]*?```/g, 'code block omitted')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#{1,6}\s/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1');

    isSpeaking = true;
    Speech.speak(cleanedText, {
      language: 'en-US',
      pitch: 1.0,
      rate: 0.9,
      onDone: () => {
        isSpeaking = false;
        resolve();
      },
      onError: () => {
        isSpeaking = false;
        resolve();
      },
    });
  });
}

export function stopSpeaking() {
  Speech.stop();
  isSpeaking = false;
}

export function getIsSpeaking() {
  return isSpeaking;
}
