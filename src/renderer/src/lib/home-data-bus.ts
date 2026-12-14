type Listener = () => void

let listeners: Listener[] = []

export const homeDataBus = {
  subscribe(listener: Listener): () => void {
    listeners.push(listener)
    return () => {
      listeners = listeners.filter((current) => current !== listener)
    }
  },

  notify(): void {
    listeners.forEach((listener) => listener())
  }
}
