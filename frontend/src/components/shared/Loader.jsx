export default function Loader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-fondo">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-verde border-t-transparent"
        aria-hidden
      />
      <p className="mt-4 text-suave">Cargando...</p>
    </div>
  )
}
