const API_BASE = 'http://localhost:3000';
const CART_KEY = 'flowpay_cart';
const CURRENT_ORDER_KEY = 'flowpay_current_order';
function getCart(){ try{return JSON.parse(localStorage.getItem(CART_KEY))||[];}catch{return [];} }
function saveCart(cart){localStorage.setItem(CART_KEY,JSON.stringify(cart));updateCartCount();}
function updateCartCount(){const count=getCart().reduce((sum,item)=>sum+item.quantity,0);document.querySelectorAll('#cart-count').forEach(el=>el.textContent=count);}
function money(value){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(value)||0);}
function cartTotal(cart=getCart()){return cart.reduce((sum,item)=>sum+item.price*item.quantity,0);}
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function makeId(prefix){return prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7).toUpperCase();}
async function api(path,options={}){const response=await fetch(API_BASE+path,{headers:{'Content-Type':'application/json',...(options.headers||{})},...options});if(!response.ok)throw new Error(`API error (${response.status}). Is JSON Server running?`);if(response.status===204)return null;return response.json();}
function currentOrderId(){return localStorage.getItem(CURRENT_ORDER_KEY);}
document.addEventListener('DOMContentLoaded',updateCartCount);

function getCurrentUser(){try{return JSON.parse(localStorage.getItem('flowpay_user'))||null;}catch{return null;}}
document.addEventListener('DOMContentLoaded',()=>{const link=document.getElementById('account-link');const user=getCurrentUser();if(link&&user){link.textContent='Hi, '+(user.name.split(' ')[0]||'Account');link.title='Signed in as '+user.email;}});

function formatDateTime(value){const date=new Date(value);if(Number.isNaN(date.getTime()))return 'Date unavailable';return new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(date)+' IST';}
