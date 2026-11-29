import {describe,it,expect} from 'vitest';
import {respond,advance,confirmTask,missing,options,emptyTask,tomorrow} from './workflows';
describe('Aira safe workflows',()=>{
 it('prepares the supplied message to Mother without repeated questions',()=>{const r=respond("Send a message to my mother saying I'll reach home late.");expect(r.task.slots['recipient']).toBe('mother');expect(r.task.slots['message']).toBe("I'll reach home late.");expect(r.task.stage).toBe('review');expect(r.requires_confirmation).toBe(true);});
 it('requires explicit review before any simulated completion',()=>{expect(()=>confirmTask({...emptyTask,intent:'payment',slots:{recipient:'Ravi',amount:'500'}})).toThrow();const r=respond('I want to pay ₹500 to Ravi');expect(r.task.stage).toBe('review');expect(confirmTask(r.task).stage).toBe('done');});
 it('does not retain secret values',()=>{const r=respond('My UPI PIN is 123456');expect(JSON.stringify(r.task)).not.toContain('123456');expect(r.requires_confirmation).toBe(false);});
 it('collects missing ticket data and validates dates',()=>{let r=respond('Book a train ticket from Hyderabad to Vijayawada');expect(r.missing_fields[0]).toBe('date');r=respond('tomorrow',r.task);expect(r.task.slots['date']).toBe(tomorrow());r=respond('2',r.task);expect(r.task.stage).toBe('choose');expect(options(r.task)[0]?.price).toBe(450);expect(missing({...r.task,slots:{...r.task.slots,date:'2020-01-01'}})).toContain('date');});
 it('only permits a displayed option to be confirmed',()=>{const r=advance({intent:'shopping',stage:'collect',slots:{product:'headphones',budget:'1000',selection:'fake'}});expect(()=>confirmTask(r.task)).toThrow();});
 it('limits sample shopping to the budget',()=>{const r=respond('Find wireless headphones under ₹1000');expect(options(r.task).map(o=>o.price)).toEqual([799]);});
 it('rejects invalid amounts and passenger counts',()=>{expect(missing({intent:'payment',stage:'review',slots:{recipient:'Ravi',amount:'-500'}})).toEqual(['amount']);expect(missing({intent:'ticket_booking',stage:'collect',slots:{from:'Hyderabad',to:'Hyderabad',date:tomorrow(),passengers:'1.5',transport:'train'}})).toEqual(['to','passengers']);});
 it('cancels without completing an action',()=>{const r=respond('cancel',respond('pay ₹500 to Ravi').task);expect(r.task).toEqual(emptyTask);expect(r.requires_confirmation).toBe(false);});
 it('provides information and handles unsupported requests',()=>{expect(respond('How do I apply for a passport?').task.intent).toBe('information');expect(respond('Turn off my lights').task.intent).toBe('unsupported');});
 it('supports Telugu follow-up questions',()=>{expect(respond('Send a message',emptyTask,'te-IN').response).toContain('ఎవరికి');});
});
