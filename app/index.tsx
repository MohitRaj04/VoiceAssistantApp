import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Platform,
  Alert,
} from 'react-native';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { getAIResponse, clearChatHistory } from '@/lib/gemini';
import { speakText, stopSpeaking } from '@/lib/speech';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function HomeScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [partialResult, setPartialResult] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useSpeechRecognitionEvent('start', () => {
    setIsListening(true);
  });

  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results[0]?.transcript || '';
    if (event.isFinal) {
      setPartialResult('');
      if (transcript.trim()) {
        handleSendMessage(transcript.trim());
      }
    } else {
      setPartialResult(transcript);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    console.error('Speech error:', event.error);
    setIsListening(false);
    setPartialResult('');
    if (event.error !== 'no-speech') {
      Alert.alert('Speech Error', 'Could not recognize speech. Please try again.');
    }
  });

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const startListening = async () => {
    try {
      stopSpeaking();
      setIsSpeaking(false);
      setPartialResult('');

      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        Alert.alert('Permission Required', 'Please allow microphone access to use voice input.');
        return;
      }

      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        maxAlternatives: 1,
      });
    } catch (error) {
      console.error('Failed to start listening:', error);
      Alert.alert('Error', 'Failed to start microphone. Please check permissions.');
    }
  };

  const stopListening = () => {
    ExpoSpeechRecognitionModule.stop();
    setIsListening(false);
  };

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsProcessing(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const response = await getAIResponse(text);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

      setIsSpeaking(true);
      await speakText(response);
      setIsSpeaking(false);
    } catch (error) {
      console.error('Error getting response:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    clearChatHistory();
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Voice Assistant</Text>
        <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎙️</Text>
            <Text style={styles.emptyTitle}>Voice Assistant</Text>
            <Text style={styles.emptySubtitle}>
              Tap the microphone button and start speaking.{'\n'}
              I'll listen, understand, and respond.
            </Text>
          </View>
        )}

        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.messageBubble,
              msg.role === 'user' ? styles.userBubble : styles.assistantBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                msg.role === 'user' ? styles.userText : styles.assistantText,
              ]}
            >
              {msg.content}
            </Text>
          </View>
        ))}

        {isProcessing && (
          <View style={[styles.messageBubble, styles.assistantBubble]}>
            <Text style={styles.thinkingText}>Thinking...</Text>
          </View>
        )}
      </ScrollView>

      {/* Partial result indicator */}
      {partialResult ? (
        <View style={styles.partialContainer}>
          <Text style={styles.partialText}>"{partialResult}"</Text>
        </View>
      ) : null}

      {/* Controls */}
      <View style={styles.controls}>
        {isSpeaking && (
          <TouchableOpacity onPress={handleStopSpeaking} style={styles.stopSpeakButton}>
            <Text style={styles.stopSpeakText}>⏹ Stop Speaking</Text>
          </TouchableOpacity>
        )}

        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity
            onPress={isListening ? stopListening : startListening}
            style={[
              styles.micButton,
              isListening && styles.micButtonActive,
              isProcessing && styles.micButtonDisabled,
            ]}
            disabled={isProcessing}
            activeOpacity={0.7}
          >
            <Text style={styles.micIcon}>{isListening ? '⏹' : '🎤'}</Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.statusText}>
          {isListening
            ? 'Listening...'
            : isProcessing
              ? 'Getting response...'
              : 'Tap to speak'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#2a2a4a',
  },
  clearText: {
    color: '#a0a0c0',
    fontSize: 14,
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#8888aa',
    textAlign: 'center',
    lineHeight: 22,
  },
  messageBubble: {
    maxWidth: '85%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    marginBottom: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#4f46e5',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#2a2a4a',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#ffffff',
  },
  assistantText: {
    color: '#e0e0f0',
  },
  thinkingText: {
    color: '#8888aa',
    fontSize: 15,
    fontStyle: 'italic',
  },
  partialContainer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#2a2a4a',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  partialText: {
    color: '#a0a0c0',
    fontSize: 14,
    fontStyle: 'italic',
  },
  controls: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    borderTopWidth: 1,
    borderTopColor: '#2a2a4a',
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  micButtonActive: {
    backgroundColor: '#ef4444',
    shadowColor: '#ef4444',
  },
  micButtonDisabled: {
    backgroundColor: '#3a3a5a',
    shadowOpacity: 0,
  },
  micIcon: {
    fontSize: 32,
  },
  statusText: {
    marginTop: 12,
    color: '#8888aa',
    fontSize: 14,
    fontWeight: '500',
  },
  stopSpeakButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#2a2a4a',
    marginBottom: 12,
  },
  stopSpeakText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '500',
  },
});
