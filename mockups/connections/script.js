const connect = document.querySelector('#connect');
const detail = document.querySelector('#detail');
const choices = {
  new: ['A new or available number', 'Continue with Meta to create or select a business account and register a number you can verify.', 'Meta guides the signup in its own window. This is a design preview; no connection is made.'],
  business: ['Use your WhatsApp Business app', 'Meta may let eligible businesses use the same number in the Business app and on the API. Availability and requirements vary.', 'Check eligibility during Meta’s signup. Do not remove your app or change your number based on this preview.'],
  existing: ['Already using the WhatsApp API', 'Use Meta’s signup to share an eligible existing business account, or check the requirements for moving from your current provider.', 'Access and migration depend on your current provider, account and Meta’s rules.'],
  personal: ['Personal WhatsApp or a third-party service', 'The official API is for business messaging. A personal WhatsApp number may need to be moved to an eligible business setup; keeping the personal app is not promised.', 'Third-party QR-linked tools may be unofficial and carry account and privacy risks. We have not selected or integrated a WAPI provider.']
};
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => connect.showModal()));
document.querySelectorAll('.close').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => { const [title,copy,note] = choices[button.dataset.choice]; connect.close(); document.querySelector('#detail-title').textContent=title; document.querySelector('#detail-copy').textContent=copy; document.querySelector('#detail-note').textContent=note; document.querySelector('#back').hidden=false; detail.showModal(); }));
document.querySelectorAll('[data-details]').forEach(button => button.addEventListener('click', () => { document.querySelector('#detail-title').textContent=button.dataset.details; document.querySelector('#detail-copy').textContent='Example account details would show connection status, phone number and available actions here.'; document.querySelector('#detail-note').textContent='This is fictional data. No account is connected.'; document.querySelector('#back').hidden=true; detail.showModal(); }));
document.querySelector('#back').addEventListener('click',()=>{detail.close();connect.showModal();});
document.querySelector('#done').addEventListener('click',()=>detail.close());
document.querySelector('#toggle').addEventListener('click',event=>{const empty=document.querySelector('#empty');empty.hidden=!empty.hidden;document.querySelector('#accounts').hidden=!empty.hidden;event.currentTarget.textContent=empty.hidden?'Show empty state':'Show example numbers';});
