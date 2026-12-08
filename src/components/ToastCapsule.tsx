import { appStore, useStore } from '../core/state'

/** Single non-intrusive top-center glass notification capsule. */
export function ToastCapsule() {
  const toast = useStore(appStore, (s) => s.toast)
  if (!toast) return null
  return (
    <div className="toast-capsule" key={toast.id} role="status" aria-live="polite">
      <span className="toast-capsule__dot" aria-hidden="true" />
      <span>{toast.text}</span>
    </div>
  )
}
