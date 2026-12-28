import {chatLink,emailLink} from '../data/site.ts';

// These fixed introductions work before a visitor has written a brief.
// No text supplied by a visitor is part of the first-party WhatsApp URL.
const introductions:Record<string,[string,string]>={
 home:['Software enquiry','I have a question about building or improving software.'],
 software:['Software and IT','Could we discuss a software or IT requirement?'],
 ai:['AI automation','Could you help us automate a task that currently needs manual review?'],
 integrations:['ERP and API integration','Could you help us connect two systems without duplicating records?'],
 data:['Data and reporting','Could we discuss how to make a report easier to check?'],
 web:['Web apps and portals','Could we discuss a website, portal or web application?'],
 cloud:['Cloud and IT support','Could you help us maintain or move an existing application?'],
 mobile:['Mobile apps','Could we discuss an app for our customers or field team?'],
 freelance:['Freelance software development','Could we discuss a development project or part-time work with our team?'],
 stock:['Inventory sync','Our shop and warehouse show different stock counts. Could you help us check how the two systems handle orders and holds?'],
 count:['Physical stock count','Could you help us compare warehouse counts with dispatches recorded in our ERP?'],
 crm:['Website forms and CRM','Can you help us check how an enquiry gets from our website to the right person in our CRM?'],
 other:['General enquiry','I have a software question for Aresyn.']
};
export function firstContact(topic:string){
 if(!Object.hasOwn(introductions,topic))return null;
 const [subject,text]=introductions[topic];
 const message='Hello Hardik,\n\n'+text;
 return {subject,message,mail:emailLink('Aresyn · '+subject,message+'\n\n'),chat:chatLink(message),route:'/talk/whatsapp/'+topic};
}
export const whatsappRoute=(path:string)=>{
 const tag=path.match(/^\/talk\/whatsapp\/([a-z]+)$/)?.[1];
 return tag&&firstContact(tag)?tag:null;
};
