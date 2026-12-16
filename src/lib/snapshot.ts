import { z } from 'zod';

const date = z.iso.date();
const id = z.string().min(1).max(100);
const title = z.string().trim().min(1).max(200);
const time = z.union([z.literal(''), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)]);
const unique = (items: { id: string }[]) => new Set(items.map(x => x.id)).size === items.length;
const dayCounts = z.record(date, z.number().int().min(0).max(100000)).refine(x => Object.keys(x).length <= 4000);
export const snapshotSchema = z.object({
  tasks: z.array(z.object({ id, name: title, date, time, duration: z.number().int().min(5).max(720), done: z.boolean() })).max(3000).refine(unique),
  habits: z.array(z.object({ id, name: title, days: z.array(date).max(4000).refine(x => new Set(x).size === x.length) })).max(100).refine(unique),
  water: dayCounts,
  reading: dayCounts,
  notes: z.string().max(50000),
  goals: z.string().max(50000),
  life: z.object({
    habitMetrics:z.array(z.object({id, target:z.number().int().min(1).max(100000), unit:z.string().max(30), start:date, values:dayCounts})).max(100).refine(unique).optional(),
    analyticsHidden:z.array(z.string().max(40)).max(5).optional(),
    taskCategories:z.array(z.string().trim().min(1).max(40)).max(30).refine(a=>new Set(a).size===a.length).optional(),
    profile:z.object({name:z.string().trim().max(40)}).optional(),
    layout: z.array(z.object({title:z.string().max(60),width:z.union([z.literal(0),z.literal(4),z.literal(6),z.literal(12)])})).max(24).optional(),
    mood: z.record(date,z.number().int().min(1).max(5)).optional(),
    energy: z.record(date,z.number().int().min(1).max(5)).optional(),
    sleep: z.record(date,z.number().min(0).max(24)).optional(),
    taskDetails:z.array(z.object({id,priority:z.enum(['High','Medium','Low']),category:z.string().max(40),subtasks:z.array(z.object({id,name:title,done:z.boolean()})).max(20).refine(unique)})).max(3000).refine(unique).optional(),
    journal:z.array(z.object({day:date,morning:z.string().max(2000),evening:z.string().max(2000),gratitude:z.string().max(1000),diary:z.string().max(5000),photo:z.string().max(12000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/).optional()})).max(366).refine(a=>new Set(a.map(v=>v.day)).size===a.length).refine(a=>JSON.stringify(a).length<=180000).optional(),
    goalItems:z.array(z.object({id,name:title,category:z.enum(['Health','Study','Money','Travel','Creative','Personal','Other']),deadline:z.union([date,z.literal('')]),mode:z.enum(['steps','number']),target:z.number().positive().max(1e12),value:z.number().min(0).max(1e12),unit:z.string().max(30),steps:z.array(z.object({id,name:title,done:z.boolean()})).max(30).refine(unique)})).max(50).refine(unique).optional(),
    visionYears:z.array(z.object({year:z.number().int().min(1900).max(9999),word:z.string().max(100),reflection:z.string().max(2000),balance:z.array(z.number().int().min(0).max(10)).length(6).optional()})).max(50).refine(a=>new Set(a.map(v=>v.year)).size===a.length).optional(),
    balance: z.array(z.number().int().min(0).max(10)).length(6).optional(),
    vision: z.array(z.object({id, name:title, year:z.number().int().min(1900).max(9999),
      done:z.boolean(), image:z.string().max(40000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/).optional()
    })).max(8).refine(unique).optional(),
  }).optional(),
  theme: z.enum(['lavender','midnight','forest','rose','mono','paper']),
  hiddenWidgets: z.array(z.string().max(100)).max(20),
});
export const saveSchema = z.object({ revision: z.number().int().min(0).max(2147483646), snapshot: snapshotSchema });
export const ownerSchema=z.string().max(256).regex(/^(?:google:[A-Za-z0-9_-]+|email:[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/);
export const syncSaveSchema = saveSchema.extend({owner:ownerSchema});
export type Snapshot = z.infer<typeof snapshotSchema>;
