/**
 * Runs before first paint. Switches motion on unless the visitor prefers less, and switches it off again if the
 * shop's scripts never arrive, so nothing can stay hidden. "Skip intro" works from here too, before the rest has loaded.
 */
export const MOTION_BOOT = `(function(r){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;r.dataset.motion="on";setTimeout(function(){if(!window.__ug&&document.getElementById("site")){delete r.dataset.motion;delete r.dataset.intro}},6000);if(location.pathname==="/"&&!sessionStorage.ug_intro){sessionStorage.ug_intro="1";r.dataset.intro="on";addEventListener("click",function(e){if(r.dataset.intro==="on"&&e.target.closest&&e.target.closest(".intro-skip"))r.dataset.intro="out"})}}catch(e){}})(document.documentElement)`;
