'use strict';
const products = [{id:'bread',name:'Handmade breads'},{id:'pastry',name:'Pastries'},{id:'cake',name:'Cakes'}];
const keys = {favorites:'northstar.favorites',request:'northstar.request'};
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); } catch { const status=document.querySelector('#storage-note'); if(status) status.textContent='Browser storage is unavailable; changes may not persist.'; } }
let favorites=read(keys.favorites,[]);
if(!Array.isArray(favorites)) favorites=[];
favorites=favorites.filter(id=>products.some(p=>p.id===id));
function renderFavorites() {
 const list=document.querySelector('#favorites'); if(!list) return;
 list.textContent=favorites.length ? products.filter(p=>favorites.includes(p.id)).map(p=>p.name).join(', ') : 'No favorites yet';
 document.querySelector('#favorite-count').textContent=String(favorites.length);
 document.querySelectorAll('[data-favorite]').forEach(button=>{const selected=favorites.includes(button.dataset.favorite);button.setAttribute('aria-pressed',String(selected));button.textContent=selected?'Remove favorite':'Save favorite';});
}
function toggleFavorite(id) { favorites=favorites.includes(id)?favorites.filter(item=>item!==id):[...favorites,id];save(keys.favorites,favorites);renderFavorites(); }
function setupFavorites() {
 const choices=document.querySelector('#favorite-choices'); if(!choices) return;
 products.forEach(product=>{const row=document.createElement('div');row.className='favorite-row';const label=document.createElement('span');label.textContent=product.name;const button=document.createElement('button');button.type='button';button.dataset.favorite=product.id;button.setAttribute('aria-label','Toggle favorite: '+product.name);button.addEventListener('click',()=>toggleFavorite(product.id));row.append(label,button);choices.append(row);});renderFavorites();
}
const rules={name:field=>field.value.trim().length<2?'Enter your name (at least 2 characters).':'',email:field=>!field.value.trim()||field.validity.typeMismatch||!/^\S+@\S+\.\S+$/.test(field.value.trim())?'Enter a valid email address.':'',request:field=>!field.value?'Choose a request type.':'',details:field=>field.value.trim().length<10||field.value.length>1000?'Enter 10 to 1,000 characters describing your request.':''};
function validateField(field) { const message=rules[field.id](field);document.querySelector('#'+field.id+'-error').textContent=message;field.setAttribute('aria-invalid',String(Boolean(message)));return !message; }
function setupForm() {
 const form=document.querySelector('form');if(!form)return;form.noValidate=true;
 const request=document.querySelector('#request');const remembered=read(keys.request,'');if(['preorder','question'].includes(remembered))request.value=remembered;
 request.addEventListener('change',()=>save(keys.request,request.value));
 const summary=document.querySelector('#saved-items');summary.textContent=favorites.length?products.filter(p=>favorites.includes(p.id)).map(p=>p.name).join(', '):'No favorites saved';
 Object.keys(rules).forEach(id=>{const field=document.getElementById(id);const error=document.createElement('span');error.id=id+'-error';error.className='field-error';error.setAttribute('aria-live','polite');field.after(error);field.setAttribute('aria-describedby',error.id);field.addEventListener('input',()=>{if(field.getAttribute('aria-invalid')==='true')validateField(field);document.querySelector('#form-status').textContent='';});});
 form.addEventListener('submit',event=>{event.preventDefault();const invalid=Object.keys(rules).map(id=>document.getElementById(id)).filter(field=>!validateField(field));const status=document.querySelector('#form-status');if(invalid.length){status.textContent='Please correct the highlighted fields.';invalid[0].focus();}else{status.textContent='Your request is valid. This practice site does not send orders.';}});
}
setupFavorites();setupForm();
