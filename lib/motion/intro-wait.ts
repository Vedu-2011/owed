// Inline <head> script (no "use client": the layout reads this string on the server).
// On the home page, on a wide screen with motion allowed, <html> gets the class "mw" (motion wait): CSS then hides the
// hero pieces marked [data-intro] until the load timeline shows them. A safety timer takes the class off again, so the
// hero can never stay hidden if the script bundle is slow or fails.
export const INTRO_SAFETY_MS = 2600;
export const INTRO_WAIT_SCRIPT =
  `try{var d=document.documentElement,p=location.pathname.replace(/\\/$/,'');if((p===''||p==='/es')&&matchMedia('(min-width:768px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('mw');setTimeout(function(){d.classList.remove('mw')},${INTRO_SAFETY_MS})}}catch(e){}`;
