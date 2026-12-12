import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const origin='https://example.org';
Object.assign(process.env,{APP_URL:origin+'/mimo/',SECRET:randomBytes(32).toString('hex'),STRIPE_KEY:'test',PRICE_ID:'price_test',RESEND_KEY:'test',FROM:'test',DB_PATH:':memory:',PORT:'19991'});
const real=global.fetch;
let code,active=false,token='';
global.fetch=async(url,opts)=>{
 const path=new URL(url).pathname;
 if(path==='/emails'){code=JSON.parse(opts.body).text.match(/\d{6}/)[0];return Response.json({})}
 if(path==='/v1/prices/price_test')return Response.json({active:true,currency:'brl',unit_amount:990,recurring:{interval:'month',interval_count:1}});
 if(path==='/v1/customers')return Response.json({id:'cus_test'});
 if(path==='/v1/subscriptions')return Response.json({data:[{status:active?'active':'canceled',items:{data:[{price:{id:'price_test'}}]}}]});
 if(path==='/v1/checkout/sessions')return Response.json(opts.method==='GET'?{data:[]}:{url:'https://checkout.stripe.com/test'});
 if(path==='/v1/billing_portal/sessions')return Response.json({url:'https://billing.stripe.com/test'});
 throw Error(path)
};
await import('../service/server.mjs');
const post=async(path,data={},status=200)=>{
 const r=await real('http://127.0.0.1:19991/'+path,{method:'POST',headers:{origin,authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(data)});
 assert.equal(r.status,status,path);return r.json()
};
const email='test@example.org';
await post('report',{},401);
await post('code',{email});
await post('verify',{email,code:'wrong'},401);
token=(await post('verify',{email,code})).token;
await post('verify',{email,code},401);
assert.equal((await post('account')).price,990);
await post('report',{},403);
assert.ok((await post('checkout')).url);
active=true;
await post('checkout',{},409);
const day=new Date().toISOString().slice(0,10);
await post('report',{day,days:{[day]:1441}},400);
for(const value of [25,25,10])assert.equal((await post('report',{day,days:{[day]:value}})).minutes.at(-1),25);
assert.ok((await post('portal')).url);
active=false;
await post('report',{day},403);
await post('erase');
active=true;
assert.equal((await post('report',{day})).minutes.at(-1),0);
await post('logout');
await post('account',{},401);
console.log('Plus API passed with mocked email and Stripe');
process.exit(0)
