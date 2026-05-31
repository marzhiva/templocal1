import { useRef, useEffect, useCallback } from 'react';
import { AmbientSound } from '@/types/common';

function createNoiseBuffer(ctx: AudioContext, type: 'white' | 'brown' | 'pink') {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (type === 'white') {
      data[i] = white;
    } else if (type === 'brown') {
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.5;
    } else {
      data[i] = white * 0.6;
    }
  }
  return buffer;
}

function buildRain(ctx: AudioContext): GainNode {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.connect(ctx.destination);

  const buf = createNoiseBuffer(ctx, 'white');
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1400;
  filter.Q.value = 0.5;

  src.connect(filter);
  filter.connect(master);
  src.start();

  return master;
}

function buildForest(ctx: AudioContext): GainNode {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.connect(ctx.destination);

  const buf = createNoiseBuffer(ctx, 'pink');
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.1;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 200;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();

  src.connect(filter);
  filter.connect(master);
  src.start();

  return master;
}

function buildFire(ctx: AudioContext): GainNode {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.connect(ctx.destination);

  const buf = createNoiseBuffer(ctx, 'brown');
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.3;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 150;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();

  src.connect(filter);
  filter.connect(master);
  src.start();

  return master;
}

function buildOcean(ctx: AudioContext): GainNode {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.connect(ctx.destination);

  const buf = createNoiseBuffer(ctx, 'white');
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 400;
  filter.Q.value = 0.3;

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.15;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.4;
  lfo.connect(lfoGain);
  lfoGain.connect(master.gain);
  lfo.start();

  src.connect(filter);
  filter.connect(master);
  src.start();

  return master;
}

const TARGET_VOLUME = 0.35;
const FADE_TIME = 1.5;

export function useAmbientAudio(sound: AmbientSound, active: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const nodeRef = useRef<GainNode | null>(null);
  const currentSoundRef = useRef<AmbientSound>('none');

  const teardown = useCallback(() => {
    if (nodeRef.current) {
      const gain = nodeRef.current;
      try {
        gain.gain.setTargetAtTime(0, gain.context.currentTime, 0.5);
        setTimeout(() => {
          try { gain.disconnect(); } catch {}
        }, 1200);
      } catch {}
      nodeRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!active || sound === 'none') {
      teardown();
      return;
    }

    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    const ctx = ctxRef.current;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (currentSoundRef.current === sound && nodeRef.current) return;

    teardown();
    currentSoundRef.current = sound;

    let node: GainNode;
    if (sound === 'rain') node = buildRain(ctx);
    else if (sound === 'forest') node = buildForest(ctx);
    else if (sound === 'campfire') node = buildFire(ctx);
    else node = buildOcean(ctx);

    node.gain.setTargetAtTime(TARGET_VOLUME, ctx.currentTime, FADE_TIME * 0.3);
    nodeRef.current = node;

    return () => {};
  }, [sound, active, teardown]);

  useEffect(() => {
    return () => {
      teardown();
      try { ctxRef.current?.close(); } catch {}
    };
  }, [teardown]);
}
