import { authenticate, body, HttpError, serve } from "../_shared/http.ts";
serve(async req => {
 const {client,user}=await authenticate(req); const input=await body(req);
 if(input.confirm!=="DELETE") throw new HttpError(400,'confirm must equal DELETE');
 // Paths are constrained to user UUID + one filename by storage policy.
 for(;;) {
 const {data:files,error}=await client.storage.from("avatars").list(user.id,{limit:100});
 if(error) throw error; if(!files?.length) break;
 const {error:removeError}=await client.storage.from("avatars").remove(files.map(file=>`${user.id}/${file.name}`));
 if(removeError) throw removeError;
 }
 const {error}=await client.auth.admin.deleteUser(user.id); if(error) throw error;
 return {deleted:true};
});
