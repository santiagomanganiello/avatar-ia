import { useState } from 'react'
import { HfInference } from '@huggingface/inference'

const hf = new HfInference(import.meta.env.VITE_HF_TOKEN)

function AvatarGenerator() {
  const [prompt, setPrompt] = useState('')
  const [enhancedPrompt, setEnhancedPrompt] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function translateToEnglish(text) {
    const response = await fetch(
        'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=es|en'
    )
    const data = await response.json()
    return data.responseData.translatedText
      .replace(/[^a-zA-Z0-9\s.,!?:;]+/g, '') // Eliminar caracteres no deseados
    
  } 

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
    setImageUrl(null)
    setEnhancedPrompt(null)
    setError(null)

    try {
      const translated = await translateToEnglish(prompt)
      const improved = await enhancePrompt(translated)
      setEnhancedPrompt(improved)

      const blob = await hf.textToImage({
        model: 'black-forest-labs/FLUX.1-schnell',
        inputs: improved,
      })

      const localUrl = URL.createObjectURL(blob)
      setImageUrl(localUrl)
    } catch (err) {
      setError('No se pudo generar la imagen. Intentá de nuevo.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg">
      {loading && (
        <div className="w-80 h-80 rounded-2xl border border-gray-700 bg-gray-900 flex items-center justify-center">
          <p className="text-gray-400 animate-pulse">
            {enhancedPrompt ? 'Generando imagen...' : 'Mejorando prompt con IA...'}
          </p>
        </div>
      )}

      {imageUrl && !loading && (
        <img
          src={imageUrl}
          alt="Avatar generado"
          className="w-80 h-80 rounded-2xl object-cover border border-white"
        />
      )}
    
      {enhancedPrompt && (
        <div className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3">
          <p className="text-xs text-violet-400 mb-1">Prompt mejorado:</p>
          <p className="text-gray-300 text-sm">{enhancedPrompt}</p>
        </div>
      )}  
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
        {loading ? 'Generando...' : 'Generar avatar ✨'}
      </button>

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}

    </div>
  )
}

export default AvatarGenerator