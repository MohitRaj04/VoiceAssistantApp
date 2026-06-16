# Voice Assistant App 🎙️

A mobile voice assistant app built with Expo (React Native) that listens to your voice, sends it to Google Gemini AI (free tier), and speaks back the response.

## Features

- **Voice Input**: Tap the mic button and speak naturally
- **AI Responses**: Powered by Google Gemini 1.5 Flash (free tier)
- **Text-to-Speech**: Responses are read aloud automatically
- **Chat History**: Full conversation displayed on screen
- **Dark Theme**: Beautiful dark UI optimized for mobile

## Requirements

- **Node.js** 18+ (download from https://nodejs.org)
- **Expo CLI**: Installed automatically via npx
- **iPhone** with **Expo Go** app (free from App Store)
- **Google Gemini API Key** (free, no credit card needed)

## Setup Instructions

### Step 1: Get Your Free Gemini API Key

1. Go to https://ai.google.dev
2. Click "Get API Key" → "Create API Key"
3. Sign in with your Google account
4. Copy the API key

### Step 2: Install Dependencies

```bash
cd VoiceAssistantApp
npm install
```

### Step 3: Add Your API Key

Open `lib/gemini.ts` and replace `YOUR_GEMINI_API_KEY` with your actual key:

```typescript
const API_KEY = 'AIzaSy...your-key-here';
```

### Step 4: Run the App

```bash
npx expo start
```

This will show a QR code in your terminal.

### Step 5: Open on Your iPhone

1. Install **Expo Go** from the App Store (free)
2. Open your iPhone camera and scan the QR code
3. It will open in Expo Go
4. Allow microphone permissions when prompted

## How to Use

1. Tap the **🎤 microphone button** at the bottom
2. **Speak** your question or command
3. The app transcribes your speech and sends it to Gemini AI
4. The response appears as text AND is spoken aloud
5. Tap **⏹ Stop Speaking** to interrupt the voice response
6. Tap **Clear** to reset the conversation

## Costs

| Component | Cost |
|-----------|------|
| Gemini API | **Free** (15 req/min, 1M tokens/day) |
| Expo Go | **Free** |
| iOS Speech Recognition | **Free** (on-device) |
| Text-to-Speech | **Free** (on-device) |

**Total: $0**

## Important Notes

- **Speech recognition requires a physical device** — it won't work in the iOS Simulator
- The app uses iOS's built-in speech recognition (on-device, private)
- Gemini free tier is very generous for personal use
- Your conversations are sent to Google's Gemini API for processing

## Troubleshooting

### "Microphone permission denied"
Go to iPhone Settings → Expo Go → Microphone → Enable

### "Speech recognition not available"
Go to iPhone Settings → General → Keyboard → Enable Dictation

### "Invalid API key"
Double-check your Gemini API key at https://ai.google.dev

### App not loading on phone
Make sure your iPhone and computer are on the **same WiFi network**

## Project Structure

```
VoiceAssistantApp/
├── app/
│   ├── _layout.tsx      # Root layout (navigation, theme)
│   └── index.tsx        # Main voice assistant screen
├── lib/
│   ├── gemini.ts        # Google Gemini AI integration
│   └── speech.ts        # Text-to-speech utilities
├── app.json             # Expo configuration
├── package.json         # Dependencies
└── README.md            # This file
```

## Customization

### Change AI personality
Edit `lib/gemini.ts` and add a system instruction:

```typescript
const chat = model.startChat({
  history: formattedHistory,
  generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
  systemInstruction: "You are a helpful, friendly assistant. Keep responses concise and conversational.",
});
```

### Change voice language
Edit `lib/speech.ts` and change the language code:

```typescript
Speech.speak(cleanedText, {
  language: 'en-GB', // British English, or 'hi-IN' for Hindi, etc.
});
```

### Change speech recognition language
Edit `app/index.tsx` and change:

```typescript
await Voice.start('en-US'); // Change to 'hi-IN', 'es-ES', etc.
```
