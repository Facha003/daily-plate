'use strict'
let activeMedia = null,
  cameraTick = 0,
  scanSession = 0,
  ocrListener = null,
  ocrTimeout = 0
function stopScanner() {
  scanSession++
  clearTimeout(cameraTick)
  clearTimeout(ocrTimeout)
  activeMedia?.getTracks().forEach((t) => t.stop())
  activeMedia = null
  if (ocrListener) window.removeEventListener('message', ocrListener)
  ocrListener = null
}
function validEAN(code) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(code)) return false
  return (
    Array.from(code)
      .reverse()
      .reduce((s, c, i) => s + Number(c) * (i % 2 ? 3 : 1), 0) %
      10 ===
    0
  )
}
// Alternating run lengths for each digit. Right-hand digits have the same widths with inverted ink.
const eanLeft = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112']
const eanParity = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
]
function decodeRuns(widths) {
  for (const half of [6, 4]) {
    const size = half * 8 + 11
    for (let pos = 0; pos + size <= widths.length; pos += 2) {
      const start = widths.slice(pos, pos + 3)
      if (Math.max(...start) > 2.2 * Math.min(...start)) continue
      const u = start.reduce((s, v) => s + v, 0) / 3
      if (pos && widths[pos - 1] < u * 3) continue
      const middle = pos + 3 + 4 * half
      if (
        [...widths.slice(middle, middle + 5), ...widths.slice(pos + size - 3, pos + size)].some(
          (v) => v < u * 0.42 || v > u * 1.9,
        )
      )
        continue
      let digits = '',
        parity = ''
      for (let j = 0; j < 2 * half; j++) {
        const at = pos + 3 + 4 * j + (j >= half ? 5 : 0),
          part = widths.slice(at, at + 4),
          total = part.reduce((a, b) => a + b, 0)
        if (total < 4 * u || total > 10 * u) break
        const s = part.map((x) => Math.round((x * 7) / total)).join('')
        const l = eanLeft.indexOf(s),
          g = eanLeft.indexOf(s.split('').reverse().join(''))
        if (l < 0 && (g < 0 || j >= half || half === 4)) break
        if (j < half) parity += l >= 0 ? 'L' : 'G'
        digits += l >= 0 ? l : g
      }
      if (digits.length !== 2 * half) continue
      if (half === 6) digits = String(eanParity.indexOf(parity)) + digits
      if (validEAN(digits)) return digits
    }
  }
  return ''
}
function scanPixels(ctx, w, h) {
  const counts = {}
  for (const at of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75]) {
    const rgba = ctx.getImageData(0, Math.floor(h * at), w, 1).data,
      gray = []
    for (let i = 0; i < rgba.length; i += 4) gray.push((rgba[i] + rgba[i + 1] * 2 + rgba[i + 2]) / 4)
    const low = Math.min(...gray),
      high = Math.max(...gray)
    if (high - low < 35) continue
    const threshold = low + (high - low) * 0.5
    const widths = []
    let black = false
    for (const v of gray) {
      if (black !== v < threshold) {
        black = !black
        widths.push(0)
      }
      if (widths.length) widths[widths.length - 1]++
    }
    if (!black) widths.pop()
    const code = decodeRuns(widths) || decodeRuns(widths.reverse())
    if (code && (counts[code] = (counts[code] || 0) + 1) >= 2) return code
  }
  return ''
}
function openScanner() {
  importPanel(
    'Scan barcode',
    `<video id="impVideo" playsinline muted hidden></video><p class="small" id="scanHelp">Centre the entire barcode horizontally in good light. Only the number is sent to Open Food Facts.</p>
 ${importButton('Start camera', 'scanNow', 'Smartphone', 'full')}
 <label class="impField">Or type the barcode<input id="impCode" inputmode="numeric" maxlength="18" placeholder="EAN or UPC"></label>`,
    importButton('Look up product', 'scanCode', 'Search'),
    'returnFind',
  )
}
async function barcodeLookup(raw) {
  const code = String(raw).replace(/[\s-]/g, '')
  if (!validEAN(code)) return importError('Check the barcode digits, including the final check digit.')
  editSearch(imp.selected, true)
  $('#impQuery').value = imp.query = code
  if (Object.values(state.foods).some((f) => f.source === 'off' && f.ref === code)) return localSearch()
  return onlineSearch(1)
}
async function startScanner() {
  stopScanner()
  const token = scanSession,
    video = $('#impVideo')
  if (!navigator.mediaDevices?.getUserMedia)
    return importError('Camera unavailable. Enter the barcode below.')
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
      audio: false,
    })
    if (token !== scanSession) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    activeMedia = stream
    video.srcObject = stream
    video.hidden = false
    await video.play()
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d', { willReadFrequently: true })
    let detector
    try {
      detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] })
    } catch {}
    async function tickCamera() {
      if (token !== scanSession) return
      let code = ''
      try {
        if (detector) code = (await detector.detect(video)).find((d) => validEAN(d.rawValue))?.rawValue
      } catch {
        detector = null
      }
      if (token !== scanSession) return
      if (!code && video.videoWidth) {
        canvas.width = Math.min(1600, video.videoWidth)
        canvas.height = 80
        ctx.drawImage(
          video,
          0,
          (video.videoHeight - 80) / 2,
          video.videoWidth,
          80,
          0,
          0,
          canvas.width,
          80,
        )
        code = scanPixels(ctx, canvas.width, 80)
      }
      if (code) {
        stopScanner()
        $('#impCode').value = code
        video.hidden = true
        $('#scanHelp').textContent = 'Barcode read. Check the number and tap Look up product.'
        return
      }
      cameraTick = setTimeout(() => tickCamera().catch(importError), 200)
    }
    await tickCamera()
  } catch {
    if (token === scanSession) {
      stopScanner()
      video.hidden = true
      importError('Camera access failed. Allow camera access or type the barcode below.')
    }
  }
}
function openImageImport() {
  importPanel(
    'Read screenshot',
    `<p>Choose a clear screenshot of the ingredients and steps.</p><p class="small">Text recognition runs on your device using Tesseract.js. The first download needs internet. Check every number before saving.</p>
 <label class="impField">Recipe screenshot<input id="impPhoto" type="file" accept="image/*"></label><p id="ocrProgress" role="status"></p>
 <div class="impBlank">On iPhone, you can also select text in Photos with Live Text, copy it, then paste it into Daily Plate.</div>`,
    importButton('Paste text', 'paste', 'NotebookPen'),
    'paste',
  )
}
function scanPhoto(file, session) {
  if (file.size > 15000000) return importError('Choose an image under 15 MB.')
  stopScanner()
  $('#ocrProgress').textContent = 'Reading text…'
  $('#impWarning').textContent = ''
  $('#impPhoto').disabled = true
  const sandbox = document.createElement('iframe')
  sandbox.hidden = true
  sandbox.setAttribute('sandbox', 'allow-scripts')
  sandbox.src = './ocr.html'
  const fail = () => {
    stopScanner()
    sandbox.remove()
    if ($('#impPhoto')) {
      $('#impPhoto').disabled = false
      $('#ocrProgress').textContent = ''
      importError('Could not read the image. Try a clearer crop or paste text from Photos.')
    }
  }
  ocrTimeout = setTimeout(fail, 75000)
  ocrListener = (e) => {
    if (imp !== session || e.source !== sandbox.contentWindow) return
    if (e.data?.ready) sandbox.contentWindow.postMessage({ photo: file }, '*')
    else if (typeof e.data?.text === 'string' && e.data.text.trim()) {
      imp.text = e.data.text.slice(0, 18000)
      pasteView()
    } else fail()
  }
  window.addEventListener('message', ocrListener)
  $('#ocrProgress').after(sandbox)
}
