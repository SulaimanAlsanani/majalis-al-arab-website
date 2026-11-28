/* Local illustrative fallback assets. Not photographs of actual dishes.
 * Existing illustrative dish photographs from the Majalis preview are mapped only when dish names match; they are not verified photos of actual served meals.
 */
(function(root){
'use strict';
const photos=Object.freeze({"3":"../assets/odoo-preview/img/dish-02.webp","8":"../assets/odoo-preview/img/dish-01.webp"});
const symbols=['🍚','🍗','🍢','🍕','🍔','🥗','🍳','🍰','🥤','☕','🍽️','🎁'];
const tones=['#D9A45D','#C57D47','#A76C4D','#D5A45E','#BD8353','#759361','#D7AC60','#B98079','#D4A65A','#94715B','#A68A60','#A77D48'];
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
const illustration=(id,name,categoryIndex)=>{
 const group=Number.isInteger(categoryIndex)&&categoryIndex>=0&&categoryIndex<symbols.length?categoryIndex:0;
 const tone=tones[group], symbol=symbols[group], label=esc(name);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><rect width="640" height="480" fill="#fafafa"/><ellipse cx="320" cy="356" rx="155" ry="16" fill="#17272a" opacity=".08"/><circle cx="320" cy="213" r="146" fill="#fff" stroke="'+tone+'" stroke-width="3"/><circle cx="320" cy="213" r="125" fill="#f5f5f3" stroke="#e2e3df" stroke-width="2"/><text x="320" y="251" font-size="105" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+symbol+'</text><text x="320" y="395" text-anchor="middle" direction="rtl" font-family="Arial,sans-serif" font-weight="700" font-size="23" fill="#17272a">'+label+'</text><text x="320" y="430" text-anchor="middle" direction="rtl" font-family="Arial,sans-serif" font-size="16" fill="#66716f">رسم توضيحي · '+Number(id)+'</text></svg>';
 return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
};
root.MajalisProductArt=Object.freeze({photos,illustration});
})(typeof window==='undefined'?globalThis:window);
