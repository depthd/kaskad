// Ephemeral rooms. No retained messages or broker accounts.
// The random 128-bit room key only travels in the invite fragment.
const enc=new TextEncoder(), dec=new TextDecoder()
export function randomId(n=16){
  return Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('')
}
function concat(...blocks){
  const bytes=new Uint8Array(blocks.reduce((n,b)=>n+b.length,0))
  let p=0
  for(const block of blocks){bytes.set(block,p);p+=block.length}
  return bytes
}
function str(text){
  const b=enc.encode(text)
  return concat([b.length>>8,b.length&255],b)
}
// MQTT 3.1.1 over WebSocket. Clean session, one topic, QoS 0.
// Periodic snapshots and idempotent move numbers recover dropped messages.
function packet(type,...parts){
  const body=concat(...parts),head=[type]
  let n=body.length
  do {head.push(n%128+(n>=128?128:0));n>>=7}while(n)
  return concat(head,body)
}
function transport(url,topic,receive,status){
  let ws,ready=false,dead=false,tries=0,last=0,timeout,retry,buf=new Uint8Array()
  function handle(type,data){
    if(type===32){
      if(data[1]!==0)return ws.close()
      ws.send(packet(130,[0,1],str(topic),[0]))
    }else if(type===144){
      if(data[2]!==0)return ws.close()
      tries=0
      ready=true
      clearTimeout(timeout)
      status()
    }else if(type===48&&data.length>30){
      const n=(data[0]<<8)+data[1]
      if(dec.decode(data.subarray(2,2+n))===topic)receive(data.slice(n+2))
    }
  }
  function connect(){
    if(dead)return
    ws=new WebSocket(url,'mqtt')
    ws.binaryType='arraybuffer'
    timeout=setTimeout(()=>ws.close(),12000)
    ws.onopen=()=>ws.send(packet(16,str('MQTT'),[4,2,0,90],str('ks'+randomId(9))))
    ws.onmessage=e=>{
      last=Date.now()
      buf=concat(buf,new Uint8Array(e.data))
      while(buf.length>=2){
        let size=0,p=1,r=1,b
        do{
          if(p>=buf.length)return
          if(p>3)return ws.close()
          b=buf[p++];size+=(b&127)*r;r*=128
        }while(b&128)
        if(size>16384)return ws.close()
        if(buf.length<p+size)return
        handle(buf[0],buf.subarray(p,p+size))
        buf=buf.slice(p+size)
      }
    }
    ws.onclose=()=>{
      clearTimeout(timeout);ready=false;buf=new Uint8Array()
      if(!dead){
        status()
        retry=setTimeout(connect,Math.min(30000,1200*2**tries++)+Math.random()*500)
      }
    }
  }
  const ping=setInterval(()=>{
    if(!ready||ws.readyState!==1)return
    if(Date.now()-last>85000)ws.close()
    else ws.send(packet(192))
  },24000)
  connect()
  return {
    active:()=>ready&&ws.readyState===1,
    send(bytes){if(this.active())ws.send(packet(48,str(topic),bytes))},
    close(){dead=true;clearTimeout(timeout);clearInterval(ping);clearTimeout(retry);ws.close()}
  }
}
export async function roomChannel(secret,receive,change){
  const raw=new Uint8Array(secret.match(/../g).map(s=>parseInt(s,16)))
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',raw))
  const topic='kaskad/v1/'+Array.from(hash.slice(0,16),n=>n.toString(16).padStart(2,'0')).join('')
  const recent=new Set()
  let closed=false
  function seen(iv){
    const code=iv.toString()
    if(recent.has(code))return true
    if(recent.size>256)recent.delete(recent.values().next().value)
    recent.add(code)
    return false
  }
  async function incoming(data){
    const iv=data.slice(0,12)
    if(seen(iv))return
    let msg
    try{
      const payload=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data.subarray(12))
      msg=JSON.parse(dec.decode(payload))
    }catch{return}
    if(!closed&&msg&&typeof msg==='object')receive(msg)
  }
  const links=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
    .map(url=>transport(url,topic,incoming,()=>change(links.some(l=>l.active()))))
  return {
    async send(msg){
      const iv=crypto.getRandomValues(new Uint8Array(12))
      seen(iv)
      const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(msg)))
      if(!closed)for(const l of links)l.send(concat(iv,new Uint8Array(bytes)))
    },
    close(){closed=true;for(const link of links)link.close()}
  }
}
