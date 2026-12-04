/* Small, accessible interaction layer: floating bubbles and a mailto contact fallback. */
(function(){
 "use strict";
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const layer=document.getElementById("bubble-background");
 if(layer && !reduce){
   let last=0;
   function addBubble(){
     const bubble=document.createElement("span");
     bubble.className="portfolio-bubble";
     const size=12+Math.random()*34;
     bubble.style.width=size+"px";bubble.style.height=size+"px";
     bubble.style.left=(Math.random()*100)+"%";
     bubble.style.setProperty("--bubble-duration",(15+Math.random()*12)+"s");
     bubble.style.setProperty("--bubble-drift",(-45+Math.random()*90)+"px");
     layer.appendChild(bubble);
     window.setTimeout(()=>bubble.remove(),28000);
   }
   for(let i=0;i<12;i++) window.setTimeout(addBubble,i*650);
   window.setInterval(addBubble,1900);
   document.addEventListener("pointermove",function(event){
     const now=Date.now();if(now-last<180)return;last=now;
     const bubble=document.createElement("span");bubble.className="portfolio-cursor-bubble";
     const size=8+Math.random()*12;bubble.style.width=size+"px";bubble.style.height=size+"px";
     bubble.style.left=(event.clientX-size/2)+"px";bubble.style.top=(event.clientY-size/2)+"px";
     document.body.appendChild(bubble);window.setTimeout(()=>bubble.remove(),850);
   },{passive:true});
 }
 const form=document.getElementById("portfolio-contact-form");
 if(form){
   form.addEventListener("submit",function(event){
     event.preventDefault();
     if(!form.reportValidity())return;
     const data=new FormData(form);
     const name=String(data.get("name")||"").trim();
     const email=String(data.get("email")||"").trim();
     const subject=String(data.get("subject")||"Portfolio enquiry").trim();
     const message=String(data.get("message")||"").trim();
     const body="Name: "+name+"\nEmail: "+email+"\n\n"+message;
     const status=document.getElementById("contact-form-status");
     if(status)status.textContent="Opening your email app with the message filled in. Please press Send there to deliver it.";
     window.location.href="mailto:rabhisek2030@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
   });
 }
})();
