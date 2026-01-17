
import { GoogleGenAI } from "@google/genai";
import { VoiceName, ActorStyle, ExportFormat } from "../types";
import { ACTOR_STYLES, VOICES } from "../constants";

// Helper to decode base64
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper to decode raw PCM to AudioBuffer
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Helper to join multiple buffers
function concatenateAudioBuffers(buffers: AudioBuffer[], ctx: AudioContext): AudioBuffer {
  if (buffers.length === 1) return buffers[0];
  
  const totalLength = buffers.reduce((acc, buf) => acc + buf.length, 0);
  const out = ctx.createBuffer(buffers[0].numberOfChannels, totalLength, buffers[0].sampleRate);
  
  let offset = 0;
  for (const buffer of buffers) {
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      out.getChannelData(channel).set(buffer.getChannelData(channel), offset);
    }
    offset += buffer.length;
  }
  return out;
}

// Helper to create WAV blob
export function bufferToWav(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const outBuffer = new ArrayBuffer(length);
  const view = new DataView(outBuffer);
  let pos = 0;

  const setUint32 = (data: number) => { view.setUint32(pos, data, true); pos += 4; };
  const setUint16 = (data: number) => { view.setUint16(pos, data, true); pos += 2; };

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"
  setUint32(0x20746d66); // "fmt "
  setUint32(16);
  setUint16(1); // PCM
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan);
  setUint16(numOfChan * 2);
  setUint16(16);
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  let offset = 0;
  const channels = [];
  for (let i = 0; i < buffer.numberOfChannels; i++) channels.push(buffer.getChannelData(i));

  while (pos < length) {
    for (let i = 0; i < numOfChan; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (sample < 0 ? sample * 0x8000 : sample * 0x7fff) | 0;
      view.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([outBuffer], { type: "audio/wav" });
}

// Split text into smaller chunks to prevent proxy timeout (400 chars is safe)
function splitTextIntoChunks(text: string, maxLength: number = 400): string[] {
  const sentences = text.match(/[^.!?።?]+[.!?።?]*/g) || [text];
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxLength) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += sentence;
    }
  }
  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
}

export async function generateTTS(
  text: string, 
  voiceId: string, 
  style: ActorStyle,
  format: ExportFormat = 'WAV',
  speed: number = 1.0,
  pitch: number = 1.0
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const selectedVoice = VOICES.find(v => v.id === voiceId);
  const voiceName = selectedVoice?.voice || VoiceName.KORE;
  const isAmharic = selectedVoice?.language === 'Amharic';

  const styleConfig = ACTOR_STYLES.find(s => s.value === style);
  let styleInstruction = styleConfig?.instruction || ACTOR_STYLES[0].instruction;
  
  const speedDesc = speed === 1.0 ? 'normal pace' : speed < 1.0 ? 'slowly' : 'quickly';
  const pitchDesc = pitch === 1.0 ? 'neutral pitch' : pitch < 1.0 ? 'low-pitched voice' : 'high-pitched voice';
  
  styleInstruction += ` Speak at a ${speedDesc} with a ${pitchDesc}.`;

  if (isAmharic) {
    styleInstruction += " CRITICAL: Accurate Amharic Ethiopic pronunciation, Addis dialect clarity.";
  }

  const chunks = splitTextIntoChunks(text);
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffers: AudioBuffer[] = [];

  // Process chunks in small parallel batches to balance speed and stability
  const batchSize = 2;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const batchPromises = batch.map(async (chunk) => {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `${styleInstruction}\n\n${chunk}` }] }],
        config: {
          responseModalities: ['AUDIO' as any],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName as string },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("TTS Generation failed for segment");

      const decodedBytes = decodeBase64(base64Audio);
      return await decodeAudioData(decodedBytes, audioCtx, 24000, 1);
    });

    const batchResults = await Promise.all(batchPromises);
    audioBuffers.push(...batchResults);
  }

  if (audioBuffers.length === 0) throw new Error("Synthesis failed to produce audio.");

  const fullBuffer = concatenateAudioBuffers(audioBuffers, audioCtx);
  const blob = bufferToWav(fullBuffer);
  
  return URL.createObjectURL(blob);
}

export async function previewVoice(voiceId: string): Promise<string> {
  const voice = VOICES.find(v => v.id === voiceId);
  if (!voice) return "";
  const text = voice.language === 'Amharic' 
    ? `ሰላም! ይህ የድምፅ ሙከራ ነው።`
    : `Hello! Testing high-speed synthesis for ${voice.name}.`;
  return generateTTS(text, voiceId, "Neutral", "WAV", 1.0, 1.0);
}
