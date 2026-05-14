import { useToastStore } from '../store/useToastStore'

function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts)
  const removeToast = useToastStore((state) => state.removeToast)

  if (toasts.length === 0) return null

  return (
    <div className="fixed right-4 top-4 z-50 grid w-full max-w-sm gap-3">
      {toasts.map((toast) => {
        const colorClasses =
          toast.type === 'success'
            ? 'border-green-200 bg-green-50 text-green-800'
            : toast.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-slate-200 bg-white text-slate-800'

        return (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-3 rounded-xl border p-4 shadow-lg ${colorClasses}`}
          >
            <p className="text-sm font-medium">{toast.message}</p>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-sm font-bold opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ToastContainer