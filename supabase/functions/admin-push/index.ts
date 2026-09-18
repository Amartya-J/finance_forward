import { authenticate, body, env, HttpError, serve } from "../_shared/http.ts";
serve(async req => {
 const {client,user}=await authenticate(req);
 const {data:profile,error:roleError}=await client.from('profiles').select('role').eq('id',user.id).single();
 if(roleError || profile?.role!=='admin') throw new HttpError(403,'Admin required');
 const input=await body(req);
 if(typeof input.title!=='string' || !input.title.trim() || input.title.length>120 || typeof input.body!=='string' || !input.body.trim() || input.body.length>2000 || (input.city!==undefined && (typeof input.city!=='string' || input.city.length>100))) throw new HttpError(400,'Invalid title, body or city');
 let query=client.from('profiles').select('id,push_token,notification_preferences',{count:'exact'}).order('id').limit(1000);
 if(input.city) query=query.eq('city',input.city);
 const {data:users,error,count}=await query;
 if(error) throw error;
 if((count??0)>1000) throw new HttpError(409,'Audience exceeds 1000; narrow by city or deploy a queued worker');
 const recipients=users??[];
 if(recipients.length){const {error:insertError}=await client.from('notifications').insert(recipients.map(p=>({user_id:p.id,title:input.title,body:input.body,type:'announcement'})));if(insertError) throw insertError;}
 const tokens=[...new Set(recipients.filter(p=>p.notification_preferences?.push===true && /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$/.test(p.push_token??'')).map(p=>p.push_token as string))];
 const results: unknown[]=[]; let failedBatches=0;
 for(let i=0;i<tokens.length;i+=100){
 try {
 const headers: Record<string,string>={'Content-Type':'application/json'};
 if(Deno.env.get('EXPO_ACCESS_TOKEN')) headers.Authorization=`Bearer ${env('EXPO_ACCESS_TOKEN')}`;
 const response=await fetch('https://exp.host/--/api/v2/push/send',{method:'POST',headers,body:JSON.stringify(tokens.slice(i,i+100).map(to=>({to,title:input.title,body:input.body,sound:'default'}))),signal:AbortSignal.timeout(15000)});
 if(!response.ok){failedBatches++; results.push({batch:i/100,status:response.status});} else results.push(await response.json());
 }catch {failedBatches++;results.push({batch:i/100,error:'transport failure'});}
 }
 const {error:auditError}=await client.from('push_dispatches').insert({admin_id:user.id,title:input.title,body:input.body,city:input.city??null,recipient_count:recipients.length,results});
 return {notificationsCreated:recipients.length,pushAttempted:tokens.length,failedBatches,auditSaved:!auditError};
});
