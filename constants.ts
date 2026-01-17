
import { VoiceOption, VoiceName, ActorStyle } from './types';

export const VOICES: VoiceOption[] = [
  // Global Voices
  {
    id: 'b1',
    name: 'Leo (The Narrator)',
    voice: VoiceName.FENRIR,
    description: 'Deep, resonant, and calm. Perfect for documentaries.',
    gender: 'Boy',
    tags: ['Calm', 'Deep', 'Professional'],
    language: 'Global'
  },
  {
    id: 'b2',
    name: 'Oliver (Young & Energetic)',
    voice: VoiceName.PUCK,
    description: 'Bright and high-spirited. Great for advertisements.',
    gender: 'Boy',
    tags: ['Bright', 'Fast', 'Youthful'],
    language: 'Global'
  },
  {
    id: 'g1',
    name: 'Sophia (The Educator)',
    voice: VoiceName.KORE,
    description: 'Clear, articulate, and friendly. Excellent for e-learning.',
    gender: 'Girl',
    tags: ['Clear', 'Warm', 'Trustworthy'],
    language: 'Global'
  },
  // Amharic Voices (አማርኛ) - High Accuracy EthiopicAI Optimized
  {
    id: 'am1',
    name: 'Abebe (Addis High-Def)',
    voice: VoiceName.CHARON,
    description: 'Ultra-accurate Amharic engine. Deep, authoritative, and linguistically precise.',
    gender: 'Boy',
    tags: ['High-Accuracy', 'Deep', 'Ethiopic'],
    language: 'Amharic'
  },
  {
    id: 'am2',
    name: 'Selam (Ethiopic Pro)',
    voice: VoiceName.KORE,
    description: 'Smooth and clear Amharic pronunciation. Optimized for 100% text accuracy.',
    gender: 'Girl',
    tags: ['Precise', 'Warm', 'Ethiopic'],
    language: 'Amharic'
  },
  {
    id: 'am3',
    name: 'Dawit (Addis Story)',
    voice: VoiceName.PUCK,
    description: 'Dynamic Amharic storytelling engine with natural pauses and breath patterns.',
    gender: 'Boy',
    tags: ['Natural', 'Fast', 'Ethiopic'],
    language: 'Amharic'
  },
  {
    id: 'am4',
    name: 'Tigist (Soft Ethiopic)',
    voice: VoiceName.ZEPHYR,
    description: 'Gentle, patient Amharic tone. Best for poetry and cultural literature.',
    gender: 'Girl',
    tags: ['Soft', 'Gentle', 'Ethiopic'],
    language: 'Amharic'
  },
  {
    id: 'am5',
    name: 'Meseret (Addis Neutral)',
    voice: VoiceName.FENRIR,
    description: 'Balanced professional Amharic voice with perfect gemination and prosody.',
    gender: 'Girl',
    tags: ['Pro-Grade', 'Neutral', 'Ethiopic'],
    language: 'Amharic'
  }
];

export const ACTOR_STYLES: { label: string; value: ActorStyle; instruction: string }[] = [
  { 
    label: 'Neutral', 
    value: 'Neutral', 
    instruction: 'Speak in a natural, balanced, and conversational tone with standard inflection.' 
  },
  { 
    label: 'Professional', 
    value: 'Professional', 
    instruction: 'Speak with a clear, authoritative, and corporate-ready tone. Precise and steady.' 
  },
  { 
    label: 'Friendly', 
    value: 'Friendly', 
    instruction: 'Speak with a warm, welcoming, and helpful tone. Imagine a smile in the voice.' 
  },
  { 
    label: 'Storyteller', 
    value: 'Storyteller', 
    instruction: 'Speak as a professional narrator, using dramatic pauses and rich, engaging intonation.' 
  },
  { 
    label: 'Excited', 
    value: 'Excited', 
    instruction: 'Speak with high energy, faster pace, and a bright, enthusiastic pitch.' 
  },
  { 
    label: 'Whispering', 
    value: 'Whispering', 
    instruction: 'Speak in a very soft, breathy, and quiet voice. Secretive and intimate.' 
  },
  { 
    label: 'Sad', 
    value: 'Sad', 
    instruction: 'Speak with a heavy, melancholic, and slow tone. Subdued and somber.' 
  },
  { 
    label: 'Playful', 
    value: 'Playful', 
    instruction: 'Speak with a lighthearted, bouncy, and mischievous energy.' 
  },
  { 
    label: 'Angry', 
    value: 'Angry', 
    instruction: 'Speak with intensity, a sharp edge to the words, and a forceful, aggressive delivery.' 
  },
  { 
    label: 'Sarcastic', 
    value: 'Sarcastic', 
    instruction: 'Speak with ironic undertones, exaggerated inflections, and a mocking edge.' 
  },
  { 
    label: 'Shouting', 
    value: 'Shouting', 
    instruction: 'Speak very loudly and forcefully as if calling out to someone at a distance.' 
  },
  { 
    label: 'Terrified', 
    value: 'Terrified', 
    instruction: 'Speak with a trembling, shaky voice. Fast, gasping, and panicked energy.' 
  }
];
