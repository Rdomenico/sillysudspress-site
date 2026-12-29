(() => {
  "use strict";
  // The page has more than one keyboard. Each shows its notes in its own panel, and all share one sound.
  const pianos = [...document.querySelectorAll(".piano-panel")].map(panel => ({
    panel, bed: panel.querySelector(".keybed"), status: panel.querySelector(".note-status"),
    keys: [...panel.querySelectorAll(".keybed button[data-midi]")]
  }));
  const names = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
  let context;
  // iPhone and iPad mute Web Audio when silent mode is on. "playback" treats the piano like music or video instead.
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
  // Phones can suspend or interrupt audio (locking, calls, other apps). Never wait forever for it to come back.
  const wake = ctx => Promise.race([ctx.resume(), new Promise(done => setTimeout(done, 600))]);
  async function play(button, status) {
    const midi=Number(button.dataset.midi), name=names[midi%12]+(Math.floor(midi/12)-1);
    status.textContent = name === "C4" ? "Middle C" : name;
    button.classList.add("active");
    clearTimeout(button.releaseTimer);
    button.releaseTimer=setTimeout(()=>button.classList.remove("active"),200);
    try {
      const AudioCtx=window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) throw new Error("Unsupported");
      if (!context || context.state === "closed") context = new AudioCtx();
      if (context.state !== "running") await wake(context);
      if (context.state !== "running") {
        // Stuck: start fresh on the next tap.
        context.close().catch(() => {});
        context = undefined;
        status.textContent = name + ". Tap again to turn on the sound.";
        return;
      }
      const t=context.currentTime, frequency=440*2**((midi-69)/12);
      // Small percussive additive tone: isolated educational piano-key pitches.
      const env=context.createGain();
      env.gain.setValueAtTime(.0001,t);
      env.gain.exponentialRampToValueAtTime(.18,t+.012);
      env.gain.exponentialRampToValueAtTime(.0001,t+.72);
      env.connect(context.destination);
      [1,2,3].forEach((harmonic,i)=>{
        const osc=context.createOscillator(), level=context.createGain();
        osc.type="sine"; osc.frequency.value=frequency*harmonic;
        level.gain.value=[1,.22,.07][i];osc.connect(level).connect(env);
        osc.start(t);osc.stop(t+.75);
      });
      setTimeout(()=>env.disconnect(),900);
    } catch (_) {
      status.textContent=name+". Sound is unavailable on this device.";
    }
  }
  pianos.forEach(({keys,status})=>keys.forEach(button=>button.addEventListener("click",()=>play(button,status))));
  // Letter keys play the keyboard in use, or else the one nearest the middle of the screen.
  const current = () => {
    const distance = ({bed}) => { const box=bed.getBoundingClientRect(); return Math.abs((box.top+box.bottom)/2-innerHeight/2); };
    return pianos.find(({panel})=>panel.contains(document.activeElement)&&panel.getBoundingClientRect().bottom>0&&panel.getBoundingClientRect().top<innerHeight)
      || pianos.reduce((near,piano)=>distance(piano)<distance(near)?piano:near);
  };
  document.addEventListener("keydown",event=>{
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
    const {keys,status}=current(), button=keys.find(key=>key.dataset.key===event.key.toLowerCase());
    if (!button) return;
    event.preventDefault();play(button,status);
  });
})();
