import {validatePages} from './pages.mjs';
const string={type:'string'};
export const alternateSchema={type:'object',properties:{id:string,name:string,basedOn:string,createdAt:string,pages:null},required:['id','name','basedOn','createdAt','pages'],additionalProperties:false};
export const draftSchema={type:'object',properties:{versionId:string,pages:null},required:['versionId','pages'],additionalProperties:false};
export function ensureReview(draft){return draft.review??={todayPages:[],proposedPages:[],sourceUrl:'',sourceLabel:'',capturedAt:''};}
export function versionPages(draft,versionId){if(versionId==='working')return draft.pages||[];const review=draft.review;if(!review)return [];const buffer=review.drafts?.find(item=>item.versionId===versionId);if(buffer)return buffer.pages;if(versionId==='today')return review.todayPages;if(versionId==='proposed')return review.proposedPages;return review.alternates?.find(item=>'alternate:'+item.id===versionId)?.pages||[];}
export function editableVersion(draft,versionId){if(versionId==='working')return draft.pages??=[];const review=ensureReview(draft);review.drafts??=[];let buffer=review.drafts.find(item=>item.versionId===versionId);if(!buffer){buffer={versionId,pages:structuredClone(versionPages(draft,versionId))};review.drafts.push(buffer);}return buffer.pages;}
export function saveAlternate(draft,versionId,name,uuid=()=>crypto.randomUUID(),now=()=>new Date().toISOString()){
 const review=ensureReview(draft),clean=name.trim();if(!clean||clean.length>120)throw Error('Enter a name between 1 and 120 characters.');
 if((review.alternates?.length||0)>=20)throw Error('Up to 20 alternatives can be saved in this draft.');
 if(review.alternates?.some(item=>item.name.toLocaleLowerCase()===clean.toLocaleLowerCase()))throw Error('An alternative already has that name. Choose another name.');
 const pages=structuredClone(versionPages(draft,versionId));validatePages(pages);if(!pages.length)throw Error('Add content before saving an alternative.');
 const alternate={id:uuid(),name:clean,basedOn:versionId,createdAt:now(),pages};(review.alternates??=[]).push(alternate);return alternate;
}
export function validateOptions(review){
 const alternates=review.alternates||[],drafts=review.drafts||[];if(!Array.isArray(alternates)||alternates.length>20)throw Error('Use up to 20 alternatives.');if(!Array.isArray(drafts)||drafts.length>22)throw Error('Too many review drafts.');
 const ids=new Set(),names=new Set();for(const option of alternates){if(typeof option.id!=='string'||!option.id.trim()||option.id.length>100||ids.has(option.id))throw Error('Alternatives need unique IDs.');ids.add(option.id);if(typeof option.name!=='string'||!option.name.trim()||option.name.length>120||names.has(option.name.toLocaleLowerCase()))throw Error('Alternatives need distinct names.');names.add(option.name.toLocaleLowerCase());if(typeof option.basedOn!=='string'||option.basedOn.length>140||!Number.isFinite(Date.parse(option.createdAt)))throw Error('Alternative metadata is invalid.');validatePages(option.pages);}
 const versions=new Set(['today','proposed',...alternates.map(item=>'alternate:'+item.id)]),buffers=new Set();for(const buffer of drafts){if(!versions.has(buffer.versionId)||buffers.has(buffer.versionId))throw Error('A review draft needs a distinct existing version.');buffers.add(buffer.versionId);validatePages(buffer.pages);}
 return review;
}
