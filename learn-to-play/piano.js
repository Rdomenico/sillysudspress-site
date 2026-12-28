(() => {
  "use strict";
  const keys = [...document.querySelectorAll(".keybed button[data-midi]")];
  const status = document.querySelector("#note-status");
  const names = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
  let context;
  async function play(button) {
    const midi=Number(button.dataset.midi), name=names[midi%12]+(Math.floor(midi/12)-1);
    status.textContent = name === "C4" ? "Middle C" : name;
    button.classList.add("active");
    clearTimeout(button.releaseTimer);
    button.releaseTimer=setTimeout(()=>button.classList.remove("active"),200);
    try {
      const AudioCtx=window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) throw new Error("Unsupported");
      context ||= new AudioCtx();
      if (context.state === "suspended") await context.resume();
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
  keys.forEach(button=>button.addEventListener("click",()=>play(button)));
  document.addEventListener("keydown",event=>{
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
    const button=keys.find(key=>key.dataset.key===event.key.toLowerCase());
    if (!button) return;
    event.preventDefault();play(button);
  });
})();
