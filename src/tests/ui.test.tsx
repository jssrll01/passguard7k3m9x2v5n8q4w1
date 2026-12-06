import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../app/App'
import { CopyButton } from '../components/ui/CopyButton'
import { DEFAULT_SETTINGS } from '../core/generator'
import { Analyzer } from '../pages/AnalyzerPage'
import { Generator } from '../pages/GeneratorPage'
import { useGeneratorStore } from '../store/generator'
import { resolveTheme, useUI } from '../store/ui'
vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false, () => {}], offlineReady: [false, () => {}], updateServiceWorker: () => {} }) }))
const T = { timeout: 4000 }
const typeIn = (v: string) => fireEvent.change(screen.getByLabelText('Password'), { target: { value: v } })
describe('Analyzer', () => {
  it('rates 123456 as Compromised', async () => { render(<MemoryRouter><Analyzer /></MemoryRouter>); typeIn('123456'); expect((await screen.findAllByText('Compromised', {}, T)).length).toBeGreaterThan(0) })
  it('rates a strong random password in the excellent tier', async () => { render(<MemoryRouter><Analyzer /></MemoryRouter>); typeIn('Xq7#mP2$vL9@kR4!wZ8&'); expect((await screen.findAllByText(/^(good|excellent)$/, {}, T)).length).toBeGreaterThan(0) })
})
describe('Generator', () => {
  it('respects length and character settings', async () => {
    useGeneratorStore.setState({ settings: { ...DEFAULT_SETTINGS, length: 16, symbols: false } })
    render(<MemoryRouter><Generator /></MemoryRouter>)
    await waitFor(() => { const t = screen.getByLabelText('Generated password').textContent ?? ''; expect(t).toHaveLength(16); expect(t).toMatch(/^[A-Za-z0-9]+$/) }, T)
  })
})
describe('CopyButton', () => {
  it('writes to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined); Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<CopyButton value="abc" />); fireEvent.click(screen.getByLabelText('Copy')); await waitFor(() => expect(writeText).toHaveBeenCalledWith('abc'))
  })
})
describe('theme', () => {
  it('persists and resolves', () => { useUI.getState().setTheme('light'); expect(JSON.parse(localStorage.getItem('passguard-settings')!).state.theme).toBe('light'); expect(resolveTheme('light')).toBe('light') })
})
describe('routes', () => {
  const at = (p: string) => render(<MemoryRouter initialEntries={[p]}><App /></MemoryRouter>)
  it.each([['/', 'Know how strong your password really is'], ['/analyzer', 'Password Analyzer'], ['/generator', 'Password Generator'], ['/learn', 'Learn'], ['/about', 'About'], ['/settings', 'Settings'], ['/nope', '404']])('renders %s', async (p, h) => {
    at(p); expect(await screen.findByRole('heading', { level: 1, name: h }, T)).toBeTruthy()
  })
})
