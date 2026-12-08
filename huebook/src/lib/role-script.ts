export const ROLE_STORAGE_KEY = "huebook:role";

/**
 * Inlined at the top of each guide so the chosen role applies before paint.
 * Reads ?role=writer first (shareable links), then the saved choice.
 */
export const roleInitScript = `(function(){try{var q=new URLSearchParams(location.search).get('role');var v=q||localStorage.getItem('${ROLE_STORAGE_KEY}');if(q)localStorage.setItem('${ROLE_STORAGE_KEY}',q);if(v&&v!=='all')document.documentElement.dataset.role=v;}catch(e){}})();`;
