// User-initiated requests to public AO3 pages only; no credentials, crawling, or bypassing restrictions.
const HOST = 'archiveofourown.org';
export function targetFor(q) {
  if (q.search) {
    const term=String(q.search).trim(); if(!term||term.length>300) throw Error('Enter a search of up to 300 characters.');
    const u=new URL('/works/search',`https://${HOST}`);u.searchParams.set('work_search[query]',term);return u;
  }
  let u; try {u=new URL(q.url)} catch {throw Error('Enter a valid AO3 work or chapter URL.');}
  if(u.protocol!=='https:'||![HOST,'www.'+HOST].includes(u.hostname)||u.port||u.username||u.password||!/^\/works\/\d+(?:\/chapters\/\d+)?\/?$/.test(u.pathname)) throw Error('Only public AO3 work or chapter URLs are supported.');
  const work=new URL(u.pathname.match(/^\/works\/\d+/)[0],`https://${HOST}`);work.searchParams.set('view_full_work','true');if(q.adult==='1')work.searchParams.set('view_adult','true');return work;
}
export async function requestAO3(q, fetcher=fetch){
 let target=targetFor(q);const signal=AbortSignal.timeout(18000);
 for(let i=0;i<4;i++){
  const r=await fetcher(target,{redirect:'manual',signal,headers:{'User-Agent':'FolioPersonalReader/1.0 (user-initiated public page import)','Accept':'text/html'}});
  if([301,302,303,307,308].includes(r.status)){
   const next=new URL(r.headers.get('location')||'/',target);if(next.protocol!=='https:'||next.hostname!==HOST||next.port||next.username||next.password||!/^\/works(?:\/search|\/\d+(?:\/chapters\/\d+)?)\/?$/.test(next.pathname)) throw Error('AO3 requires access or confirmation in its own website. Open the original page or import a downloaded HTML file.');target=next;continue;
  }
  if(!r.ok)throw Error(`AO3 returned ${r.status}. Try again later or download the HTML from AO3.`);
  if(!(r.headers.get('content-type')||'').includes('text/html'))throw Error('AO3 did not return a story page.');
  const reader=r.body.getReader();let total=0, chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>10*1024*1024){await reader.cancel();throw Error('This work is too large for link import. Download its HTML instead.');}chunks.push(value);}}finally{reader.releaseLock();}
  return new TextDecoder().decode(Buffer.concat(chunks));
 }throw Error('Too many AO3 redirects. Open the original page.');
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({error:'GET only'}));}
 try{const q=req.query||Object.fromEntries(new URL(req.url,'http://localhost').searchParams);const html=await requestAO3(q);res.end(JSON.stringify({html}));}catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.name==='TimeoutError'?'AO3 timed out. Try again later.':e.message}));}
}
