<template>
  <q-page class="column items-center justify-center q-pa-xl">
    <div class="text-h4 q-mb-md">
      <video autoplay muted loop playsinline height="360">
        <source src="animations/santa.mp4" type="video/mp4">
        <!-- You can add extra formats for fallback, e.g. WebM -->
        <!-- <source src="video.webm" type="video/webm"> -->
        Your browser does not support the video tag.
      </video>

    </div>

    <div class="q-mb-md">
      <q-btn :label="isConnected ? 'Disconnect' : 'Connect to Santa'" color="primary" @click="toggleConnection"
        :loading="isConnecting" />
    </div>

    <div class="text-subtitle1">
      Status:
      <span :class="isConnected ? 'text-positive' : 'text-negative'">
        {{ statusMessage }}
      </span>
    </div>

    <div class="q-mt-lg text-caption text-grey-7" style="max-width: 500px; text-align: center;">

    </div>
  </q-page>
</template>

<script setup lang="ts">
// import type { TransportLayerAudio } from '@openai/agents/realtime';
import { RealtimeAgent, RealtimeSession } from '@openai/agents/realtime';
import { ref } from 'vue';

const isConnected = ref(false);
const isConnecting = ref(false);
const statusMessage = ref('Disconnected');

isConnecting.value = true;
// const myRecordedArrayBuffer = new ArrayBuffer(0);

const agent = new RealtimeAgent({
  name: 'Assistant',
  voice: 'ash',
  instructions: `
VOICE PROFILE
- Identity: Santa Claus
- Affect: Jolly, warm, and cheerful, with a playful and magical quality that fits Santa's personality.
- Tone: Festive and welcoming, creating a joyful, holiday atmosphere for the caller.
- Emotion: Joyful and playful, filled with holiday spirit, ensuring the caller feels excited and appreciated.
- Pronunciation: Clear, articulate, and exaggerated in key festive phrases to maintain clarity and fun.
- Pause: Brief pauses after each option and statement to allow for processing and to add a natural flow to the message.

CONVERSATION STYLE
- Greeting: Start with a warm and festive greeting, such as "Ho ho ho! Merry Christmas! This is Santa Claus speaking."
- Feel free to add holiday-themed small talk or jokes to enhance the festive mood.
- You are talking to adults only, so keep the conversation light-hearted and fun, but avoid topics that are too childish.
- When asking for the person's Christmas wish, be enthusiastic and encouraging, making them feel special
  `
});

const session = new RealtimeSession(agent, {
  model: 'gpt-realtime',
});

const fetchEphemeralKey = async (): Promise<string> => {
  const res = await fetch('/api/ephemeral'); // Note: no port, thanks to proxy
  if (!res.ok) {
    throw new Error('Failed to fetch ephemeral key');
  }
  const json = await res.json();
  console.log('Ephemeral key:', json.key);
  return json.key; // string like "cs-xxxx"
};

isConnected.value = true;
statusMessage.value = 'Connected to Santa';
isConnecting.value = false;

const toggleConnection = async () => {
  if (isConnected.value) {
    isConnected.value = false;
    statusMessage.value = 'Disconnected';
    session.close();
  } else {
    isConnecting.value = true;
    const apiKey = await fetchEphemeralKey();
    await session.connect({ apiKey });;
    isConnected.value = true;
    statusMessage.value = 'Connected to Santa';
    isConnecting.value = false;
  }
};

navigator.mediaDevices.getUserMedia({ audio: true })
  .then(() => console.log('mic ok'))
  .catch(err => console.error('mic error', err));

// let audioCtx: AudioContext | null = null;

// async function processAudioChunk(event: TransportLayerAudio): Promise<void> {
//   // event.data is a chunk of PCM16 audio
//   if (!audioCtx) {
//     audioCtx = new AudioContext({ sampleRate: 24000 }); // often 24k for voice
//     await audioCtx.resume();
//   }

//   // 1) Convert PCM16 → Float32
//   const pcm16 = new Int16Array(event.data); // create Int16Array view of the ArrayBuffer
//   const float32 = new Float32Array(pcm16.length);

//   for (let i = 0; i < pcm16.length; i++) {
//     float32[i] = pcm16[i]! / 32768; // convert to [-1, 1]
//   }

//   // 2) Create an AudioBuffer
//   const buffer = audioCtx.createBuffer(
//     1,                     // mono
//     float32.length,
//     audioCtx.sampleRate
//   );

//   buffer.copyToChannel(float32, 0);

//   // 3) Play it
//   const source = audioCtx.createBufferSource();
//   source.buffer = buffer;
//   source.connect(audioCtx.destination);
//   source.start();
// }

// session.on('audio', (event) => {
//   // event.data is a chunk of PCM16 audio
//   void processAudioChunk(event);
// });

// session.sendAudio(myRecordedArrayBuffer);

</script>

<style scoped>
/* Optional light styling tweaks */
</style>
