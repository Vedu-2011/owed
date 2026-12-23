// Inline <head> script (no "use client": the layout reads this string on the server).
// The home search box first arrives in a loading shell, then the finished box takes its place. On a slow phone someone can
// tap the box or type before that swap: the new box would be empty and the keyboard would have nowhere to type. This puts
// the typed text and the cursor into the new box. HeroSearch sends EARLY_DONE_EVENT once it runs, which switches this off.
// (Chrome sends "blur" just before it removes a box, so the blur check waits a moment to see if the box is really gone.)
export const EARLY_DONE_EVENT = "owed:search-live";
export const EARLY_TYPING_SCRIPT =
  `(function(){try{var d=document,box=null,text='',focused=false,mo=null;` +
  `function input(){return d.querySelector('#hero-search input[name=q]')}` +
  `function mark(e){var t=e.target;if(!t.closest||t.name!=='q'||!t.closest('#hero-search'))return;box=t;text=t.value;focused=true;` +
  `if(!mo){mo=new MutationObserver(back);mo.observe(d.body,{childList:true,subtree:true})}}` +
  `function onBlur(e){var t=e.target;if(t===box)setTimeout(function(){if(t.isConnected)focused=false},0)}` +
  `function back(){if(!box||box.isConnected)return;var n=input();if(!n)return;box=n;if(text&&!n.value)n.value=text;` +
  `if(focused&&d.activeElement===d.body)n.focus({preventScroll:true})}` +
  `function stop(){back();if(mo)mo.disconnect();d.removeEventListener('input',mark,true);d.removeEventListener('focus',mark,true);d.removeEventListener('blur',onBlur,true);removeEventListener('${EARLY_DONE_EVENT}',stop)}` +
  `d.addEventListener('input',mark,true);d.addEventListener('focus',mark,true);d.addEventListener('blur',onBlur,true);addEventListener('${EARLY_DONE_EVENT}',stop)}catch(e){}})()`;
