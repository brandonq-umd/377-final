(() => {
  let audioContext;

  function playBlockClick() {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const now = audioContext.currentTime;
    const bufferLength = Math.floor(audioContext.sampleRate * 0.08);
    const buffer = audioContext.createBuffer(1, bufferLength, audioContext.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let index = 0; index < bufferLength; index += 1) {
      const decay = 1 - index / bufferLength;
      channel[index] = (Math.random() * 2 - 1) * decay;
    }

    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();

    noise.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.08);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioContext.destination);
    noise.start(now);
    noise.stop(now + 0.08);
  }

  document.addEventListener("pointerdown", (event) => {
    const interactiveElement = event.target.closest(
      "a, button, input, select, textarea, [role='button'], [tabindex]",
    );

    if (event.button === 0 && interactiveElement) {
      playBlockClick();
    }
  });
})();
