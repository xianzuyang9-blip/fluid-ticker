#!/usr/bin/env node
import { execSync, spawn } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, resolve } from 'path';

const projectName = process.argv[2] || 'fluid-ticker-demo';
const dir = resolve(process.cwd(), projectName);

if (existsSync(dir)) {
  console.error(`\n❌  Directory "${projectName}" already exists. Run:\n\n    npx @fluidwallet/fluid-ticker <project-name>\n`);
  process.exit(1);
}

console.log(`\n🚀  Scaffolding Fluid Ticker demo → ./${projectName}/\n`);

mkdirSync(join(dir, 'src'), { recursive: true });

writeFileSync(join(dir, 'package.json'), JSON.stringify({
  name: projectName,
  version: '0.0.0',
  private: true,
  type: 'module',
  scripts: { dev: 'vite --open', build: 'vite build' },
  dependencies: {
    '@fluidwallet/fluid-ticker': 'latest',
    react: '^18.3.1',
    'react-dom': '^18.3.1',
  },
  devDependencies: {
    '@vitejs/plugin-react': '^4.3.2',
    vite: '^6.0.0',
  },
}, null, 2));

writeFileSync(join(dir, 'vite.config.js'),
`import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins: [react()] })
`);

writeFileSync(join(dir, 'index.html'),
`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fluid Ticker</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`);

writeFileSync(join(dir, 'src', 'main.jsx'),
`import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
)
`);

writeFileSync(join(dir, 'src', 'App.jsx'), `import { useEffect, useState } from 'react'
import { FluidTicker } from '@fluidwallet/fluid-ticker'

const ticker = new FluidTicker()

const COINS = [
  { id: 'bitcoin',        symbol: 'BTC',  label: 'Bitcoin' },
  { id: 'ethereum',       symbol: 'ETH',  label: 'Ethereum' },
  { id: 'solana',         symbol: 'SOL',  label: 'Solana' },
  { id: 'binancecoin',    symbol: 'BNB',  label: 'BNB' },
  { id: 'avalanche-2',    symbol: 'AVAX', label: 'Avalanche' },
  { id: 'uniswap',        symbol: 'UNI',  label: 'Uniswap' },
  { id: 'aave',           symbol: 'AAVE', label: 'Aave' },
]

export default function App() {
  const [prices, setPrices] = useState({})
  const [updatedAt, setUpdatedAt] = useState(null)

  const fetchPrices = async () => {
    try {
      const { data } = await ticker.getPrices(COINS.map(c => c.id))
      setPrices(data)
      setUpdatedAt(new Date())
    } catch (e) {
      console.error('Ticker error:', e)
    }
  }

  useEffect(() => {
    fetchPrices()
    const id = setInterval(fetchPrices, 30_000)
    return () => clearInterval(id)
  }, [])

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '60px 24px' }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: '#2dd4bf', margin: '0 0 4px' }}>
          Fluid Ticker
        </h1>
        <p style={{ color: '#475569', fontSize: 12, margin: '0 0 32px' }}>
          {updatedAt ? 'Updated ' + updatedAt.toLocaleTimeString() : 'Loading prices...'}
          {' · '}
          <a href="https://fluidnative.com/ticker" style={{ color: '#6366f1', textDecoration: 'none' }}>
            Get API key
          </a>
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {COINS.map(({ id, symbol, label }) => {
            const p = prices[id]
            const change = p?.usd_24h_change
            const up = change >= 0
            return (
              <div key={id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 18px', background: '#111827', borderRadius: 10,
                border: '1px solid #1e293b',
              }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{symbol}</span>
                  <span style={{ color: '#475569', fontSize: 12, marginLeft: 8 }}>{label}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {p?.usd != null
                      ? '$' + p.usd.toLocaleString(undefined, { maximumFractionDigits: 2 })
                      : '—'}
                  </div>
                  {change != null && (
                    <div style={{ fontSize: 12, color: up ? '#22c55e' : '#ef4444' }}>
                      {up ? '+' : ''}{change.toFixed(2)}%
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <p style={{ color: '#1e293b', fontSize: 11, marginTop: 28, textAlign: 'center' }}>
          Powered by @fluidwallet/fluid-ticker
        </p>
      </div>
    </div>
  )
}
`);

console.log('📦  Installing dependencies...\n');
execSync('npm install', { cwd: dir, stdio: 'inherit' });

console.log(`
✅  Done! Now run:

   cd ${projectName}
   npm run dev

Then open http://localhost:5173
`);
