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
 trade:['India–EU trade','I have a question about trade between India and the EU.'],
 buyers:['European buyer research','Can you help us identify potential EU buyers for a product?'],
 suppliers:['Indian supplier research','Can you help us compare suppliers in India?'],
 orders:['Export sales software','Could we discuss how we track enquiries, samples and orders?'],
 documents:['Export document review','Could you help us check our records before we talk to a customs adviser?'],
 stock:['Inventory sync','Our shop and warehouse show different stock counts. Could you help us check how the two systems handle orders and holds?'],
 count:['Physical stock count','Could you help us compare warehouse counts with dispatches recorded in our ERP?'],
 crm:['Website forms and CRM','Can you help us check how an enquiry gets from our website to the right person in our CRM?'],
 matching:['Matching two lists','Can we discuss how to match two lists and send uncertain records for review?'],
 materials:['Raw material stock check','Our spreadsheet and ERP show different closing stock. Can you help us compare receipts, issues and counted quantities?'],
 trim:['Corrugated board planning','Could we discuss a cutting planner for our box orders, reel stock and production limits?'],
 packs:['Carton quantities','Can you help us check pack sizes and quantities before order entry?'],
 other:['General enquiry','I have a question about Aresyn’s services.']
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
