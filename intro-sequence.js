(()=>{
  const intro=document.getElementById("cinematicIntro");
  const frames=[...document.querySelectorAll(".introFrame")];
  const final=document.getElementById("introFinal");
  const progress=document.getElementById("introProgress");
  const progressSteps=progress?[...progress.querySelectorAll("i")]:[];
  const enter=document.getElementById("introEnter");
  const skip=document.getElementById("introSkip");
  if(!intro||frames.length!==10||!final||!enter)return;

  const durations=[1250,1250,1250,1250,1250,900,800,700,600,500];
  const timers=[];
  let active=false;
  const remember=()=>{try{sessionStorage.setItem("asater-intro-seen-v2","1")}catch(e){}};
  const clearTimers=()=>timers.forEach(clearTimeout);

  function leave(){
    if(!active)return;
    active=false;
    clearTimers();
    remember();
    intro.classList.add("leaving");
    setTimeout(()=>{
      intro.classList.remove("show","leaving","final");
      intro.setAttribute("aria-hidden","true");
    },900);
  }

  function play(){
    active=true;
    intro.classList.add("show");
    intro.setAttribute("aria-hidden","false");
    frames.forEach((frame,i)=>frame.classList.toggle("active",i===0));
    progressSteps.forEach((step,i)=>{step.classList.toggle("active",i===0);step.classList.toggle("complete",false);});
    progress?.setAttribute("aria-valuenow","1");
    final.classList.remove("visible");
    let elapsed=0;
    for(let i=1;i<frames.length;i++){
      elapsed+=durations[i-1];
      timers.push(setTimeout(()=>{
        frames[i-1].classList.remove("active");
        frames[i].classList.add("active");
        progressSteps.forEach((step,index)=>{step.classList.toggle("active",index===i);step.classList.toggle("complete",index<i);});
        progress?.setAttribute("aria-valuenow",String(i+1));
      },elapsed));
    }
    elapsed+=durations[durations.length-1];
    timers.push(setTimeout(()=>{
      intro.classList.add("final");
      final.classList.add("visible");
      progressSteps.forEach(step=>{step.classList.remove("active");step.classList.add("complete");});
      progress?.setAttribute("aria-valuenow","10");
    },elapsed));
  }

  const params=new URLSearchParams(location.search);
  let seen=false;
  try{seen=sessionStorage.getItem("asater-intro-seen-v2")==="1"}catch(e){}
  if(params.get("skipIntro")==="1"){
    intro.setAttribute("aria-hidden","true");
  }else if(!seen||params.get("replayIntro")==="1"){
    play();
  }else{
    intro.setAttribute("aria-hidden","true");
  }
  enter.addEventListener("click",leave);
  skip?.addEventListener("click",leave);
})();

