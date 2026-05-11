import { useState } from 'react'
import { HfInference } from '@huggingface/inference'

const hf = new HfInference(import.meta.env.VITE_HF_TOKEN)

  // Función para descargar la imagen
  function downloadImage(url) {
    const link = document.createElement('a')
    link.href = url
    link.download = 'avatar.png'
    link.click()
  }

  // Modal Component
  const Modal = ({ isOpen, imageUrl, enhancedPrompt, onClose }) => {
    if (!isOpen) return null
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-900 rounded-2xl border border-gray-700 max-w-md w-full overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-700">
            <h2 className="text-xl font-bold text-white">Tu avatar está listo</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition text-2xl"
            >
              ✕
            </button>
          </div> 
        

          {/* Content */}
          <div className="p-6 flex flex-col gap-4">
            {/* Preview imagen */}
            <img
              src={imageUrl}
              alt="Avatar generado"
              className="w-full rounded-xl object-cover border border-gray-700"
            />

            {/* Prompt mejorado */}
            <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3">
              <p className="text-xs text-violet-400 mb-2">Prompt utilizado:</p>
              <p className="text-gray-300 text-sm">{enhancedPrompt}</p>
            </div>

            {/* Botones */}
            <div className="flex gap-3">
              <button
                onClick={() => downloadImage(imageUrl)}
                className="flex-1 bg-violet-600 hover:bg-violet-500 transition px-4 py-3 rounded-xl font-semibold text-white"
              >
                Descargar
              </button>
              <button
                onClick={onClose}
                className="flex-1 bg-gray-800 hover:bg-gray-700 transition px-4 py-3 rounded-xl font-semibold text-white"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

function AvatarGenerator() {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState({ isOpen: false, imageUrl: null, enhancedPrompt: null })

  // Función para traducir el prompt al inglés usando MyMemory API
  async function translateToEnglish(text) {
    const response = await fetch(
      'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=es|en'
    )
    const data = await response.json()
    return data.responseData.translatedText
      .replace(/[^a-zA-Z0-9\s.,!?:;]+/g, '')
  }

  // Función para mejorar el prompt con estilos artísticos
  function enhancePrompt(translated) {
    const styles = [
      'digital art, highly detailed, dramatic lighting, 8k resolution',
      'cinematic lighting, professional illustration, vibrant colors',
      'concept art, sharp focus, intricate details, stunning visuals'
    ]
    const randomStyle = styles[Math.floor(Math.random() * styles.length)]
    return `${translated}, avatar style, ${randomStyle}`
  }

  async function generateAvatar() {
    if (!prompt.trim()) return
    setLoading(true)
    setError(null)

    try {
      const translated = await translateToEnglish(prompt)
      const improved = enhancePrompt(translated)

      const blob = await hf.textToImage({
        model: 'black-forest-labs/FLUX.1-schnell',
        inputs: improved,
      })

      const localUrl = URL.createObjectURL(blob)
      setModal({ isOpen: true, imageUrl: localUrl, enhancedPrompt: improved })
    } catch (err) {
      setError('No se pudo generar la imagen. Intentá de nuevo.')
      console.error(err)
    } finally {
      setLoading(false)
      setPrompt('')
    }
  }



  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg">
      <textarea
        rows={3}
        placeholder="Describí tu avatar... ej: guerrero medieval"
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition resize-none"
      />

      <button
        onClick={generateAvatar}
        disabled={loading || !prompt.trim()}
        className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition px-6 py-3 rounded-xl font-semibold w-full"
      >
        {loading ? 'Generando... ✨' : 'Generar avatar ✨'}
      </button>

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}

      {loading && (
        <div className="text-center w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3">
          <p className="text-gray-400 animate-pulse">Mejorando prompt con IA...</p>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={modal.isOpen}
        imageUrl={modal.imageUrl}
        enhancedPrompt={modal.enhancedPrompt}
        onClose={() => setModal({ isOpen: false, imageUrl: null, enhancedPrompt: null })}
      />
    </div>
  )
}

export default AvatarGenerator