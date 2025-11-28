import React, { useEffect, useRef, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'profileImageDataUrl'

function App() {
  const [imageDataUrl, setImageDataUrl] = useState(null)
  const [fileMeta, setFileMeta] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setImageDataUrl(saved)
      const meta = localStorage.getItem(STORAGE_KEY + ':meta')
      if (meta) {
        try {
          setFileMeta(JSON.parse(meta))
        } catch (e) {}
      }
    } catch (e) {
      // ignore localStorage errors
    }
  }, [])

  function onFileChange(e) {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setImageDataUrl(dataUrl)
      setFileMeta({ name: file.name, size: file.size })
      try {
        localStorage.setItem(STORAGE_KEY, dataUrl)
        localStorage.setItem(STORAGE_KEY + ':meta', JSON.stringify({ name: file.name, size: file.size }))
      } catch (err) {
        // ignore quota errors
      }
    }
    reader.readAsDataURL(file)
  }

  function clearImage() {
    setImageDataUrl(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(STORAGE_KEY + ':meta')
    } catch (e) {}
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div id="root">
      <h1>Simple Image Upload & Preview</h1>

      <div className="uploader">
        <label className="file-label">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            aria-label="Upload profile picture"
          />
          <span className="choose-btn">Choose image</span>
        </label>

        {imageDataUrl ? (
          <div className="preview">
            <img src={imageDataUrl} alt="Profile preview" />
            <div className="preview-actions">
              <button onClick={() => fileInputRef.current && fileInputRef.current.click()} className="btn">
                Change
              </button>
              <button onClick={clearImage} className="btn btn-secondary">
                Remove
              </button>
            </div>
            {fileMeta && (
              <div className="file-meta">{fileMeta.name} • {(fileMeta.size / 1024).toFixed(1)} KB</div>
            )}
          </div>
        ) : (
          <div className="placeholder">No image selected</div>
        )}
      </div>

      <p className="notes">Selected image is stored in your browser's localStorage. No server required.</p>
    </div>
  )
}

export default App
