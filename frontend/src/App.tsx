import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'

// Steganography pages
import SteganographyOverview from './pages/steganography'
import Hide from './pages/steganography/Hide'
import Extract from './pages/steganography/Extract'
import PSNRAnalysis from './pages/steganography/PSNRAnalysis'

// Digital Signature pages
import DigitalSignatureOverview from './pages/digital-signature'
import GenerateKeys from './pages/digital-signature/GenerateKeys'
import Sign from './pages/digital-signature/Sign'
import Verify from './pages/digital-signature/Verify'

import './index.css'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Home */}
          <Route path="/" element={<Home />} />

          {/* Steganography Routes */}
          <Route path="/steganography" element={<SteganographyOverview />} />
          <Route path="/steganography/hide" element={<Hide />} />
          <Route path="/steganography/extract" element={<Extract />} />
          <Route path="/steganography/psnr" element={<PSNRAnalysis />} />

          {/* Digital Signature Routes */}
          <Route path="/digital-signature" element={<DigitalSignatureOverview />} />
          <Route path="/digital-signature/generate" element={<GenerateKeys />} />
          <Route path="/digital-signature/sign" element={<Sign />} />
          <Route path="/digital-signature/verify" element={<Verify />} />

          {/* Future routes will be added here:
          <Route path="/encryption" element={<Encryption />} />
          <Route path="/hashing" element={<Hashing />} />
          */}
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
