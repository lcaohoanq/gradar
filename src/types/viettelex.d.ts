// The package currently ships JavaScript only. Declare the headless API we use.
declare module '@viettelex/core' {
  export const REPLACE: 1
  export interface KeyAction {
    kind: 0 | 1 | 2
    backspaces: number
    insert: string
  }
  export interface VietTelexEngine {
    reset(): void
    seed(word: string): boolean
    feed(key: string): KeyAction
    commitBoundary(): KeyAction
    destroy(): void
  }
  export function createEngine(options?: { inputMethod?: 'telex' | 'vni' }): Promise<VietTelexEngine>
}
