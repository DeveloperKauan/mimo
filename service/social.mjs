import {randomBytes} from 'node:crypto';
export function social(db,hash,check,clock=Date.now){
 db.exec(`
 CREATE TABLE IF NOT EXISTS people(uid TEXT PRIMARY KEY,card TEXT,seen INTEGER,live INTEGER);
 CREATE TABLE IF NOT EXISTS groupset(gid TEXT PRIMARY KEY,title TEXT,owner TEXT);
 CREATE TABLE IF NOT EXISTS membership(gid TEXT,uid TEXT,PRIMARY KEY(gid,uid));
 CREATE TABLE IF NOT EXISTS contact(a TEXT,b TEXT,PRIMARY KEY(a,b));
 CREATE TABLE IF NOT EXISTS invites(digest TEXT PRIMARY KEY,issuer TEXT,gid TEXT,until INTEGER);
 CREATE TABLE IF NOT EXISTS minutes(uid TEXT,day TEXT,ms INTEGER,PRIMARY KEY(uid,day));
 CREATE INDEX IF NOT EXISTS memberships_by_user ON membership(uid);
 CREATE INDEX IF NOT EXISTS contact_by_b ON contact(b);`);
 const sql=s=>db.prepare(s),random=()=>randomBytes(18).toString('hex');
 const zone=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
 return (email,data)=>{
  const {op,gid,profile,code,target}=data,uid=hash('social:'+email),now=clock();
  const today=zone.format(now),d=new Date(today+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  const week=zone.format(d),month=today.slice(0,7)+'-01';
  const user=()=>sql('SELECT * FROM people WHERE uid=?').get(uid);
  const groups=()=>sql('SELECT g.gid,g.title,g.owner=? as owner FROM groupset g JOIN membership m USING(gid) WHERE m.uid=?').all(uid,uid);
  const friends=()=>sql('SELECT b as uid FROM contact WHERE a=? UNION SELECT a as uid FROM contact WHERE b=?').all(uid,uid);
  const member=(id,u=uid)=>sql('SELECT 1 FROM membership WHERE uid=? AND gid=?').get(u,id);
  const owner=id=>sql('SELECT 1 FROM groupset WHERE owner=? AND gid=?').get(uid,id);
  const idFor=(u,scope)=>hash(uid+':'+scope+':'+u).slice(0,32);
  sql('DELETE FROM invites WHERE until<=?').run(now);
  sql('DELETE FROM minutes WHERE day<?').run(zone.format(now-35*86400000));
  if(op==='info')return {groups:groups(),enrolled:!!user()};
  if(op==='enroll'||op==='profile'){
   check(profile&&typeof profile==='object');
   const {name,goal,color,pet}=profile;
   check(typeof name==='string'&&name.trim()&&name.length<=22&&typeof goal==='string'&&goal.length<=56);
   check(Number.isInteger(pet)&&pet>=0&&pet<32&&Number.isInteger(color)&&color>=0&&color<6);
   sql('INSERT INTO people VALUES(?,?,0,0) ON CONFLICT(uid) DO UPDATE SET card=excluded.card').run(uid,JSON.stringify({name,goal,color,pet}));
   return {}
  }
  const me=user();check(me,403);
  if(op==='erase'){
   db.exec('BEGIN IMMEDIATE');
   try{
    sql('DELETE FROM membership WHERE uid=? OR gid IN (SELECT gid FROM groupset WHERE owner=?)').run(uid,uid);
    for(const s of ['groupset WHERE owner=?','invites WHERE issuer=?','people WHERE uid=?','minutes WHERE uid=?'])sql('DELETE FROM '+s).run(uid);
    sql('DELETE FROM contact WHERE a=? OR b=?').run(uid,uid);
    db.exec('COMMIT');return {}
   }catch(e){db.exec('ROLLBACK');throw e}
  }
  if(op==='pulse'){
   check(typeof data.live==='boolean');
   const gap=now-me.seen;
   if(me.live&&gap>0&&gap<=90000){
    const ms=zone.format(me.seen)===today?gap:now-Date.parse(today+'T00:00:00-03:00');
    sql('INSERT INTO minutes VALUES(?,?,?) ON CONFLICT(uid,day) DO UPDATE SET ms=ms+excluded.ms').run(uid,today,ms);
   }
   sql('UPDATE people SET live=?,seen=? WHERE uid=?').run(+data.live,now,uid);
   return {}
  }
  if(op==='create'){
   check(groups().length<20&&typeof data.title==='string'&&data.title.trim()&&data.title.length<=32);
   const g=random();sql('INSERT INTO groupset VALUES(?,?,?)').run(g,data.title.trim(),uid);
   sql('INSERT INTO membership VALUES(?,?)').run(g,uid);return {gid:g}
  }
  check(typeof gid==='string'&&/^(friends|[0-9a-f]{36})$/.test(gid)||op==='join');
  if(op==='invite'){
   check(gid==='friends'||owner(gid),403);
   const token=random();
   sql('DELETE FROM invites WHERE issuer=? AND gid=?').run(uid,gid);
   sql('INSERT INTO invites VALUES(?,?,?,?)').run(hash(token),uid,gid,now+86400000);
   return {code:token}
  }
  if(op==='revoke'){
   sql('DELETE FROM invites WHERE issuer=? AND gid=?').run(uid,gid);return {}
  }
  if(op==='join'){
   check(typeof code==='string'&&/^[0-9a-f]{36}$/.test(code));
   const entry=sql('SELECT * FROM invites WHERE digest=?').get(hash(code));
   check(entry&&entry.issuer!==uid,403);
   const g=entry.gid;
   if(g==='friends'){
    const [a,b]=[uid,entry.issuer].sort();
    check(friends().length<100&&sql('SELECT count(*) n FROM contact WHERE a=? OR b=?').get(entry.issuer,entry.issuer).n<100,409);
    sql('INSERT OR IGNORE INTO contact VALUES(?,?)').run(a,b)
   }else{
    check(member(g,entry.issuer)&&!member(g)&&groups().length<20&&sql('SELECT count(*) n FROM membership WHERE gid=?').get(g).n<50,409);
    sql('INSERT INTO membership VALUES(?,?)').run(g,uid)
   }
   sql('DELETE FROM invites WHERE digest=?').run(hash(code));return {gid:g}
  }
  check(gid==='friends'||member(gid),403);
  if(op==='leave'){
   check(gid!=='friends');
   if(owner(gid)){
    sql('DELETE FROM invites WHERE gid=?').run(gid);
    sql('DELETE FROM membership WHERE gid=?').run(gid);
    sql('DELETE FROM groupset WHERE gid=?').run(gid);
   }else sql('DELETE FROM membership WHERE gid=? AND uid=?').run(gid,uid);
   return {}
  }
  const rows=gid==='friends'?friends():sql('SELECT uid FROM membership WHERE gid=? AND uid<>?').all(gid,uid);
  if(op==='remove'){
   const u=rows.find(r=>idFor(r.uid,gid)===target)?.uid;check(u,403);
   if(gid==='friends')sql('DELETE FROM contact WHERE a=? AND b=?').run(...[uid,u].sort());
   else{check(owner(gid),403);sql('DELETE FROM membership WHERE uid=? AND gid=?').run(u,gid)}
   return {}
  }
  check(op==='rank');
  const get=sql('SELECT * FROM people WHERE uid=?');
  const stats=sql('SELECT day,ms FROM minutes WHERE uid=? AND day>=?');
  return {rows:[{uid},...rows].map(({uid:u})=>{
   const p=get.get(u),days=stats.all(u,week<month?week:month);
   const totals=[today,week,month].map(key=>Math.floor(days.reduce((n,r)=>n+(r.day>=key?r.ms:0),0)/60000));
   return {...JSON.parse(p.card),id:idFor(u,gid),mine:u===uid,live:!!p.live&&now-p.seen<90000,totals}
  })}
 }
}
