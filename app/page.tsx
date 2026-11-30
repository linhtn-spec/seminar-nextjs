import Link from 'next/link'
import { Activity, AppWindow, BarChart2, ChartNoAxesColumnIncreasing, Cpu, Database, Image as ImageIcon, Images, Layers, Play, Server } from 'lucide-react'
import benchmarkReport from '../reports/benchmark.json'
import { strategies, strategyNames } from '../lib/rendering'

const icons = { CSR: AppWindow, SSR: Server, SSG: Database }
const tones = { CSR: 'water', SSR: 'fire', SSG: 'leaf' }
const labLinks = [
  { href: '/components', title: 'Server & Client', desc: 'Ranh giới component và Hydration', icon: Layers, tone: 'water' },
  { href: '/labs/js-before', title: 'Tối ưu tải JS', desc: 'So sánh Trước / Sau dùng dynamic()', icon: Cpu, tone: 'fire' },
  { href: '/labs/banner-before', title: 'Banner priority', desc: 'Tải sớm banner & WebP (LCP)', icon: ImageIcon, tone: 'electric' },
  { href: '/lazy-load', title: 'Lazy load ảnh', desc: 'Chỉ tải ảnh khi cuộn vào khung nhìn', icon: Images, tone: 'leaf' },
  { href: '/performance', title: 'Memo & Server State', desc: 'React.memo và cache TanStack Query', icon: Activity, tone: 'water' },
  { href: '/benchmark#before-after', title: 'Benchmark Lighthouse', desc: 'Bảng số đo CSR/SSR/SSG & Trước/Sau', icon: ChartNoAxesColumnIncreasing, tone: 'fire' },
] as const

const m = benchmarkReport.medians
const jsPct = Math.round(((m['js-after'].jsBytes - m['js-before'].jsBytes) / m['js-before'].jsBytes) * 100)
const tbtPct = Math.round(((m['js-after'].tbt - m['js-before'].tbt) / m['js-before'].tbt) * 100)
const lcpPct = Math.round(((m['banner-after'].lcp - m['banner-before'].lcp) / m['banner-before'].lcp) * 100)

export default function Home() {
  return <>
    <div className="topline"><span>Tối ưu chỉ số Lighthouse</span><span>Seminar Next.js</span></div>
    <header className="hero">
      <div className="hero-content">
        <p className="eyebrow">FRONTEND ROADMAP · CORE WEB VITALS</p>
        <h1>Pokédex Lab</h1>
        <p>Thực hành chọn kiến trúc rendering và tối ưu chỉ số Performance, LCP, TBT, CLS đo bằng Lighthouse.</p>
        <Link className="button hero-button" href="/visualizer" prefetch={false}><Play size={16} /> Mở mô phỏng rendering</Link>
      </div>
    </header>
    <section className="section" aria-labelledby="strategies-heading">
      <div className="section-heading"><div><h2 id="strategies-heading">Chiến lược rendering</h2><p>Cùng một Pokédex, ba cách tạo nội dung.</p></div></div>
      <div className="strategy-grid">
        {strategyNames.map((name) => {
          const Icon = icons[name]
          return <Link prefetch={false} href={`/${name.toLowerCase()}`} className="strategy-card" key={name}>
            <div className={`strategy-icon tone-${tones[name]}`}><Icon size={21} aria-hidden /></div>
            <div><h3>{name}</h3><p>{strategies[name].title}</p></div>
          </Link>
        })}
      </div>
    </section>
    <section className="section" aria-labelledby="labs-heading">
      <div className="section-heading"><div><h2 id="labs-heading">Thực nghiệm tối ưu &amp; đo Lighthouse</h2><p>Mở nhanh từng phần demo tương ứng với slide trình bày.</p></div></div>
      <div className="strategy-grid">
        {labLinks.map(({ href, title, desc, icon: Icon, tone }) => (
          <Link prefetch={false} href={href} className="strategy-card" key={href}>
            <div className={`strategy-icon tone-${tone}`}><Icon size={21} aria-hidden /></div>
            <div><h3>{title}</h3><p>{desc}</p></div>
          </Link>
        ))}
      </div>
    </section>
    <section className="section" aria-labelledby="metrics-summary-heading">
      <div className="section-heading">
        <div>
          <h2 id="metrics-summary-heading">Kết quả tối ưu chỉ số nổi bật (Lighthouse)</h2>
          <p>Trung vị 3 lượt đo production mobile trên cùng 9 Pokémon Kanto.</p>
        </div>
        <Link className="button primary" href="/benchmark#before-after" prefetch={false}>
          <BarChart2 size={16} aria-hidden /> Xem bảng Trước / Sau
        </Link>
      </div>
      <dl className="strategy-grid vitals">
        <div className="panel">
          <dt>Tách JS (dynamic &amp; Server)</dt>
          <dd>
            Performance {Math.round(m['js-before'].score)} → {Math.round(m['js-after'].score)} · JS {(m['js-before'].jsBytes / 1024).toFixed(1)} → {(m['js-after'].jsBytes / 1024).toFixed(1)} kB ({jsPct}%) · TBT {Math.round(m['js-before'].tbt)} → {Math.round(m['js-after'].tbt)} ms ({tbtPct}%).
          </dd>
        </div>
        <div className="panel">
          <dt>Banner priority &amp; WebP</dt>
          <dd>
            LCP {Math.round(m['banner-before'].lcp)} → {Math.round(m['banner-after'].lcp)} ms ({lcpPct}%) · CLS {m['banner-after'].cls} · Performance {Math.round(m['banner-before'].score)} → {Math.round(m['banner-after'].score)}.
          </dd>
        </div>
        <div className="panel">
          <dt>So sánh CSR / SSR / SSG</dt>
          <dd>
            SSG đạt Performance {Math.round(m.ssg.score)}, TBT {Math.round(m.ssg.tbt)} ms, JS {(m.ssg.jsBytes / 1024).toFixed(1)} kB ({m.ssg.requests} req); CSR tốn {(m.csr.jsBytes / 1024).toFixed(1)} kB ({m.csr.requests} req).
          </dd>
        </div>
      </dl>
    </section>
  </>
}
