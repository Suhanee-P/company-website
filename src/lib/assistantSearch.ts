import {searchDestinations} from './siteSearch.ts';
import {site} from '../data/site.ts';
import {objectWith,type PublicTool} from './browserTools.ts';

export const findAresyn={
  name:'search_aresyn',
  description:'Find Aresyn software and IT services, freelance development, engineering experience, technical guides or contact information in the public site directory.',
  annotations:{readOnlyHint:true},
  inputSchema:{
    type:'object',additionalProperties:false,required:['query'],
    properties:{query:{type:'string',minLength:1,maxLength:120,description:'Short topic or task, such as AI agents, CRM integration or mobile development. Omit private details.'}}
  },
  outputSchema:{
    type:'object',required:['matches'],additionalProperties:false,
    properties:{
      matches:{type:'array',maxItems:5,items:{
        type:'object',required:['title','url'],additionalProperties:false,
        properties:{title:{type:'string'},url:{type:'string',format:'uri'}}
      }},
      error:{type:'string'}
    }
  },
  async execute(input:unknown){
    if(!objectWith(input,['query'])||typeof input.query!=='string'||input.query.length>120||!input.query.trim())
      return {matches:[],error:'Supply one short topic of up to 120 characters.'};
    // Return only curated labels and destinations, even when no entry matches.
    return {matches:searchDestinations(input.query,5).map(([title,path])=>({title,url:site.url+path}))};
  }
} satisfies PublicTool;
