/**
 * Deep Merge Engine (CRITICAL)
 * Rule: NEVER replace existing objects, ALWAYS merge (deep-merge only).
 * Merge ONLY missing keys, Preserve all user data.
 */

export function isObject(item: any): item is Record<string, any> {
  return (item && typeof item === 'object' && !Array.isArray(item));
}

export function deepMerge<T extends Record<string, any>>(target: T, source: any): T {
  if (!source) return target;
  
  const output = { ...target };
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          // If key doesn't exist in target, add it entirely from source
          Object.assign(output, { [key]: source[key] });
        } else {
          // If key exists, deep update it
          output[key as keyof T] = deepMerge(target[key], source[key]);
        }
      } else {
        // Only set if not already present in target or if source is providing a version/timestamp
        // (Special case: some fields might need to be overwritten if they are system fields, 
        // but user data like volume, dB, hz should be preserved)
        
        const preservedUserKeys = [
          'volume', 'gainDb', 'frequency', 'hz', 'pan', 'depth', 'width', 'elevation', 
          'isEnabled', 'leftFreq', 'rightFreq', 'playbackRate', 'interval', 'pulseRate',
          'roomSize', 'wallResonance', 'materialTexture', 'resonanceDepth', 'echoTailLength'
        ];
        
        if (!(key in target) || !preservedUserKeys.includes(key)) {
           Object.assign(output, { [key]: source[key] });
        }
      }
    });
  }
  
  return output;
}

/**
 * Safe Patch System (MANDATORY)
 * NEVER replace existing objects.
 */
export function safePatch<T extends Record<string, any>>(state: T, patch: any): T {
  return deepMerge(state, patch);
}
