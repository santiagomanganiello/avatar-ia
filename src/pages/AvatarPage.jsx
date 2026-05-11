import AvatarGenerator from '../components/AvatarGenerator'

function AvatarPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center px-4 py-16">
      <h1 className="text-4xl font-bold mb-4">Generador de Avatars ✨</h1>
      <p className="text-gray-400 mb-12 text-center max-w-md">
        Describí tu avatar ideal y la IA lo genera en segundos
      </p>
      <AvatarGenerator />
    </div>
  )
}

export default AvatarPage