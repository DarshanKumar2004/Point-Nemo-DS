import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import { warmVisitorToken } from '@/rest/wix-client'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)

// Mint the Wix visitor token in the background (idle) so the first add-to-cart and the checkout
// handoff don't pay the token round trip. Uses the same token cache as every API call.
const warmToken = () => { warmVisitorToken(); };
if (typeof window.requestIdleCallback === 'function') {
  window.requestIdleCallback(warmToken, { timeout: 3000 });
} else {
  setTimeout(warmToken, 1200);
}
