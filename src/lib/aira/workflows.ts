export type Intent = 'messaging' | 'information' | 'ticket_booking' | 'shopping' | 'payment' | 'unsupported';
export type Stage = 'collect' | 'choose' | 'review' | 'done';
export type Slots = Record<string, string>;
export interface Task { intent: Intent; slots: Slots; stage: Stage }
export interface Reply { task: Task; response: string; missing_fields: string[]; requires_confirmation: boolean; mode: 'demo' | 'ai' }
export const emptyTask: Task = { intent: 'unsupported', slots: {}, stage: 'collect' };
export const labels: Record<Intent, string> = { messaging: 'Send a message', information: 'Ask a question', ticket_booking: 'Book a ticket', shopping: 'Shop for something', payment: 'Review a payment', unsupported: 'Let’s talk' };
export const fields: Record<Intent, { key: string; label: string; question: string; te: string; type?: string }[]> = {
 messaging: [{key:'recipient',label:'Recipient',question:'Who would you like to message? Mother, Father, or Friend?',te:'ఎవరికి సందేశం పంపాలనుకుంటున్నారు? అమ్మ, నాన్న లేదా స్నేహితుడు?'},{key:'message',label:'Message',question:'What would you like your message to say?',te:'మీ సందేశంలో ఏమి చెప్పాలనుకుంటున్నారు?'}],
 payment: [{key:'recipient',label:'Recipient',question:'Who would you like to pay?',te:'ఎవరికి చెల్లించాలనుకుంటున్నారు?'},{key:'amount',label:'Amount (₹)',question:'How much would you like to pay, in rupees?',te:'ఎన్ని రూపాయలు చెల్లించాలనుకుంటున్నారు?',type:'number'}],
 ticket_booking: [{key:'from',label:'From',question:'Where will your journey start?',te:'మీ ప్రయాణం ఎక్కడ ప్రారంభమవుతుంది?'},{key:'to',label:'To',question:'Where would you like to travel?',te:'మీరు ఎక్కడికి ప్రయాణించాలనుకుంటున్నారు?'},{key:'date',label:'Travel date',question:'What date would you like to travel? You can say tomorrow or enter YYYY-MM-DD.',te:'ఏ తేదీన ప్రయాణించాలనుకుంటున్నారు? YYYY-MM-DD రూపంలో ఇవ్వండి.',type:'date'},{key:'passengers',label:'Passengers',question:'How many passengers are travelling?',te:'ఎంతమంది ప్రయాణికులు?',type:'number'},{key:'transport',label:'Train or bus',question:'Would you prefer a train or a bus?',te:'రైలు లేదా బస్సు కావాలా?'}],
 shopping: [{key:'product',label:'Product',question:'What would you like to shop for?',te:'మీరు ఏమి కొనాలనుకుంటున్నారు?'},{key:'budget',label:'Budget (₹)',question:'What is your budget in rupees?',te:'మీ బడ్జెట్ ఎన్ని రూపాయలు?',type:'number'}], information: [], unsupported: []
};
export function classify(text: string): Intent {
 if (/\b(upi|passport|documents|explain|how|what is|bank account)\b|పాస్‌పోర్ట్|అంటే/i.test(text)) return 'information';
 if (/\b(pay|payment|transfer)\b|చెల్లి/i.test(text)) return 'payment';
 if (/\b(message|sms|text|whatsapp)\b|సందేశ/i.test(text)) return 'messaging';
 if (/\b(train|bus|ticket|travel|journey)\b|రైలు|బస్సు|టికెట్/i.test(text)) return 'ticket_booking';
 if (/\b(shop|buy|find|headphones|shopping|purchase|wireless)\b|కొన|హెడ్‌ఫోన్/i.test(text)) return 'shopping';
 return 'unsupported';
}
export function tomorrow(): string { const d = new Date(); d.setDate(d.getDate()+1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function fieldError(key: string, value: string, slots: Slots): string {
 if (!value.trim()) return 'Please fill in this detail.';
 if (['amount','budget','passengers'].includes(key) && (!Number.isFinite(Number(value)) || Number(value)<=0)) return 'Please enter a number greater than zero.';
 if (key==='passengers' && !Number.isInteger(Number(value))) return 'Please enter a whole number of passengers.';
 if (key==='date') { const d = new Date(`${value}T23:59:59`); if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(d.getTime()) || d < new Date() || d.toISOString().slice(0,10)!==value) return 'Please enter today or a future valid date.'; }
 if (key==='to' && value.trim().toLowerCase()===slots['from']?.trim().toLowerCase()) return 'Choose a destination different from your starting point.';
 if (key==='transport' && !/^(train|bus)$/i.test(value)) return 'Please choose train or bus.';
 return '';
}
export function missing(task: Task): string[] { return fields[task.intent].filter(f=>fieldError(f.key,task.slots[f.key]??'',task.slots)).map(f=>f.key); }
export function extract(text: string, intent: Intent): Slots {
 const slots: Slots = {};
 const number = text.match(/(?:₹|rs\.?\s*|rupees\s*|under\s*|budget\s*(?:of\s*)?)([\d,]+(?:\.\d+)?)/i)?.[1] ?? text.match(/\b(\d+(?:\.\d+)?)\b/)?.[1];
 if (intent==='payment') { if(number) slots['amount']=number.replaceAll(',',''); const recipient=text.match(/\bto\s+([\p{L}][\p{L}\s]*?)(?:\s+(?:of|for|₹|rs)|[.!]|$)/iu)?.[1]; if(recipient) slots['recipient']=recipient.trim(); }
 if (intent==='messaging') { const recipient=text.match(/(?:\bto\s+(?:my\s+)?)(.+?)(?:\s+(?:saying|that|with)|[:,]|$)/i)?.[1]; if(recipient) slots['recipient']=recipient.trim(); const content=text.match(/(?:saying|that|:|message reads)\s+(.+)$/i)?.[1]; if(content) slots['message']=content; }
 if (intent==='shopping') { const p=text.replace(/^(?:find|buy|shop for|i want to buy|help me find)\s+/i,'').replace(/\s+(?:under|with a budget|for ₹|budget).*$/i,'').trim(); if(p && !/^(shop for something|shopping)$/i.test(p)) slots['product']=p; if(number) slots['budget']=number.replaceAll(',',''); }
 if (intent==='ticket_booking') { const route=text.match(/\bfrom\s+(.+?)\s+to\s+(.+?)(?:\s+(?:on|tomorrow|for|with)|[.!]|$)/i); if(route?.[1] && route[2]) { slots['from']=route[1].trim(); slots['to']=route[2].trim(); } const date=text.match(/\d{4}-\d{2}-\d{2}/)?.[0]; if(date) slots['date']=date; if(/tomorrow/i.test(text)) slots['date']=tomorrow(); const passengers=text.match(/(\d+)\s*(?:passengers?|people|persons?)/i)?.[1]; if(passengers) slots['passengers']=passengers; if(/\btrain\b/i.test(text)) slots['transport']='train'; if(/\bbus\b/i.test(text)) slots['transport']='bus'; }
 return slots;
}
export function information(text: string): string {
 if (/passport|పాస్‌పోర్ట్/i.test(text)) return 'To apply for an Indian passport:\n\n1. Register at the official Passport Seva website (passportindia.gov.in).\n2. Complete the application and pay the official fee.\n3. Book an appointment at a Passport Seva Kendra.\n4. Bring your original identity, address, and date-of-birth documents.\n5. Complete verification as directed.\n\nRequirements and fees can change. Check the official website before applying. This is general guidance, not a live search.\n\nWould you like help understanding the documents?';
 if (/upi|చెల్లి/i.test(text)) return 'UPI lets you send money between Indian bank accounts using a payment app.\n\n1. Check the recipient’s name and UPI address.\n2. Check the amount carefully.\n3. Authorize only inside your trusted payment app.\n\nNever share your UPI PIN or OTP. You do not need to enter a PIN to receive money. Aira does not make real payments.\n\nWould you like to review a sample payment?';
 if (/document|bank account/i.test(text)) return 'For an Indian bank account, banks commonly ask for:\n\n1. An accepted identity and address document, such as Aadhaar or a passport.\n2. PAN, or Form 60 if applicable.\n3. A recent photo and the completed application.\n\nRequirements vary by bank. Confirm with your chosen bank before visiting. Never share account passwords or OTPs here.\n\nWould you like more help?';
 if (/train|ticket/i.test(text)) return 'To book a train ticket:\n\n1. Choose your starting station, destination, and travel date.\n2. Compare trains and classes on the official IRCTC service.\n3. Add passenger details and review your journey.\n4. Pay securely on the official service.\n\nAira can guide you through a sample booking, but cannot reserve a real seat. Would you like to try?';
 return 'I have sample guidance about passports, UPI, bank-account documents, and train tickets. I haven’t searched the internet. Try asking about one of these topics, or check an official source for your question.';
}
export function advance(task: Task, language='en-IN'): Reply {
 const missing_fields=missing(task); const te=language==='te-IN';
 const stage: Stage=missing_fields.length ? 'collect' : ['ticket_booking','shopping'].includes(task.intent) && !task.slots['selection'] ? 'choose' : task.intent==='information' ? 'done' : 'review';
 const question=fields[task.intent].find(f=>f.key===missing_fields[0]);
 const response=question ? (te?question.te:question.question) : stage==='choose' ? (te?'ఇవి నమూనా ఎంపికలు. ఒకదాన్ని ఎంచుకోండి.':'Here are some sample options. Which one would you like?') : (te?'వివరాలను సమీక్షించి నిర్ధారించండి. ఇది నమూనా మాత్రమే.':'Please review the details below. Nothing happens until you confirm. This is a demo only.');
 return {task:{...task,stage},response,missing_fields,requires_confirmation:stage==='review',mode:'demo'};
}
export function respond(text: string, previous: Task=emptyTask, language='en-IN', aiSlots: Slots={}, aiIntent?: Intent): Reply {
 if (/\b(pin|otp|password|cvv|security code)\b/i.test(text)) return {task:previous,response:'For your safety, don’t share PINs, OTPs, banking passwords, or card security codes. Please continue with only the recipient and amount.',missing_fields:missing(previous),requires_confirmation:false,mode:'demo'};
 if (/^(cancel|stop|never mind)$/i.test(text.trim())) return {task:emptyTask,response:language==='te-IN'?'రద్దు చేయబడింది. ఏ చర్య జరగలేదు.':'Cancelled. No action was taken. What else can I help you with?',missing_fields:[],requires_confirmation:false,mode:'demo'};
 const classified=aiIntent ?? classify(text); const ongoing=previous.intent!=='unsupported' && previous.stage!=='done';
 const intent=classified!=='unsupported' ? classified : ongoing ? previous.intent : 'unsupported';
 if(intent==='unsupported') return {task:emptyTask,response:'I can help with messages, everyday questions, train or bus tickets, shopping, and payment reviews. Which would you like help with?',missing_fields:[],requires_confirmation:false,mode:'demo'};
 if(intent==='information') return {task:{intent,slots:{question:text},stage:'done'},response:information(text),missing_fields:[],requires_confirmation:false,mode:'demo'};
 const same=ongoing && previous.intent===intent; const slots={...(same?previous.slots:{}),...extract(text,intent),...aiSlots};
 const key=same?missing(previous)[0]:undefined;
 if(key && classified==='unsupported' && !aiIntent) { let value=text.trim(); if(['amount','budget','passengers'].includes(key)) value=value.replace(/[^\d.]/g,''); if(key==='date' && /tomorrow/i.test(value)) value=tomorrow(); if(key==='transport') value=/bus|బస్సు/i.test(value)?'bus':/train|రైలు/i.test(value)?'train':value; slots[key]=value; }
 delete slots['selection'];
 return advance({intent,slots,stage:'collect'},language);
}
export interface Option { id:string; name:string; price:number; description:string; icon:'train'|'bus'|'headphones'|'bag' }
export function options(task:Task): Option[] {
 if(task.intent==='ticket_booking') return [{id:'t1',name:task.slots['transport']==='bus'?'Express AC Bus':'Intercity Express',price:450,description:'06:30 → 12:00 · 5h 30m · Sample seats available',icon:task.slots['transport']==='bus'?'bus':'train'},{id:'t2',name:task.slots['transport']==='bus'?'Comfort Sleeper Bus':'Superfast Express',price:680,description:'14:00 → 19:00 · 5h · Sample seats available',icon:task.slots['transport']==='bus'?'bus':'train'}];
 const headphone=/headphone|wireless|earphone|హెడ్/i.test(task.slots['product']??'');
 return (headphone?[{id:'s1',name:'Everyday Wireless Headphones',price:799,description:'Over-ear comfort · Bluetooth · 20-hour sample battery',icon:'headphones' as const},{id:'s2',name:'AirBeat Wireless Headphones',price:1499,description:'Lightweight · Foldable · 30-hour sample battery',icon:'headphones' as const}]:[{id:'s1',name:`Everyday ${task.slots['product']??'product'}`,price:Math.max(1,Math.floor(Number(task.slots['budget'])*.6)),description:'Everyday option · Sample product, not live inventory',icon:'bag' as const},{id:'s2',name:`Premium ${task.slots['product']??'product'}`,price:Math.max(1,Math.floor(Number(task.slots['budget'])*.9)),description:'Premium option · Sample product, not live inventory',icon:'bag' as const}]).filter(o=>o.price<=Number(task.slots['budget']));
}
export function confirmTask(task:Task):Task {
 if(task.stage!=='review' || missing(task).length || (['shopping','ticket_booking'].includes(task.intent) && !options(task).some(o=>o.id===task.slots['selection']))) throw new Error('Please finish and review the details before confirming.');
 return {...task,stage:'done'};
}
