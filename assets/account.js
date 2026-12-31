import {SUPABASE_URL,SUPABASE_PUBLIC_KEY} from './config.js';
const root=document.querySelector('#account-app');
const e=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function start(){
 if(!root)return;
 root.innerHTML='<div class="account-panel"><p class="account-status" role="status"></p><div class="account-content"></div></div>';
 const status=root.querySelector('.account-status'), content=root.querySelector('.account-content');
 const msg=x=>status.textContent=x;
 if(!SUPABASE_URL||!SUPABASE_PUBLIC_KEY){msg('Account service is not configured. See README.md for Supabase setup.');return;}
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 const db=createClient(SUPABASE_URL,SUPABASE_PUBLIC_KEY); const view=root.dataset.view;
 const check=({data,error})=>{if(error)throw error;return data};
 const action=fn=>async ev=>{ev.preventDefault();const b=ev.submitter||ev.currentTarget;b.disabled=true;try{msg('Working…');await fn(ev);}catch(err){msg(err.message||'Request failed.');}finally{b.disabled=false;}};
 const form=(id,fn)=>content.querySelector('#'+id).addEventListener('submit',action(fn));
 const field=(name,label,type='text',value='')=>`<label>${label}<input name="${name}" type="${type}" value="${e(value)}" required ${type==='password'?'minlength="8"':''}></label>`;
 const button=t=>`<button class="btn" type="submit">${t}</button>`;
 const redirect=new URL('reset.html',location.href).href;
 if(['login','register','forgot'].includes(view)){
 const signup=view==='register', forgot=view==='forgot';
 content.innerHTML=`<h2>${signup?'Create your account':forgot?'Reset your access':'Welcome back'}</h2><p class="intro">${signup?'Start your professional learning journey.':forgot?'Enter your email to receive a reset link.':'Sign in to your learner workspace.'}</p><form id="auth">${signup?field('name','Full name'):''}${field('email','Email address','email')}${forgot?'':field('password','Password','password')}${signup?field('confirm','Confirm password','password'):''}${!signup&&!forgot?'<a class="forgot" href="forgot-password.html">Forgot password?</a>':''}${button(signup?'Create account':forgot?'Send reset link':'Sign in')}</form><p class="switch">${signup||forgot?'Already have an account? <a href="login.html">Sign in</a>':'New to TST? <a href="register.html">Create an account</a>'}</p>`;
 content.querySelectorAll('input[type=password]').forEach(input=>{const toggle=document.createElement('button');toggle.type='button';toggle.className='password-toggle';toggle.textContent='Show';toggle.onclick=()=>{input.type=input.type==='password'?'text':'password';toggle.textContent=input.type==='password'?'Show':'Hide';};input.after(toggle);});
 form('auth',async ev=>{const f=new FormData(ev.target),email=f.get('email'),password=f.get('password');if(forgot){check(await db.auth.resetPasswordForEmail(email,{redirectTo:redirect}));msg('If eligible, a reset email will be sent.');return;}if(signup){if(password!==f.get('confirm'))throw Error('Passwords do not match.');const d=check(await db.auth.signUp({email,password,options:{data:{display_name:f.get('name')},emailRedirectTo:new URL('dashboard.html',location.href).href}}));if(!d.session){msg('Check your email to confirm your account.');return;}}else check(await db.auth.signInWithPassword({email,password}));location.href='dashboard.html';});return;
 }
 const {data:{session}}=await db.auth.getSession();if(!session){content.innerHTML='<a class="btn" href="login.html">Sign in to continue</a>';return;}
 if(view==='reset'){content.innerHTML=`<form id="reset">${field('password','New password','password')}${button('Update password')}</form>`;form('reset',async ev=>{check(await db.auth.updateUser({password:new FormData(ev.target).get('password')}));msg('Password updated.');});return;}
 const profile=check(await db.from('profiles').select('*').eq('id',session.user.id).single());
 if(!profile.display_name && session.user.user_metadata?.display_name){const updated=check(await db.from('profiles').update({display_name:String(session.user.user_metadata.display_name)}).eq('id',session.user.id).select().single());profile.display_name=updated.display_name;}
 const programmes=check(await db.from('programmes').select('*').order('title'));const options=programmes.filter(x=>x.active).map(x=>`<option value="${e(x.id)}">${e(x.title)}</option>`).join('');
 const logout='<button class="btn" id="logout">Sign out</button>';
 const requests=async()=>check(await db.from('requests').select('id,user_id,programme_id,status,created_at').order('created_at',{ascending:false}));
 const title=id=>programmes.find(x=>x.id===id)?.title||id;
 const table=(heads,rows)=>`<div class="table-scroll"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
 if(view==='registration'){content.innerHTML=`<form id="request"><label>Programme<select name="programme">${options}</select></label>${button('Submit prototype request')}</form><a href="dashboard.html">My requests</a>`;const selected=new URLSearchParams(location.search).get('course');if(programmes.some(x=>x.id===selected&&x.active))content.querySelector('select').value=selected;form('request',async ev=>{check(await db.from('requests').insert({programme_id:new FormData(ev.target).get('programme')}));msg('Prototype request submitted. No official enrolment.');});return;}
 if(view==='admin'){
 if(profile.role!=='admin'){msg('Access denied: administrator role required.');return;}
 const users=check(await db.from('profiles').select('id,display_name,role'));const req=await requests();
 content.innerHTML=`${logout}<a class="btn" href="dashboard.html">Learner workspace</a><h2>Overview</h2><div class="grid"><div class="tile">${users.length} accounts</div><div class="tile">${programmes.length} programmes</div><div class="tile">${req.filter(x=>x.status==='pending').length} pending requests</div></div><h2>Accounts</h2>${table(['Name','Account ID','Role'],users.map(x=>`<tr><td>${e(x.display_name||'Unnamed')}</td><td>${e(x.id)}</td><td>${e(x.role)}</td></tr>`))}<h2>Programme management</h2>${programmes.map(x=>`<form class="edit-programme" data-id="${e(x.id)}">${field('title','Title','text',x.title)}<label>Availability<select name="active"><option value="true" ${x.active?'selected':''}>Active</option><option value="false" ${!x.active?'selected':''}>Inactive</option></select></label>${button('Save programme')}</form>`).join('')}<h2>Enrolment requests</h2>${table(['Account','Programme','Status','Action'],req.map(x=>`<tr><td>${e(x.user_id)}</td><td>${e(title(x.programme_id))}</td><td>${e(x.status)}</td><td><form class="edit-request" data-id="${e(x.id)}"><select name="status">${['pending','approved','declined'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select>${button('Save')}</form></td></tr>`))}`;
 content.querySelectorAll('.edit-programme').forEach(f=>f.addEventListener('submit',action(async ev=>{const d=new FormData(f);check(await db.from('programmes').update({title:d.get('title'),active:d.get('active')==='true'}).eq('id',f.dataset.id).select().single());msg('Programme saved.');})));
 content.querySelectorAll('.edit-request').forEach(f=>f.addEventListener('submit',action(async ev=>{check(await db.from('requests').update({status:new FormData(f).get('status')}).eq('id',f.dataset.id).select().single());location.reload();})));
 }else{
 const req=(await requests()).filter(x=>x.user_id===session.user.id), fav=check(await db.from('favourites').select('programme_id'));
 content.innerHTML=`${logout}${profile.role==='admin'?'<a class="btn" href="admin.html">Admin workspace</a>':''}<h2>My profile</h2><p>${e(session.user.email)}</p><form id="profile">${field('name','Display name','text',profile.display_name)}${button('Save profile')}</form><form id="password">${field('password','New password','password')}${button('Change password')}</form><h2>My requests</h2>${table(['Programme','Status'],req.map(x=>`<tr><td>${e(title(x.programme_id))}</td><td>${e(x.status)}</td></tr>`))}<a class="btn" href="registration.html">New request</a><h2>Saved programmes</h2><form id="fav"><select name="programme">${options}</select>${button('Save programme')}</form>${fav.map(x=>`<p>${e(title(x.programme_id))} <button class="btn remove-fav" data-id="${e(x.programme_id)}">Remove</button></p>`).join('')}`;
 form('profile',async ev=>{check(await db.from('profiles').update({display_name:new FormData(ev.target).get('name')}).eq('id',session.user.id).select().single());msg('Profile saved.');});form('password',async ev=>{check(await db.auth.updateUser({password:new FormData(ev.target).get('password')}));msg('Password updated.');});form('fav',async ev=>{check(await db.from('favourites').insert({programme_id:new FormData(ev.target).get('programme')}));location.reload();});content.querySelectorAll('.remove-fav').forEach(b=>b.addEventListener('click',action(async()=>{check(await db.from('favourites').delete().eq('programme_id',b.dataset.id));location.reload();})));
 }
 content.querySelector('#logout')?.addEventListener('click',action(async()=>{check(await db.auth.signOut());location.href='login.html';}));
}
start().catch(err=>{if(root)root.textContent=err.message||'Account service unavailable.';});
