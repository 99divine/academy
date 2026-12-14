// The public registration URL accepts only a validated application. No secrets here.
(function(){
  'use strict';
  const address = 'https://script.google.com/macros/s/AKfycbz_EPsN5o7QYJXMsllTqYsSOaKcCkItCLyrZ66cAUvRmucskRXoaNP9KLCdvVVBwJWJ/exec';
  // On-demand transport check for support. An empty body cannot create a response.
  if (new URLSearchParams(location.search).get('check') === 'connection') {
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.style.cssText='background:#151515;color:white;padding:12px;text-align:center;margin:0';
    status.textContent = '接続を確認しています。 / 연결 확인 중';
    document.body.prepend(status);
    const opts = {mode:'cors',credentials:'omit',redirect:'follow',cache:'no-store',referrerPolicy:'no-referrer'};
    Promise.all([
      fetch(address,opts).then(r=>r.json()),
      fetch(address,{...opts,method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:'{}'}).then(r=>r.json())
    ]).then(([ready, rejected])=>{
      if(ready.service!=='academy-v1'||ready.ready!==true||rejected.ok!==false)throw new Error();
      status.textContent='接続確認済み・申込未送信 / 연결 확인 완료 · 신청 미제출';
    }).catch(()=>{status.textContent='接続を確認できませんでした。 / 연결 확인 실패';});
  }
  window.submitApplication = async function (data) {
    if (!data || data.terms !== true || data.privacy !== true || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(address))
      throw new Error('Not ready');
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b=>b.toString(16).padStart(2,'0')).join('');
    const stop = new AbortController();
    const timer = window.setTimeout(()=>stop.abort(),45000);
    try {
      const response = await fetch(address,{
        method:'POST',mode:'cors',credentials:'omit',redirect:'follow',
        cache:'no-store',referrerPolicy:'no-referrer',signal:stop.signal,
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({version:1,id,data})
      });
      if (!response.ok) throw new Error('Not confirmed');
      const receipt=await response.json();
      if (!receipt || receipt.ok !== true || receipt.id !== id) throw new Error('Not confirmed');
      return {ok:true};
    } finally { window.clearTimeout(timer) }
  }
})();
