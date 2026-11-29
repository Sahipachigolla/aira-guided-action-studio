import {useEffect,useRef,useState} from 'react';
interface SpeechResult {isFinal:boolean; 0:{transcript:string}}
interface SpeechEvent {resultIndex:number;results:{length:number;[index:number]:SpeechResult}}
interface Recognition {lang:string;continuous:boolean;interimResults:boolean;onresult:((e:SpeechEvent)=>void)|null;onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void;abort:()=>void}
type SpeechWindow=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
export function useVoice(language:string,onText:(text:string)=>void){
 const [listening,setListening]=useState(false);const [error,setError]=useState('');const current=useRef<Recognition|null>(null);const update=useRef(onText);update.current=onText;
 useEffect(()=>()=>{current.current?.abort();},[]);
 useEffect(()=>{current.current?.stop();},[language]);
 function toggle(){
 if(listening){current.current?.stop();return;}
 const speechWindow=window as SpeechWindow;const Constructor=speechWindow.SpeechRecognition??speechWindow.webkitSpeechRecognition;
 if(!Constructor){setError('Voice input is not available in this browser. You can still type your message below.');return;}
 setError('');const recognition=new Constructor();current.current=recognition;recognition.lang=language;recognition.continuous=false;recognition.interimResults=true;
 recognition.onresult=(e)=>{let text='';for(let i=0;i<e.results.length;i++){text+=e.results[i]?.[0].transcript??'';}update.current(text);};
 recognition.onerror=(e)=>{setListening(false);setError(e.error==='not-allowed' || e.error==='service-not-allowed'?'Microphone access was denied. Allow it in your browser settings, or type your message.':e.error==='no-speech'?'I didn’t hear anything. Try again, or type your message.':e.error==='language-not-supported'?'Your browser does not support voice input in this language. Please use text.':e.error==='aborted'?'':'Voice input couldn’t connect. Please try again or use text.');};
 recognition.onend=()=>setListening(false);
 try{recognition.start();setListening(true);}catch{setError('The microphone couldn’t start. Please try again or type your message.');}
 }
 return {listening,error,toggle};
}
