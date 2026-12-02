import type { SiteContent } from './content';

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

function scriptJson(value: string): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export function renderSite(content: SiteContent, entityName: string, imageUrls: string[], apiBase: string, siteId: string): string {
  const hero = imageUrls[0]
    ? `<img class="hero-image" src="${escapeHtml(imageUrls[0])}" alt="${escapeHtml(content.title)}" />`
    : '';
  const highlights = content.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const scheduleRows = content.schedule.map(({ label, detail }) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(detail)}</td></tr>`).join('');
  const phone = content.contactPhone ? `<p>Phone: ${escapeHtml(content.contactPhone)}</p>` : '';
  const email = content.contactEmail ? `<p>Email: <a href="mailto:${escapeHtml(content.contactEmail)}">${escapeHtml(content.contactEmail)}</a></p>` : '';
  const safeApi = scriptJson(apiBase.replace(/\/$/, ''));
  const safeId = scriptJson(siteId);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(content.title)}</title>
<style>
:root{font-family:Inter,system-ui,sans-serif;color:#17212b;background:#f7f8f5}*{box-sizing:border-box}body{margin:0}header,main,footer{max-width:960px;margin:auto;padding:28px 22px}.hero{background:#123c34;color:white;text-align:center;padding:60px 22px}.hero h1{font-size:clamp(2rem,6vw,4rem);margin:.3em 0}.hero p{font-size:1.2rem}.hero-image{max-width:100%;max-height:340px;object-fit:cover;border-radius:18px;margin:24px auto}section{padding:24px 0}h2{color:#175e4a}.trap{position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden}ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;padding:0;list-style:none}li{background:white;padding:18px;border-radius:12px}table{width:100%;border-collapse:collapse;background:white}th,td{text-align:left;padding:14px;border-bottom:1px solid #e4e9e4}form{display:grid;gap:12px;max-width:560px}input,textarea,button{font:inherit;padding:12px;border:1px solid #bdc9c0;border-radius:8px}button{background:#147b5d;color:white;border:0;cursor:pointer}.notice{min-height:1.5em}footer{border-top:1px solid #dce4dd;color:#526158}
</style></head><body><header class="hero">${hero}<h1>${escapeHtml(content.title)}</h1><p>${escapeHtml(content.tagline)}</p></header>
<main><section><h2>About</h2><p>${escapeHtml(content.about)}</p></section><section><h2>Highlights</h2><ul>${highlights}</ul></section>
<section><h2>Schedule</h2><table><tbody>${scheduleRows}</tbody></table></section>
<section><h2>${escapeHtml(content.ctaText)}</h2><p>Register your interest as a ${escapeHtml(entityName)}.</p>
<form id="registration"><label>Name<input name="name" required maxlength="100" autocomplete="name"></label><label>How can we help?<textarea name="info" maxlength="500" rows="4"></textarea></label><label class="trap" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label><button type="submit">Send registration</button><p class="notice" role="status"></p></form></section>
<section><h2>Contact</h2>${phone}${email}</section></main><footer>${escapeHtml(content.title)}</footer>
<script>
const API=${safeApi};const SITE=${safeId};
document.getElementById('registration').addEventListener('submit',async(event)=>{event.preventDefault();const form=event.currentTarget;const data=new FormData(form);const notice=form.querySelector('.notice');try{const result=await fetch(API+'/public/sites/'+encodeURIComponent(SITE)+'/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:data.get('name'),info:data.get('info'),website:data.get('website')})});if(!result.ok)throw new Error('Please try again later.');form.reset();notice.textContent='Thank you. Your registration has been received.'}catch{notice.textContent='We could not send your registration. Please try again.'}});
</script></body></html>`;
}
