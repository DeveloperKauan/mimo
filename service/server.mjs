// Node 24, one instance with a persistent SQLite volume behind an HTTPS proxy.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,randomInt,createHmac} from 'node:crypto';
const {APP_URL,SECRET,STRIPE_KEY,PRICE_ID,RESEND_KEY,FROM,DB_PATH,PORT=8080}=process.env;
if(!APP_URL?.startsWith('https://')||!DB_PATH||!(SECRET?.length>=32)||!STRIPE_KEY||!PRICE_ID||!RESEND_KEY||!FROM)throw Error('Missing configuration');
const origin=new URL(APP_URL).origin;
const db=new DatabaseSync(DB_PATH);
db.exec(`CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,customer TEXT);
CREATE TABLE IF NOT EXISTS codes(email TEXT PRIMARY KEY,hash TEXT,until INTEGER,tries INTEGER);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,email TEXT,until INTEGER);
CREATE TABLE IF NOT EXISTS totals(email TEXT,day TEXT,minutes INTEGER,PRIMARY KEY(email,day));
CREATE TABLE IF NOT EXISTS club(member TEXT PRIMARY KEY,room TEXT,profile TEXT,updated INTEGER);
CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,hits INTEGER,until INTEGER)`);
const query=s=>db.prepare(s);
const hash=s=>createHmac('sha256',SECRET).update(s).digest('hex');
function check(ok,status=400){if(!ok)throw Object.assign(Error(),{status})}
function limit(key,max,ms){
 const now=Date.now();
 query('DELETE FROM limits WHERE until<=?').run(now);
 const row=query('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET hits=hits+1 RETURNING hits').get(key,now+ms);
 check(row.hits<=max,429)
}
async function stripe(path,data,key){
 const headers={Authorization:'Bearer '+STRIPE_KEY};
 if(key)headers['Idempotency-Key']=key;
 const response=await fetch('https://api.stripe.com/v1/'+path,{headers,method:data?'POST':'GET',body:data?new URLSearchParams(data):undefined,signal:AbortSignal.timeout(12000)});
 check(response.ok,502);return response.json()
}
async function route(path,data,token,ip){
 const now=Date.now();
 limit('ip'+ip,120,60000);
 for(const t of ['codes','sessions'])query('DELETE FROM '+t+' WHERE until<=?').run(now);
 if(path==='/code'||path==='/verify'){
  const email=String(data.email||'').trim().toLowerCase();
  check(email.length<255&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  if(path==='/code'){
   limit('send'+ip,10,3600000);limit('mail'+hash(email),3,900000);limit('global',100,3600000);
   const code=String(randomInt(100000,1000000));
   query('INSERT OR REPLACE INTO codes VALUES(?,?,?,0)').run(email,hash(email+code),now+600000);
   const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+RESEND_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:FROM,to:[email],subject:'Código de acesso ao Mimo',text:'Seu código é '+code+'. Válido por 10 minutos. Não compartilhe.'}),signal:AbortSignal.timeout(10000)});
   check(response.ok,502);return {sent:true}
  }
  const row=query('UPDATE codes SET tries=tries+1 WHERE email=? RETURNING *').get(email);
  check(row&&row.tries<=5&&row.hash===hash(email+String(data.code)),401);
  query('DELETE FROM codes WHERE email=?').run(email);
  query('INSERT OR IGNORE INTO users(email) VALUES(?)').run(email);
  const session=randomBytes(32).toString('hex');
  query('INSERT INTO sessions VALUES(?,?,?)').run(hash(session),email,now+2592000000);
  return {token:session}
 }
 const user=query('SELECT u.* FROM users u JOIN sessions s USING(email) WHERE s.hash=?').get(hash(token));
 check(user,401);
 const {email}=user;
 if(path==='/room'){
  const {op,code,profile}=data;
  const member=hash('room:'+email);
  query('DELETE FROM club WHERE updated<?').run(now-30*86400000);
  const current=query('SELECT room FROM club WHERE member=?').get(member)?.room;
  if(op==='leave'){query('DELETE FROM club WHERE member=?').run(member);return {}}
  if(op==='info')return {code:current||null};
  check(['create','join','sync'].includes(op));
  let room=current;
  if(op==='sync')check(current&&code===current,409);
  else{
   check(!current,409);
   if(op==='create')room=randomBytes(12).toString('hex');
   else{
    check(typeof code==='string'&&/^[a-f0-9]{24}$/.test(code));
    const size=query('SELECT count(*) AS n FROM club WHERE room=?').get(code).n;
    check(size>0&&size<50,409);room=code
   }
  }
  check(profile&&typeof profile==='object');
  const {name,goal,pet,color,totals,keys}=profile;
  check(typeof name==='string'&&name.trim()&&name.length<=22&&typeof goal==='string'&&goal.length<=56);
  check([pet,color].every(x=>Number.isInteger(x)&&x>=0&&x<6));
  check(Array.isArray(totals)&&totals.length===3&&totals.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=[1440,10080,44640][i]));
  check(Array.isArray(keys)&&keys.length===3&&keys.every((v,i)=>typeof v==='string'&&(i===2?/^\d{4}-\d\d$/:/^\d{4}-\d\d-\d\d$/).test(v)));
  const value=JSON.stringify({name,goal,pet,color,keys,totals,at:now,id:hash(room+member).slice(0,20)});
  query('INSERT OR REPLACE INTO club VALUES(?,?,?,?)').run(member,room,value,now);
  return {code:room,peers:query('SELECT profile FROM club WHERE room=? AND member!=?').all(room,member).map(r=>JSON.parse(r.profile))}
 }
 if(path==='/logout'){query('DELETE FROM sessions WHERE hash=?').run(hash(token));return {}}
 if(path==='/portal'){
  check(user.customer);
  return {url:(await stripe('billing_portal/sessions',{customer:user.customer,return_url:APP_URL+'#plus'})).url}
 }
 if(path==='/erase'){
  query('DELETE FROM totals WHERE email=?').run(email);return {}
 }
 check(['/account','/checkout','/report'].includes(path),404);
 if(!user.customer&&path==='/checkout'){
  const customer=await stripe('customers',{email},'customer-'+hash(email));
  query('UPDATE users SET customer=? WHERE email=?').run(customer.id,email);user.customer=customer.id
 }
 const subs=user.customer?(await stripe('subscriptions?customer='+encodeURIComponent(user.customer)+'&status=all&limit=100')).data:[];
 const relevant=subs.filter(s=>s.items.data.some(i=>i.price.id===PRICE_ID));
 const active=relevant.some(s=>['active','trialing'].includes(s.status));
 const existing=relevant.some(s=>!['canceled','incomplete_expired'].includes(s.status));
 if(path==='/account'||path==='/checkout'){
  const price=await stripe('prices/'+encodeURIComponent(PRICE_ID));
  check(price.active&&price.recurring?.interval==='month'&&price.recurring.interval_count===1&&price.currency==='brl'&&price.unit_amount>0,503);
  if(path==='/account')return {active,existing,price:price.unit_amount,portal:!!user.customer}
 }
 if(path==='/checkout'){
  check(!existing,409);
  const open=await stripe('checkout/sessions?status=open&customer='+encodeURIComponent(user.customer));
  const pending=open.data.find(s=>s.mode==='subscription'&&s.metadata?.mimo===PRICE_ID);
  if(pending)return {url:pending.url};
  const session=await stripe('checkout/sessions',{customer:user.customer,mode:'subscription','metadata[mimo]':PRICE_ID,'line_items[0][price]':PRICE_ID,'line_items[0][quantity]':'1',success_url:APP_URL+'#plus',cancel_url:APP_URL+'#plus'},'checkout-'+hash(email+PRICE_ID+Math.floor(now/60000)));
  return {url:session.url}
 }
 check(active,403);
 const date=new Date(data.day+'T00:00:00Z');
 check(Number.isFinite(+date)&&Math.abs(now-date)<2*86400000);
 const keys=Array.from({length:28},(_,i)=>new Date(+date-(27-i)*86400000).toISOString().slice(0,10));
 const days=data.days||{};
 for(const [d,n] of Object.entries(days))check(keys.includes(d)&&Number.isInteger(n)&&n>0&&n<=1440);
 const upsert=query('INSERT INTO totals VALUES(?,?,?) ON CONFLICT(email,day) DO UPDATE SET minutes=max(minutes,excluded.minutes)');
 for(const [d,n] of Object.entries(days))upsert.run(email,d,n);
 query('DELETE FROM totals WHERE day<?').run(new Date(now-29*86400000).toISOString().slice(0,10));
 const get=query('SELECT minutes FROM totals WHERE email=? AND day=?');
 return {minutes:keys.map(d=>get.get(email,d)?.minutes||0)}
}
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json');
 try{
  check(req.headers.origin===origin,403);
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  check(req.method==='POST'&&req.headers['content-type']==='application/json');
  let body='';for await(const chunk of req){body+=chunk;check(body.length<8192,413)}
  const ip=process.env.TRUST_PROXY==='1'?req.headers['x-real-ip']||req.socket.remoteAddress:req.socket.remoteAddress;
  const result=await route(req.url,JSON.parse(body),req.headers.authorization?.replace(/^Bearer /,'')||'',ip);
  res.end(JSON.stringify(result))
 }catch(e){res.statusCode=e.status||503;res.end('{}')}
}).listen(Number(PORT))
