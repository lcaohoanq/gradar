// Synthesized locally, following iso-glow's click and margin-bell envelopes.
export function createTypewriterSound() {
  let context: AudioContext | null = null
  let noise: AudioBuffer | null = null

  return {
    play(bell = false) {
      try {
        context ??= new AudioContext()
        if (context.state === 'suspended') void context.resume().catch(() => {})
        const ctx = context
        const time = ctx.currentTime
        if (bell) {
          for (const [frequency, amplitude, duration] of [[2200, 0.12, 0.9], [5600, 0.03, 0.35]]) {
            const oscillator = ctx.createOscillator()
            const gain = ctx.createGain()
            oscillator.frequency.value = frequency
            gain.gain.setValueAtTime(0.0001, time)
            gain.gain.exponentialRampToValueAtTime(amplitude, time + 0.004)
            gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)
            oscillator.connect(gain).connect(ctx.destination)
            oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
            oscillator.start(time)
            oscillator.stop(time + 1)
          }
          return
        }
        if (!noise) {
          noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.04), ctx.sampleRate)
          const samples = noise.getChannelData(0)
          for (let i = 0; i < samples.length; i++) {
            samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (samples.length * 0.18))
          }
        }
        const source = ctx.createBufferSource()
        const filter = ctx.createBiquadFilter()
        const gain = ctx.createGain()
        source.buffer = noise
        filter.type = 'bandpass'
        filter.frequency.value = 2600 + Math.random() * 600
        filter.Q.value = 1.4
        gain.gain.value = 0.28
        source.connect(filter).connect(gain).connect(ctx.destination)
        source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect() }
        source.start(time)
      } catch {
        // The drawing remains usable when the browser cannot start audio.
      }
    },
    close() {
      if (context && context.state !== 'closed') void context.close().catch(() => {})
      context = null
      noise = null
    },
  }
}
