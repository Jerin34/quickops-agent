import { describe,it,expect } from 'vitest';
import { createRequestSchema } from '@/lib/validation';
const valid={title:'Fix API timeout',priority:1,skill:'api',effortPoints:3};
describe('request validation',()=>{
 it('accepts valid request data',()=>expect(createRequestSchema.safeParse(valid).success).toBe(true));
 it('rejects title shorter than 3 characters',()=>expect(createRequestSchema.safeParse({...valid,title:'No'}).success).toBe(false));
 it('rejects title longer than 120 characters',()=>expect(createRequestSchema.safeParse({...valid,title:'x'.repeat(121)}).success).toBe(false));
 it('rejects unsupported priority, skill and effort',()=>{expect(createRequestSchema.safeParse({...valid,priority:4}).success).toBe(false);expect(createRequestSchema.safeParse({...valid,skill:'sales'}).success).toBe(false);expect(createRequestSchema.safeParse({...valid,effortPoints:6}).success).toBe(false);});
 it('rejects unknown fields',()=>expect(createRequestSchema.safeParse({...valid,assignedAgentId:'A1'}).success).toBe(false));
});
