/** A deliberately synthetic sound study, never presented as a vehicle recording. */
export class EngineAudio {
  private readonly context = new AudioContext()
  private readonly oscillator = this.context.createOscillator()
  private readonly filter = this.context.createBiquadFilter()
  private readonly gain = this.context.createGain()

  constructor() {
    this.oscillator.type = 'sawtooth'
    this.filter.type = 'lowpass'
    this.filter.Q.value = 0.6
    this.gain.gain.value = 0
    this.oscillator.connect(this.filter).connect(this.gain).connect(this.context.destination)
    this.oscillator.start()
  }

  async start(rpm: number, volume: number) {
    await this.context.resume()
    if (this.context.state !== 'running') throw new Error('Audio playback is unavailable.')
    this.update(rpm, volume)
  }

  update(rpm: number, volume: number) {
    const time = this.context.currentTime
    const speed = Math.max(800, Math.min(7000, rpm))
    this.oscillator.frequency.setTargetAtTime(speed / 20, time, 0.12)
    this.filter.frequency.setTargetAtTime(180 + speed * 0.16, time, 0.12)
    this.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.12, time, 0.04)
  }

  dispose() {
    this.oscillator.stop()
    this.oscillator.disconnect()
    this.filter.disconnect()
    this.gain.disconnect()
    void this.context.close().catch(() => undefined)
  }
}
