import {createFileRoute} from '@tanstack/react-router';
import {Assistant} from '@/components/aira/assistant';
export const Route=createFileRoute('/')({
 head:()=>({meta:[{title:'Aira — Speak naturally. Get everyday things done.'},{name:'description',content:'A friendly voice-first assistant for messages, everyday questions, tickets, shopping and safe payment reviews. Try all five guided demos without a login.'},{property:'og:title',content:'Aira — Your everyday companion'},{property:'og:description',content:'Speak or type, in your own time. Aira guides you through everyday tasks with safe, clearly labelled demos.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Assistant,
});
