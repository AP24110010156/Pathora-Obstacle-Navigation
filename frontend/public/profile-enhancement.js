/* PATHORA page-lifetime profile. Save to JDBC; clear only on browser refresh. */
(() => {
  'use strict';
  if (window.__pathoraJdbcProfileInstalled) return;
  window.__pathoraJdbcProfileInstalled = true;
  const icon = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  let layer, opener, avatar='', busy=false, savedId=null;
  const $ = selector => layer.querySelector(selector);
  function status(s,mode='info'){ const box=$('#px-profile-status');box.textContent=s;box.dataset.mode=mode;box.style.display=s?'block':'none'; }
  function renderAvatar(){const box=$('#px-avatar-preview');box.replaceChildren();if(avatar){const img=document.createElement('img');img.src=avatar;img.alt='Chosen profile photo';box.append(img);}else box.innerHTML=icon;}
  function reset(){avatar='';$('#px-profile-form').reset();$('#px-profile-photo').value='';renderAvatar();}
  function create(){
    layer=document.createElement('div');layer.className='px-profile-layer';layer.hidden=true;
    layer.innerHTML=`<div class="px-profile-backdrop"></div><section class="px-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="px-profile-heading">
      <header class="px-profile-heading"><span class="px-profile-icon">${icon}</span><div class="px-profile-heading-title"><h2 id="px-profile-heading">Explorer Profile</h2><p>Private database entry · Java JDBC</p></div><button type="button" class="px-profile-close" aria-label="Close profile">✕</button></header>
      <div class="px-profile-inner"><div id="px-profile-status" class="px-profile-status" role="status" aria-live="polite"></div>
      <div class="px-avatar-row"><div class="px-avatar" id="px-avatar-preview">${icon}</div><div class="px-avatar-actions"><strong>Profile picture</strong><span>Stored in the selected JDBC database</span><div class="px-avatar-buttons"><label for="px-profile-photo" class="px-secondary-button">Upload photo</label><input type="file" id="px-profile-photo" accept="image/jpeg,image/png,image/webp" hidden><button type="button" id="px-remove-photo" class="px-text-button">Remove</button></div></div></div>
      <form id="px-profile-form" autocomplete="off"><div class="px-form-group"><label for="px-full-name">Full Name <span>*</span></label><input class="px-profile-field" id="px-full-name" type="text" maxlength="100" autocomplete="off" placeholder="Your name" required></div>
      <div class="px-form-group"><label for="px-phone">Phone Number</label><input class="px-profile-field" id="px-phone" type="tel" maxlength="40" autocomplete="off" placeholder="Optional"></div>
      <div class="px-form-group"><label for="px-email">Email Address</label><input class="px-profile-field" id="px-email" type="email" maxlength="150" autocomplete="off" placeholder="Optional"></div>
      <footer class="px-profile-actions"><span class="px-hint">Saved details stay here until you refresh the page.</span><button id="px-save-profile" type="submit" class="px-primary-button">Save to Database</button></footer></form>
      <div class="px-profile-footer-note"><span class="px-db-dot"></span><span>Java JDBC · SQLite / optional MySQL</span></div></div></section>`;
    document.body.appendChild(layer);
    $('.px-profile-close').addEventListener('click',close);$('.px-profile-backdrop').addEventListener('click',close);
    $('#px-remove-photo').addEventListener('click',()=>{avatar='';renderAvatar();});
    $('#px-profile-photo').addEventListener('change',async e=>{
      const file=e.target.files?.[0];if(!file)return;
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>6000000){status('Use PNG, JPG or WEBP below 6 MB.','error');return;}
      try{const url=URL.createObjectURL(file);const photo=new Image();photo.src=url;await photo.decode();const can=document.createElement('canvas');can.width=256;can.height=256;const ctx=can.getContext('2d');if(!ctx)throw Error('Image canvas unavailable');const scale=Math.max(256/photo.naturalWidth,256/photo.naturalHeight);ctx.drawImage(photo,(256-photo.naturalWidth*scale)/2,(256-photo.naturalHeight*scale)/2,photo.naturalWidth*scale,photo.naturalHeight*scale);URL.revokeObjectURL(url);avatar=can.toDataURL('image/jpeg',.8);renderAvatar();status('Photo ready for saving.');}catch(err){status('Unable to read photo: '+err.message,'error');}
    });
    $('#px-profile-form').addEventListener('submit',async e=>{
      e.preventDefault();if(busy)return;
      const fullName=$('#px-full-name').value.trim(),phone=$('#px-phone').value.trim(),email=$('#px-email').value.trim();
      if(!fullName){status('Please enter your name.','error');return;}
      busy=true;$('#px-save-profile').disabled=true;status('Saving to Java JDBC...');
      try{
        const body=new URLSearchParams({fullName,phone,email,avatar});
        const response=await fetch(savedId ? '/api/profiles/'+savedId : '/api/profiles',{method:savedId?'PUT':'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:body.toString(),cache:'no-store'});
        const result=await response.json();if(!response.ok)throw Error(result.error||'Database error');
        savedId=result.id;status('Saved successfully. Details stay visible until refresh.','success');
      }catch(err){status(err.message||'Java backend unavailable; launch with run.bat, not file://','error');}
      finally{busy=false;$('#px-save-profile').disabled=false;}
    });
  }
  function open(button){if(!layer)create();opener=button;status('');layer.hidden=false;document.body.classList.add('px-profile-locked');$('#px-full-name').focus();}
  function close(){if(!layer)return;layer.hidden=true;document.body.classList.remove('px-profile-locked');opener?.focus?.();}
  document.addEventListener('click',e=>{const btn=e.target instanceof Element?e.target.closest('button[aria-label="User Profile"]'):null;if(!btn)return;e.preventDefault();e.stopImmediatePropagation();open(btn);},true);
  document.addEventListener('keydown',e=>{if(layer&&!layer.hidden&&e.key==='Escape')close();});
})();
