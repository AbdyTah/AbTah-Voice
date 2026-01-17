
export enum VoiceName {
  KORE = 'Kore',
  PUCK = 'Puck',
  CHARON = 'Charon',
  FENRIR = 'Fenrir',
  ZEPHYR = 'Zephyr'
}

export type VoiceGender = 'Boy' | 'Girl';
export type ActorStyle = 
  | 'Neutral' 
  | 'Storyteller' 
  | 'Playful' 
  | 'Angry' 
  | 'Sad' 
  | 'Excited' 
  | 'Whispering' 
  | 'Shouting' 
  | 'Terrified' 
  | 'Friendly' 
  | 'Sarcastic' 
  | 'Professional';

export type ExportFormat = 'WAV' | 'MP3';
export type VoiceLanguage = 'Global' | 'Amharic';

export interface VoiceOption {
  id: string;
  name: string;
  voice: VoiceName;
  description: string;
  gender: VoiceGender;
  tags: string[];
  language: VoiceLanguage;
}

export interface GeneratedClip {
  id: string;
  text: string;
  voiceId: string;
  audioUrl: string;
  timestamp: number;
  format: ExportFormat;
}

export interface GenerationSettings {
  text: string;
  voiceId: string;
  style: ActorStyle;
  format: ExportFormat;
  speed: number;
  pitch: number;
}
