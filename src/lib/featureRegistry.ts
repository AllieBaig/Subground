/**
 * Feature Registry Guard
 * Maintain ONE source for all future feature additions.
 */

export interface FeatureDefinition {
  id: string;
  name: string;
  type: 'audio' | 'ui' | 'playback' | 'sync' | 'analytics';
  version: string;
  defaults: Record<string, any>;
  hooks?: {
    onRegister?: () => void;
    onEnable?: () => void;
    onDisable?: () => void;
  };
  dependsOn?: string[];
  isSafeMode?: boolean;
}

class FeatureRegistry {
  private static instance: FeatureRegistry;
  private features: Map<string, FeatureDefinition> = new Map();
  private audioLayers: Set<string> = new Set();

  private constructor() {}

  public static getInstance(): FeatureRegistry {
    if (!FeatureRegistry.instance) {
      FeatureRegistry.instance = new FeatureRegistry();
    }
    return FeatureRegistry.instance;
  }

  /**
   * Rule: New feature must register with specific schema.
   * If duplicate id → SKIP creation.
   * If missing fields → auto-fill defaults.
   */
  public register(feature: FeatureDefinition): void {
    if (this.features.has(feature.id)) {
      console.warn(`[FeatureRegistry] Feature ${feature.id} already exists. Skipping.`);
      return;
    }

    // Validation & Auto-fill
    const validatedFeature: FeatureDefinition = {
      dependsOn: [],
      isSafeMode: false,
      ...feature
    };

    // Dependency Check
    if (validatedFeature.dependsOn?.length) {
      const missing = validatedFeature.dependsOn.filter(id => !this.features.has(id));
      if (missing.length > 0) {
        console.warn(`[FeatureRegistry] Feature ${feature.id} running in SAFE MODE. Missing dependencies: ${missing.join(', ')}`);
        validatedFeature.isSafeMode = true;
      }
    }

    this.features.set(feature.id, validatedFeature);
    
    if (feature.type === 'audio') {
      this.audioLayers.add(feature.id);
    }

    validatedFeature.hooks?.onRegister?.();
    console.log(`[FeatureRegistry] Registered: ${feature.name} v${feature.version}`);
  }

  public getFeature(id: string): FeatureDefinition | undefined {
    return this.features.get(id);
  }

  public getAllFeatures(): FeatureDefinition[] {
    return Array.from(this.features.values());
  }

  public isEnabled(id: string): boolean {
    const f = this.features.get(id);
    return !!f && !f.isSafeMode;
  }
}

export const featureRegistry = FeatureRegistry.getInstance();
