declare module "events" {
  type EventMap<T> = Record<keyof T, unknown[]>

  class EventEmitter<T extends EventMap<T> = Record<string, unknown[]>> {
    on<K extends keyof T>(event: K, listener: (...args: T[K]) => void): this
    once<K extends keyof T>(event: K, listener: (...args: T[K]) => void): this
    off<K extends keyof T>(event: K, listener: (...args: T[K]) => void): this
    emit<K extends keyof T>(event: K, ...args: T[K]): boolean
  }
}
