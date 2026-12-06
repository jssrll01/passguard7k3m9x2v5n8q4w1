import { clamp } from '../core/utils'
test('clamp',()=>expect(clamp(5,0,3)).toBe(3))
