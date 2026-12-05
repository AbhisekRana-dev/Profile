(function(){ "use strict";
var form=document.getElementById("portfolio-contact-form");
var toast=document.getElementById("contact-success-toast");
if(!form||!toast)return;
var title=toast.querySelector(".contact-toast-title");
var message=toast.querySelector(".contact-toast-message");
var icon=toast.querySelector(".contact-toast-icon i");
var closeButton=toast.querySelector(".contact-toast-close");
var submitButton=form.querySelector('button[type="submit"]');
var toastTimer=null,hideTimer=null;
function hideToast(){window.clearTimeout(toastTimer);toast.classList.remove("is-visible");window.clearTimeout(hideTimer);hideTimer=window.setTimeout(function(){if(!toast.classList.contains("is-visible"))toast.hidden=true;},260);}
function showToast(isError,heading,detail){window.clearTimeout(toastTimer);window.clearTimeout(hideTimer);toast.classList.toggle("is-error",Boolean(isError));title.textContent=heading;message.textContent=detail;icon.className=isError?"fas fa-exclamation":"fas fa-check";toast.hidden=false;window.requestAnimationFrame(function(){toast.classList.add("is-visible");});toastTimer=window.setTimeout(hideToast,5200);}
closeButton.addEventListener("click",hideToast);
form.addEventListener("submit",async function(event){
event.preventDefault();
if(!form.reportValidity())return;
var originalButton=submitButton.innerHTML;
submitButton.disabled=true;
submitButton.innerHTML='<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Sending...</span>';
form.setAttribute("aria-busy","true");
try{
var payload=Object.fromEntries(new FormData(form).entries());
var response=await fetch(form.action,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
var result=await response.json().catch(function(){return null;});
var accepted=result&&String(result.success).toLowerCase()==="true";
if(!response.ok||!accepted)throw new Error("Submission failed");
form.reset();
showToast(false,"Message sent successfully!","Thank you for reaching out. I’ll get back to you soon.");
}catch(error){
showToast(true,"Message could not be sent","Please check your connection and try again.");
}finally{
submitButton.disabled=false;submitButton.innerHTML=originalButton;form.removeAttribute("aria-busy");
}
});
})();