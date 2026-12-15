import worker from './clinic-intake.js';
const env = { CLINIC_EMAIL:'nagaraesthetic@gmail.com', EMAIL_API_KEY:'k', ALLOW_ORIGIN:'*' };
const calls=[];
globalThis.fetch = async (u,o)=>{ calls.push({url:u, body:JSON.parse(o.body)}); return new Response('{"id":"x"}',{status:200}); };
const req = (b,m='POST')=>new Request('https://w.dev/intake',{method:m,headers:{'content-type':'application/json'},body:m==='POST'?JSON.stringify(b):undefined});
let r = await worker.fetch(req({name:'تجربة — تجاهل',phone:'+20 1012345678',track:'استشارة'}),env);
console.log('OK case', r.status, await r.text(), '| mails:',calls.length, calls[0]?.body.to, calls[0]?.body.from);
// mail failure
globalThis.fetch = async ()=>new Response('{"message":"nope"}',{status:403});
r = await worker.fetch(req({name:'تجربة — تجاهل',phone:'+20 1012345678'}),env);
console.log('MAIL FAIL case', r.status, await r.text());
// no mail config -> still ok? (no email configured means we cannot promise delivery)
delete env.CLINIC_EMAIL;
r = await worker.fetch(req({name:'تجربة — تجاهل',phone:'+20 1012345678'}),env);
console.log('NO MAIL CONFIG case', r.status, await r.text());
// validation
r = await worker.fetch(req({name:'x',phone:'12'}),env); console.log('BAD case', r.status, await r.text());
r = await worker.fetch(req({},'OPTIONS')); console.log('OPTIONS', r.status, r.headers.get('access-control-allow-origin'));
