interface LoaderScreenProps {
  message: string
}

export function LoaderScreen({ message }: LoaderScreenProps) {
  return (
    <div className="panel panel--centered">
      <div className="spinner" aria-hidden />
      <p>{message}</p>
    </div>
  )
}

