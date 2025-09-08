import React, { useMemo, useState } from 'react'
import QRCode from 'qrcode'

const backendBase = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function App() {
  const [url, setUrl] = useState('')
  const [shortId, setShortId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [analytics, setAnalytics] = useState(null)

  const shortUrl = useMemo(() => (
    shortId ? `${backendBase}/${shortId}` : ''
  ), [shortId])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCopied(false)
    setQrDataUrl('')
    setAnalytics(null)
    if (!url || !/^https?:\/\//i.test(url)) {
      setError('Please enter a valid URL including http:// or https://')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Request failed: ${res.status}`)
      }
      const data = await res.json()
      setShortId(data.id)
    } catch (err) {
      setError(err.message || 'Failed to shorten URL')
    } finally {
      setLoading(false)
    }
  }

  async function copyToClipboard() {
    if (!shortUrl) return
    try {
      await navigator.clipboard.writeText(shortUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setError('Copy failed')
    }
  }

  async function generateQR() {
    if (!shortUrl) return
    const dataUrl = await QRCode.toDataURL(shortUrl, { width: 256, margin: 2 })
    setQrDataUrl(dataUrl)
  }

  async function loadAnalytics() {
    if (!shortId) return
    try {
      setError('')
      const res = await fetch(`/url/analytics/${shortId}`)
      if (!res.ok) throw new Error('Failed to load analytics')
      const data = await res.json()
      setAnalytics(data)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="max-w-3xl mx-auto px-6 pt-10">
        <h1 className="text-3xl font-bold">URL Shortener</h1>
        <p className="text-slate-400 mt-1">Paste a long URL to get a short link you can share.</p>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-6">
        <section className="bg-slate-800/60 border border-slate-700 rounded-xl p-6 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-3">
            <label htmlFor="long-url" className="block text-slate-300">Enter a long URL</label>
            <div className="flex gap-2 max-sm:flex-col">
              <input
                id="long-url"
                type="url"
                placeholder="https://example.com/very/long/link"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Shortening…' : 'Shorten'}
              </button>
            </div>
            <p className="text-sm text-slate-400">Tip: Include the protocol (http:// or https://)</p>
          </form>

          {error && (
            <div className="mt-3 text-sm text-red-400">{error}</div>
          )}

          {shortId && (
            <div className="mt-5 space-y-3">
              <div className="flex gap-2 max-sm:flex-col items-center">
                <input
                  type="text"
                  readOnly
                  value={shortUrl}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-3"
                />
                <button onClick={copyToClipboard} className="px-3 py-2 rounded-lg border border-slate-700">
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="flex gap-3 flex-wrap text-sm">
                <a href={shortUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-indigo-300">Open</a>
                <button onClick={loadAnalytics} className="text-indigo-400 hover:text-indigo-300">View analytics</button>
                <button onClick={generateQR} className="text-indigo-400 hover:text-indigo-300">QR</button>
              </div>
              {qrDataUrl && (
                <div className="mt-2">
                  <img src={qrDataUrl} alt="QR Code" className="bg-white p-2 rounded" />
                </div>
              )}
            </div>
          )}
        </section>

        {analytics && (
          <section className="mt-6 bg-slate-800/60 border border-slate-700 rounded-xl p-6">
            <h3 className="text-lg font-semibold">Analytics</h3>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold">{analytics.totalclicks ?? 0}</div>
                <div className="text-slate-400 text-sm">Total Clicks</div>
              </div>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-slate-300">Visit history</summary>
              <ul className="list-disc ml-6 mt-2 text-slate-300">
                {(analytics.analytics || []).map((v, idx) => (
                  <li key={idx}>{new Date(v.timestamp || v.timeStamp || v.timestampMs || v).toLocaleString()}</li>
                ))}
              </ul>
            </details>
          </section>
        )}

        <section className="mt-6 bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="font-semibold">How it works</h3>
          <ol className="list-decimal ml-6 mt-2 text-slate-300 space-y-1">
            <li>Submits POST <code>/url</code> to get a short id.</li>
            <li>Your short link is <code>{backendBase}/&lt;id&gt;</code>.</li>
            <li>Analytics via GET <code>/url/analytics/&lt;id&gt;</code>.</li>
          </ol>
        </section>
      </main>

      <footer className="text-center text-slate-400 py-10">Built with React, Vite, Tailwind, Express, and MongoDB</footer>
    </div>
  )
}
