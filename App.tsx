
import React, { useState, useRef, useMemo, useEffect } from 'react';
import Fuse from 'fuse.js';
import { Layout } from './components/Layout';
import { AppMode, ClerkProfile, ClientProfile, SuggestionResult, Product } from './types';
import { getPharmacyAdvice } from './services/geminiService';

const CIMED_CATALOG: Product[] = [
  // Gripe e Respiratório
  { id: 'c1', name: 'Cimegripe 20 Cápsulas', category: 'Gripe e Resfriado', price: 17.80, stock: 54, description: 'Alívio completo de febre, dor e congestão nasal.', benefits: ['Ação rápida contra sintomas gripais', 'Fórmula 3 em 1 (analgésico, antitérmico e descongestionante)', 'Líder de mercado na categoria'], popularity: 100, promotion: 'Leve 3 Pague 2' },
  { id: 'c1-big', name: 'Cimegripe 40 Cápsulas (Pack Econômico)', category: 'Gripe e Resfriado', price: 29.90, stock: 30, description: 'Embalagem econômica para tratamento completo da família.', benefits: ['Melhor custo-benefício por cápsula', 'Ideal para estoque caseiro'], popularity: 40 },
  { id: 'c50', name: 'Cimegripe 77 Líquido 100ml', category: 'Gripe e Resfriado', price: 19.90, stock: 25, description: 'Fórmula líquida para alívio rápido de sintomas gripais.', benefits: ['Fácil deglutição', 'Sabor agradável', 'Ideal para quem tem dificuldade com cápsulas'], popularity: 85 },
  { id: 'c7', name: 'Ambroxol Xarope Adulto', category: 'Tosse e Catarro', price: 19.20, stock: 15, description: 'Expectorante para facilitar a eliminação de secreções pulmonares.', benefits: ['Ação expectorante eficaz', 'Alivia a tosse com catarro', 'Facilita a respiração'], popularity: 60, promotion: '20% de desconto na 2ª unidade' },
  { id: 'c11', name: 'Sinustrat Descongestionante', category: 'Respiratório', price: 16.50, stock: 30, description: 'Alívio rápido da congestão nasal e coriza.', popularity: 70 },
  { id: 'c21', name: 'Sorimed Spray Nasal', category: 'Higiene Nasal', price: 12.40, stock: 45, description: 'Solução para limpeza e hidratação das narinas.', popularity: 55 },
  { id: 'c25', name: 'Carbocisteína Cimed Xarope', category: 'Tosse e Catarro', price: 18.90, stock: 22, description: 'Fluidifica o muco, facilitando a expectoração.', popularity: 40 },
  { id: 'c27', name: 'Acetilcisteína 600mg (16 Env)', category: 'Respiratório', price: 34.50, stock: 18, description: 'Mucolítico potente para secreções densas.', popularity: 45 },
  { id: 'c30', name: 'Acebrofilina Adulto 120ml', category: 'Respiratório', price: 24.90, stock: 12, description: 'Broncodilatador para asma e bronquite.', popularity: 30 },
  { id: 'c54', name: 'Soro Fisiológico Cimed 500ml', category: 'Higiene', price: 8.90, stock: 100, description: 'Para nebulização, limpeza de ferimentos e lentes.', popularity: 95 },

  // Dor e Inflamação
  { id: 'c4', name: 'Dipirona Cimed 500mg (10 cpr)', category: 'Dor e Febre', price: 4.90, stock: 120, description: 'Analgésico e antitérmico clássico.', benefits: ['Eficácia comprovada contra dor e febre', 'Baixo custo e alta disponibilidade', 'Seguro para uso adulto e pediátrico (sob orientação)'], popularity: 110 },
  { id: 'c4-big', name: 'Dipirona Cimed 500mg (30 cpr)', category: 'Dor e Febre', price: 11.50, stock: 50, description: 'Embalagem maior para dores recorrentes.', popularity: 60, promotion: 'Economize 20% nesta embalagem' },
  { id: 'c31', name: 'Paracetamol 750mg (10 cpr)', category: 'Dor e Febre', price: 8.50, stock: 90, description: 'Dose forte para dor intensa e febre.', popularity: 80 },
  { id: 'c6', name: 'Nevralgex 30 Comprimidos', category: 'Dor Muscular', price: 15.90, stock: 40, description: 'Relaxante muscular para tensões e torcicolos.', popularity: 75 },
  { id: 'c14', name: 'Nimesulida Cimed 100mg', category: 'Anti-inflamatório', price: 14.20, stock: 65, description: 'Para inflamações agudas e dores articulares.', popularity: 65 },
  { id: 'c32', name: 'Ibuprofeno Cimed 600mg', category: 'Anti-inflamatório', price: 16.90, stock: 35, description: 'Alívio de dor de dente e cólicas.', popularity: 50 },
  { id: 'c19', name: 'Diclofenaco Dietilamônio Gel', category: 'Tópico', price: 12.60, stock: 28, description: 'Gel para massagem em áreas inflamadas.', popularity: 45 },

  // Digestão e Estômago
  { id: 'c13', name: 'Gastrogel Suspensão 240ml', category: 'Digestão', price: 24.90, stock: 20, description: 'Antiacido para azia e queimação.', benefits: ['Alívio imediato da azia', 'Neutraliza o excesso de acidez', 'Sabor refrescante'], popularity: 55 },
  { id: 'c33', name: 'Omeprazol Cimed 20mg', category: 'Estômago', price: 18.20, stock: 50, description: 'Protetor gástrico para gastrite e refluxo.', popularity: 90, promotion: 'Leve 2 por R$ 30,00' },
  { id: 'c34', name: 'Simeticona Cimed Gotas', category: 'Digestão', price: 11.90, stock: 45, description: 'Alívio rápido de gases e estufamento.', popularity: 70 },
  { id: 'c35', name: 'Bisacodil Cimed (Laxante)', category: 'Digestão', price: 9.50, stock: 30, description: 'Para tratamento da prisão de ventre.', popularity: 35 },
  { id: 'c36', name: 'Hidróxido de Magnésio Cimed', category: 'Digestão', price: 13.80, stock: 25, description: 'Laxante suave e antiácido.', popularity: 40 },
  { id: 'c45', name: 'Dramimed 50mg (10 cpr)', category: 'Enjoo', price: 12.80, stock: 30, description: 'Para náuseas, vômitos e enjoo de viagens.', popularity: 50 },

  // Alergia e Pele
  { id: 'c5', name: 'Loratadina Cimed 10mg', category: 'Alergia', price: 13.40, stock: 35, description: 'Antialérgico que não causa sono.', benefits: ['Não causa sonolência', 'Alívio de rinite e urticária', 'Apenas uma dose por dia'], popularity: 85 },
  { id: 'c58', name: 'Desloratadina Cimed 5mg', category: 'Alergia', price: 22.90, stock: 20, description: 'Alívio prolongado de sintomas alérgicos.', popularity: 40 },
  { id: 'c8', name: 'Cimecort Creme 30g', category: 'Dermatológico', price: 21.50, stock: 12, description: 'Para micoses e inflamações de pele.', popularity: 30 },
  { id: 'c37', name: 'Cetoconazol Creme 20g', category: 'Dermatológico', price: 14.90, stock: 20, description: 'Antifúngico para micoses de pele.', popularity: 25 },
  { id: 'c52', name: 'Terbinafina Creme 20g', category: 'Dermatológico', price: 18.50, stock: 15, description: 'Tratamento de frieira e pé de atleta.', popularity: 20 },
  { id: 'c53', name: 'Clotrimazol Creme 20g', category: 'Dermatológico', price: 11.20, stock: 25, description: 'Tratamento de micoses e candidíase externa.', popularity: 25 },
  { id: 'c18', name: 'Neomicina + Bacitracina', category: 'Dermatológico', price: 10.80, stock: 50, description: 'Pomada antibiótica para cortes.', popularity: 60 },

  // Vitaminas e Saúde (Lavitan)
  { id: 'c2', name: 'Lavitan A-Z 60 Drágeas', category: 'Multivitamínico', price: 32.90, stock: 22, description: 'Energia e imunidade diária.', benefits: ['Mais de 20 vitaminas e minerais', 'Auxilia na imunidade e disposição', 'Zero açúcares e calorias'], popularity: 120, promotion: 'Combo Família: 30% OFF' },
  { id: 'c40', name: 'Lavitan Mulher 60 Cáps', category: 'Multivitamínico', price: 34.90, stock: 18, description: 'Vitaminas focadas na saúde feminina.', popularity: 105, promotion: 'Leve 2 Ganhe 1 Carmed' },
  { id: 'c41', name: 'Lavitan Homem 60 Cáps', category: 'Multivitamínico', price: 34.90, stock: 15, description: 'Vigor e imunidade masculina.', popularity: 95 },
  { id: 'c46', name: 'Lavitan Sênior 50+ 60 Cáps', category: 'Multivitamínico', price: 38.90, stock: 12, description: 'Suporte nutricional para idosos.', popularity: 70 },
  { id: 'c47', name: 'Lavitan Kids Melancia (Gummy)', category: 'Infantil', price: 29.90, stock: 20, description: 'Vitaminas em goma para crianças.', popularity: 80 },
  { id: 'c12', name: 'Lavitan Vitamina C 1g (Eferv)', category: 'Imunidade', price: 12.90, stock: 60, description: 'Reforço rápido de vitamina C.', popularity: 115, promotion: 'Pague 2 Leve 3' },
  { id: 'c17', name: 'Lavitan Melatonina (C/ 30)', category: 'Sono', price: 39.90, stock: 15, description: 'Auxilia na indução e qualidade do sono.', popularity: 85 },
  { id: 'c42', name: 'Lavitan Bio Complex', category: 'Premium', price: 49.90, stock: 10, description: 'Minerais quelatos de alta absorção.', popularity: 50 },

  // Saúde Íntima e Vermífugos
  { id: 'c39', name: 'Fluconazol Cimed 150mg', category: 'Saúde Feminina', price: 7.90, stock: 55, description: 'Tratamento de candidíase em dose única.', popularity: 90 },
  { id: 'c51', name: 'Isoconazol Creme Vaginal', category: 'Saúde Feminina', price: 26.80, stock: 10, description: 'Antifúngico ginecológico com aplicadores.', popularity: 20 },
  { id: 'c49', name: 'Dermafeme Sabonete Íntimo', category: 'Higiene', price: 16.90, stock: 24, description: 'Higiene íntima diária com pH equilibrado.', popularity: 45 },
  { id: 'c15', name: 'Albendazol Cimed 400mg', category: 'Vermífugo', price: 7.50, stock: 80, description: 'Tratamento contra diversos tipos de vermes.', popularity: 75 },
  { id: 'c44', name: 'Secnidazol Cimed 1000mg', category: 'Vermífugo', price: 14.20, stock: 40, description: 'Para amebíase e giardíase.', popularity: 35 },

  // Higiene e Bem-Estar
  { id: 'c10', name: 'Xô Inseto Spray 200ml', category: 'Repelente', price: 28.90, stock: 25, description: 'Proteção contra mosquitos (Dengue).', popularity: 110, promotion: 'Proteção Dobrada: 2 unidades por R$ 45,00' },
  { id: 'c3', name: 'Carmed Fini Beijos', category: 'Cuidado Labial', price: 26.50, stock: 8, description: 'Hidratante labial com aroma Fini.', benefits: ['Hidratação profunda e prolongada', 'Aroma exclusivo Fini Beijos', 'Previne o ressecamento dos lábios'], popularity: 130 },
  { id: 'c48', name: 'K-Med Gel Lubrificante 50g', category: 'Bem-Estar', price: 15.40, stock: 18, description: 'Lubrificante íntimo à base de água.', popularity: 65 },
  { id: 'c56', name: 'Curativos Cimed (C/ 10)', category: 'Primeiros Socorros', price: 3.50, stock: 50, description: 'Proteção para pequenos ferimentos.', popularity: 80 },
  { id: 'c57', name: 'Álcool em Gel Xô Inseto', category: 'Higiene', price: 12.90, stock: 30, description: 'Higienização das mãos com proteção.', popularity: 40 }
];

type ViewTab = 'landing' | 'consult' | 'catalog' | 'vendaPlus' | 'training' | 'benefits' | 'howItWorks' | 'differentials' | 'terms' | 'privacy' | 'help' | 'reports' | 'compare' | 'generics' | 'feedback' | 'aboutCimed';

const AboutCimedPage: React.FC<{ setViewTab: (tab: ViewTab) => void }> = ({ setViewTab }) => {
  return (
    <div className="animate-in fade-in duration-500 space-y-8 md:space-y-16 pb-12 md:pb-24 text-left">
      {/* Hero Section */}
      <div className="bg-[#003399] p-8 md:p-24 rounded-[2rem] md:rounded-[4rem] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[#FFD100] opacity-10 -skew-x-12 translate-x-20"></div>
        <div className="relative z-10 max-w-4xl">
          <div className="flex items-center gap-4 mb-6 md:mb-8">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-[#FFD100] rounded-xl md:rounded-2xl flex items-center justify-center text-2xl md:text-3xl shadow-2xl transform -rotate-6">🏢</div>
            <span className="bg-[#FFD100] text-[#003399] text-[8px] md:text-[10px] font-black px-3 md:px-4 py-1 rounded-full uppercase tracking-[0.2em] md:tracking-[0.3em]">Desde 1977</span>
          </div>
          <h2 className="text-3xl md:text-7xl font-black tracking-tighter leading-[1] md:leading-[0.9] mb-6 md:mb-8">
            Cimed: A Saúde que o <span className="text-[#FFD100]">Brasil</span> pode pagar.
          </h2>
          <p className="text-base md:text-xl text-blue-100 font-medium leading-relaxed max-w-2xl">
            Nascida no balcão de uma farmácia, a Cimed se tornou a 3ª maior farmacêutica do país, levando qualidade e acessibilidade para 98% das cidades brasileiras.
          </p>
        </div>
      </div>

      {/* Financial Highlights & Future Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border-2 border-[#003399]/10 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 text-6xl md:text-8xl font-black italic">R$</div>
          <div className="relative z-10 space-y-4 md:space-y-6">
            <h3 className="text-xl md:text-2xl font-black text-[#003399] uppercase tracking-tight">Performance Financeira</h3>
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-end gap-2 md:gap-3">
                <span className="text-4xl md:text-6xl font-black text-[#003399]">R$ 3 Bi</span>
                <span className="text-[10px] md:text-sm font-bold text-slate-400 mb-1 md:mb-2">Faturamento 2023</span>
              </div>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="bg-emerald-50 p-3 md:p-4 rounded-xl md:rounded-2xl border border-emerald-100">
                  <span className="block text-emerald-600 font-black text-lg md:text-xl">+25%</span>
                  <span className="text-[8px] md:text-[10px] font-black uppercase text-emerald-800 tracking-widest">Crescimento Anual</span>
                </div>
                <div className="bg-blue-50 p-3 md:p-4 rounded-xl md:rounded-2xl border border-blue-100">
                  <span className="block text-blue-600 font-black text-lg md:text-xl">R$ 1 Bi</span>
                  <span className="text-[8px] md:text-[10px] font-black uppercase text-blue-800 tracking-widest">Investimento em P&D</span>
                </div>
              </div>
              <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                A Cimed atingiu a marca histórica de 3 bilhões de reais em faturamento, consolidando-se como uma das gigantes do setor com lucro líquido em expansão constante.
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-[8px] md:text-[10px] font-black uppercase text-slate-400">
                  <span>Margem EBITDA</span>
                  <span className="text-[#003399]">32%</span>
                </div>
                <div className="h-1.5 md:h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#003399] w-[32%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#003399] p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-xl relative overflow-hidden group text-white">
          <div className="absolute top-0 right-0 p-6 opacity-10 text-6xl md:text-8xl font-black italic">🚀</div>
          <div className="relative z-10 space-y-4 md:space-y-6">
            <h3 className="text-xl md:text-2xl font-black text-[#FFD100] uppercase tracking-tight">Visão de Futuro: Rumo aos 5 Bi</h3>
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-end gap-2 md:gap-3">
                <span className="text-4xl md:text-6xl font-black text-[#FFD100]">R$ 5 Bi</span>
                <span className="text-[10px] md:text-sm font-bold text-blue-200 mb-1 md:mb-2">Meta 2025/2026</span>
              </div>
              <div className="space-y-3 md:space-y-4">
                <p className="text-xs md:text-sm text-blue-100 font-medium leading-relaxed opacity-80">
                  A estratégia "Cimed 5.0" foca em três pilares fundamentais para dobrar o tamanho da companhia nos próximos 24 meses:
                </p>
                <div className="space-y-2 md:space-y-3">
                  {[
                    { t: "Internacionalização", d: "Abertura de mercados na América Latina e EUA." },
                    { t: "Inovação em Higiene", d: "Lançamento de 150 novos SKUs em 2025." },
                    { t: "Omnichannel", d: "Integração total entre o balcão físico e o digital." }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-3 md:gap-4 items-start bg-white/5 p-3 md:p-4 rounded-xl md:rounded-2xl border border-white/10">
                      <span className="text-[#FFD100] font-black text-base md:text-lg">0{i+1}</span>
                      <div>
                        <p className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#FFD100]">{item.t}</p>
                        <p className="text-[9px] md:text-[11px] text-blue-200 font-medium leading-tight">{item.d}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Growth Visualization */}
      <div className="bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[4rem] border border-slate-100 shadow-sm space-y-8 md:space-y-10">
        <div className="text-center space-y-2">
          <h3 className="text-xl md:text-2xl font-black text-[#003399] uppercase tracking-tight">Crescimento Exponencial</h3>
          <p className="text-xs md:text-slate-500 font-medium">A evolução do faturamento que desafia o mercado.</p>
        </div>
        <div className="overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
          <div className="flex items-end justify-between gap-2 md:gap-4 h-48 md:h-64 min-w-[300px] md:max-w-2xl mx-auto px-4">
            {[
              { year: "2020", val: "1.2 Bi", h: "24%" },
              { year: "2021", val: "1.6 Bi", h: "32%" },
              { year: "2022", val: "1.9 Bi", h: "38%" },
              { year: "2023", val: "3.0 Bi", h: "60%" },
              { year: "2025 (Proj)", val: "5.0 Bi", h: "100%", highlight: true }
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 md:gap-4 group">
                <div className="relative w-full flex flex-col items-center">
                  <div className={`absolute -top-6 md:-top-8 text-[8px] md:text-[10px] font-black whitespace-nowrap transition-all group-hover:-top-8 md:group-hover:-top-10 ${bar.highlight ? 'text-[#003399]' : 'text-slate-400'}`}>
                    R$ {bar.val}
                  </div>
                  <div 
                    style={{ height: bar.h }} 
                    className={`w-full max-w-[24px] md:max-w-[40px] rounded-t-lg md:rounded-t-xl transition-all duration-1000 delay-${i*100} group-hover:opacity-80 ${bar.highlight ? 'bg-gradient-to-t from-[#003399] to-[#FFD100] shadow-[0_0_10px_rgba(255,209,0,0.4)] md:shadow-[0_0_20px_rgba(255,209,0,0.4)]' : 'bg-slate-200'}`}
                  ></div>
                </div>
                <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-widest text-center ${bar.highlight ? 'text-[#003399]' : 'text-slate-400'}`}>{bar.year}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: "Capital", value: "100%", sub: "Brasileiro", icon: "🇧🇷" },
          { label: "Presença", value: "98%", sub: "Das Farmácias", icon: "📍" },
          { label: "Portfólio", value: "+600", sub: "Produtos", icon: "💊" },
          { label: "Colaboradores", value: "5.000+", sub: "Em todo o país", icon: "👥" }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all text-center group">
            <div className="text-2xl md:text-3xl mb-2 md:mb-4 group-hover:scale-110 transition-transform">{stat.icon}</div>
            <div className="text-xl md:text-3xl font-black text-[#003399] mb-1">{stat.value}</div>
            <div className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</div>
            <div className="text-[8px] md:text-[10px] font-bold text-slate-300">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Our Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {[
          { title: "Qualidade", desc: "Processos rigorosos que garantem a eficácia de cada miligrama produzido.", icon: "🔬" },
          { title: "Acessibilidade", desc: "Preços justos para que a saúde não seja um privilégio, mas um direito.", icon: "💰" },
          { title: "Inovação", desc: "Investimento constante em novas fórmulas e parcerias disruptivas.", icon: "🚀" }
        ].map((pillar, i) => (
          <div key={i} className="bg-slate-50 p-8 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 hover:bg-white hover:shadow-2xl transition-all group">
            <div className="text-3xl md:text-4xl mb-4 md:mb-6 group-hover:rotate-12 transition-transform">{pillar.icon}</div>
            <h4 className="text-lg md:text-xl font-black text-[#003399] mb-2 md:mb-4">{pillar.title}</h4>
            <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">{pillar.desc}</p>
          </div>
        ))}
      </div>

      {/* Timeline Section */}
      <div className="space-y-8 md:space-y-12">
        <div className="text-center space-y-2 md:space-y-4">
          <h3 className="text-2xl md:text-4xl font-black text-slate-800 tracking-tighter">Marcos Históricos</h3>
          <p className="text-xs md:text-sm text-slate-500 font-medium">Uma trajetória de coragem, inovação e foco no povo brasileiro.</p>
        </div>

        <div className="relative px-2 md:px-0">
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-slate-100 -translate-x-1/2 hidden md:block"></div>
          
          <div className="space-y-8 md:space-y-12 relative">
            {[
              { year: "1977", title: "O Começo", desc: "João de Castro Marques funda a Cimed em São Paulo, com o sonho de democratizar o acesso a medicamentos.", side: "left", highlight: false },
              { year: "1999", title: "Era dos Genéricos", desc: "Com a Lei dos Genéricos, a Cimed acelera sua produção e se torna uma das pioneiras no setor.", side: "right", highlight: true },
              { year: "2008", title: "Lavitan", desc: "Lançamento da linha Lavitan, que viria a se tornar a marca de vitaminas mais vendida do Brasil.", side: "left", highlight: true },
              { year: "2012", title: "Nova Gestão", desc: "João Adibe Marques assume a presidência, trazendo uma visão moderna de marketing e expansão agressiva.", side: "right", highlight: false },
              { year: "2023", title: "Fenômeno Carmed", desc: "A colaboração Carmed Fini se torna um viral histórico, esgotando estoques e redefinindo o mercado labial.", side: "left", highlight: true }
            ].map((item, i) => (
              <div key={i} className={`flex flex-col md:flex-row items-center gap-6 md:gap-8 ${item.side === 'right' ? 'md:flex-row-reverse' : ''}`}>
                <div className="flex-1 w-full">
                  <div className={`p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-2 ${item.highlight ? 'bg-gradient-to-br from-[#FFD100]/20 to-[#FFD100]/5 border-[#FFD100] shadow-[0_10px_20px_-5px_rgba(255,209,0,0.2)] md:shadow-[0_20px_40px_-15px_rgba(255,209,0,0.3)] scale-[1.02] md:scale-105 relative z-20' : 'bg-white border-slate-100 shadow-sm'} ${item.side === 'left' ? 'md:text-right' : 'md:text-left'}`}>
                    {item.highlight && <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#FFD100] text-[#003399] text-[7px] md:text-[8px] font-black px-2 md:px-3 py-0.5 md:py-1 rounded-full uppercase tracking-widest shadow-lg">Marco Histórico</div>}
                    <span className={`font-black text-2xl md:text-4xl mb-1 md:mb-2 block ${item.highlight ? 'text-[#003399]' : 'text-[#FFD100]'}`}>{item.year}</span>
                    <h4 className="text-lg md:text-xl font-black text-[#003399] mb-2 md:mb-3">{item.title}</h4>
                    <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-medium">{item.desc}</p>
                  </div>
                </div>
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full border-4 border-white shadow-xl z-10 flex items-center justify-center text-white text-[10px] md:text-xs font-black shrink-0 hidden md:flex ${item.highlight ? 'bg-[#FFD100] text-[#003399] scale-125' : 'bg-[#003399]'}`}>
                  {i + 1}
                </div>
                <div className="flex-1 hidden md:block"></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infrastructure Section */}
      <div className="bg-slate-900 rounded-[2rem] md:rounded-[4rem] p-8 md:p-20 text-white overflow-hidden relative">
        <div className="max-w-4xl mx-auto relative z-10 text-center space-y-8 md:space-y-12">
          <div className="space-y-6 md:space-y-8">
            <h3 className="text-2xl md:text-5xl font-black tracking-tight leading-tight">Complexo Industrial de Pouso Alegre</h3>
            <p className="text-blue-100/60 text-sm md:text-lg leading-relaxed max-w-2xl mx-auto">
              Localizada em Minas Gerais, nossa fábrica é uma das mais modernas da América Latina, com mais de 100.000 m² de área construída e capacidade para produzir bilhões de doses anualmente.
            </p>
            <div className="grid grid-cols-2 gap-4 md:gap-6 max-w-md mx-auto">
              <div className="bg-white/5 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-white/10">
                <span className="block text-xl md:text-2xl font-black text-[#FFD100] mb-1">100k m²</span>
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-blue-200">Área Construída</span>
              </div>
              <div className="bg-white/5 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-white/10">
                <span className="block text-xl md:text-2xl font-black text-[#FFD100] mb-1">600+</span>
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-blue-200">SKUs Ativos</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-[#FFD100] p-8 md:p-12 rounded-[2rem] md:rounded-[3rem] text-[#003399] text-center space-y-4 md:space-y-6">
        <h3 className="text-2xl md:text-3xl font-black tracking-tighter">Orgulho de ser 100% Brasileira.</h3>
        <p className="text-xs md:text-base font-bold max-w-2xl mx-auto leading-relaxed">
          Trabalhamos todos os dias para que nenhum brasileiro fique sem tratamento por falta de dinheiro. Essa é a nossa missão, esse é o nosso DNA.
        </p>
        <button 
          onClick={() => setViewTab('catalog')}
          className="bg-[#003399] text-white px-8 md:px-10 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:scale-105 transition-transform shadow-xl active:scale-95"
        >
          Conheça nosso Portfólio
        </button>
      </div>
    </div>
  );
};

const FeedbackPage: React.FC<{ setViewTab: (tab: ViewTab) => void }> = ({ setViewTab }) => {
  const [submitted, setSubmitted] = useState(false);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="animate-in zoom-in duration-500 flex flex-col items-center justify-center py-20 text-center space-y-6">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-5xl animate-bounce">✅</div>
        <h2 className="text-3xl font-black text-[#003399]">Obrigado pelo seu Feedback!</h2>
        <p className="text-slate-500 font-medium max-w-md">Sua opinião é fundamental para continuarmos evoluindo a PharmaPro Cimed e ajudando você a dominar o balcão.</p>
        <button 
          onClick={() => setViewTab('landing')}
          className="bg-[#003399] text-white px-8 py-3 rounded-full font-black uppercase text-xs tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all"
        >
          Voltar ao Início
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 space-y-12 pb-24 text-left">
      <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl font-black italic select-none">F</div>
        <div className="max-w-3xl relative z-10">
          <h2 className="text-4xl md:text-5xl font-black text-[#003399] tracking-tighter mb-6">Sua opinião importa!</h2>
          <p className="text-lg text-slate-500 font-medium leading-relaxed">
            Queremos ouvir você, balconista. Como a <span className="text-[#003399] font-bold">PharmaPro Cimed</span> está impactando o seu trabalho?
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-8 bg-white p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-xl">
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-black text-slate-800 uppercase tracking-widest">1. Quão fácil é usar a plataforma no dia a dia?</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <label key={num} className="flex-1">
                  <input type="radio" name="ease" value={num} className="sr-only peer" required />
                  <div className="h-12 flex items-center justify-center rounded-xl border-2 border-slate-100 text-slate-400 font-black cursor-pointer peer-checked:border-[#FFD100] peer-checked:bg-[#FFD100]/10 peer-checked:text-[#003399] hover:bg-slate-50 transition-all">
                    {num}
                  </div>
                </label>
              ))}
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
              <span>Muito Difícil</span>
              <span>Muito Fácil</span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-black text-slate-800 uppercase tracking-widest">2. As sugestões de produtos ajudam você a vender mais?</label>
            <div className="flex gap-2">
              {['Não ajudam', 'Ajudam pouco', 'Ajudam muito'].map((option) => (
                <label key={option} className="flex-1">
                  <input type="radio" name="sales" value={option} className="sr-only peer" required />
                  <div className="h-12 flex items-center justify-center rounded-xl border-2 border-slate-100 text-slate-400 text-[10px] font-black cursor-pointer peer-checked:border-[#FFD100] peer-checked:bg-[#FFD100]/10 peer-checked:text-[#003399] hover:bg-slate-50 transition-all text-center px-2">
                    {option}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-black text-slate-800 uppercase tracking-widest">3. O Guia de Genéricos é útil para tirar dúvidas dos clientes?</label>
            <div className="flex gap-2">
              {['Sim', 'Não', 'Às vezes'].map((option) => (
                <label key={option} className="flex-1">
                  <input type="radio" name="generics" value={option} className="sr-only peer" required />
                  <div className="h-12 flex items-center justify-center rounded-xl border-2 border-slate-100 text-slate-400 text-[10px] font-black cursor-pointer peer-checked:border-[#FFD100] peer-checked:bg-[#FFD100]/10 peer-checked:text-[#003399] hover:bg-slate-50 transition-all text-center px-2">
                    {option}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-black text-slate-800 uppercase tracking-widest">4. O que poderíamos melhorar na PharmaPro Cimed?</label>
            <textarea 
              className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:border-[#FFD100] focus:ring-0 transition-all min-h-[120px] text-sm font-medium text-slate-600 placeholder:text-slate-300"
              placeholder="Sua sugestão é muito importante..."
            ></textarea>
          </div>
        </div>

        <button 
          type="submit"
          className="w-full bg-[#003399] text-white py-5 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all shadow-xl shadow-blue-900/10 hover:shadow-[#FFD100]/20 transform hover:-translate-y-1 active:translate-y-0"
        >
          Enviar Feedback
        </button>
      </form>
    </div>
  );
};

export default function App() {
  const [viewTab, setViewTab] = useState<ViewTab>('landing');
  const [mode, setMode] = useState<AppMode>(AppMode.STANDARD);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<Product[]>(CIMED_CATALOG);
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'outOfStock' | 'promotions'>('all');
  const [showSymptomsTooltip, setShowSymptomsTooltip] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [activeModule, setActiveModule] = useState<any | null>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [trainingSearch, setTrainingSearch] = useState('');
  const [selectedTrainingCategory, setSelectedTrainingCategory] = useState('Todos');
  const [academyTab, setAcademyTab] = useState<'courses' | 'simulations'>('courses');
  const [activeQuiz, setActiveQuiz] = useState<any | null>(null);
  const [reportsRole, setReportsRole] = useState<'clerk' | 'manager'>('clerk');
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [sortOption, setSortOption] = useState<'popularity' | 'price-asc' | 'price-desc' | 'name-asc'>('popularity');

  useEffect(() => {
    (window as any).setViewTab = setViewTab;
  }, []);

  const [clerk, setClerk] = useState<ClerkProfile>({
    name: 'João',
    experience: 'iniciante',
    location: 'São Paulo',
    pharmacyType: 'popular'
  });

  const [clientInput, setClientInput] = useState<ClientProfile>({
    symptoms: '',
    ageProfile: 'Adulto',
    notes: ''
  });

  const filteredCatalog = useMemo(() => {
    let result = catalog;

    if (stockFilter === 'available') {
      result = result.filter(p => p.stock > 0);
    } else if (stockFilter === 'outOfStock') {
      result = result.filter(p => p.stock === 0);
    } else if (stockFilter === 'promotions') {
      result = result.filter(p => !!p.promotion);
    }

    if (selectedCategory !== 'Todos') {
      result = result.filter(p => {
        if (selectedCategory === 'Gripe e Resfriado') {
          return ['Gripe e Resfriado', 'Tosse e Catarro', 'Respiratório', 'Higiene Nasal'].includes(p.category);
        }
        if (selectedCategory === 'Dor e Febre') {
          return ['Dor e Febre', 'Dor Muscular', 'Anti-inflamatório', 'Tópico'].includes(p.category);
        }
        if (selectedCategory === 'Vitaminas') {
          return ['Multivitamínico', 'Infantil', 'Imunidade', 'Sono', 'Premium'].includes(p.category);
        }
        if (selectedCategory === 'Digestão') {
          return ['Digestão', 'Estômago', 'Enjoo'].includes(p.category);
        }
        if (selectedCategory === 'Cuidados e Higiene') {
          return ['Alergia', 'Dermatológico', 'Cuidado Labial', 'Higiene', 'Saúde Feminina', 'Bem-Estar', 'Repelente', 'Primeiros Socorros'].includes(p.category);
        }
        if (selectedCategory === 'Outros') {
          return ['Vermífugo'].includes(p.category);
        }
        return p.category === selectedCategory;
      });
    }

    if (!searchTerm.trim()) {
      return [...result].sort((a: Product, b: Product) => {
        if (sortOption === 'price-asc') return a.price - b.price;
        if (sortOption === 'price-desc') return b.price - a.price;
        if (sortOption === 'name-asc') return a.name.localeCompare(b.name);
        return (b.popularity || 0) - (a.popularity || 0);
      });
    }

    const fuse = new Fuse(result, {
      keys: [
        { name: 'name', weight: 0.5 },
        { name: 'category', weight: 0.3 },
        { name: 'description', weight: 0.2 }
      ],
      threshold: 0.4,
      includeScore: true,
      ignoreLocation: true,
      useExtendedSearch: true
    });

    const searchResults = fuse.search(searchTerm).map(res => res.item);
    return [...searchResults].sort((a: any, b: any) => {
      if (sortOption === 'price-asc') return a.price - b.price;
      if (sortOption === 'price-desc') return b.price - a.price;
      if (sortOption === 'name-asc') return a.name.localeCompare(b.name);
      return (b.popularity || 0) - (a.popularity || 0);
    });
  }, [catalog, searchTerm, stockFilter, selectedCategory, sortOption]);

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientInput.symptoms.trim()) return;

    setLoading(true);
    setError(null);
    setShowSymptomsTooltip(false);
    try {
      const data = await getPharmacyAdvice(mode, clerk, clientInput, catalog);
      setResult(data);
      setViewTab('consult');
    } catch (err) {
      setError("Erro na conexão com a IA. Tente novamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderGenericsPage = () => (
    <div className="animate-in fade-in duration-500 space-y-12 pb-24 text-left">
      <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl font-black italic select-none">G</div>
        <div className="max-w-3xl relative z-10">
          <h2 className="text-4xl md:text-5xl font-black text-[#003399] tracking-tighter mb-6">O que são Medicamentos Genéricos?</h2>
          <p className="text-lg text-slate-500 font-medium leading-relaxed">
            Um medicamento genérico é aquele que contém o <span className="text-[#003399] font-bold">mesmo princípio ativo</span>, na mesma dose e forma farmacêutica, administrado pela mesma via e com a mesma indicação terapêutica do medicamento de referência.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl mb-4">🧪</div>
          <h3 className="text-xl font-black text-slate-800 mb-2">Bioequivalência</h3>
          <p className="text-sm text-slate-500 leading-relaxed">Garante que o genérico é absorvido na mesma velocidade e quantidade que o de referência, assegurando a mesma eficácia.</p>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-2xl mb-4">💰</div>
          <h3 className="text-xl font-black text-slate-800 mb-2">Economia Real</h3>
          <p className="text-sm text-slate-500 leading-relaxed">Por lei, os genéricos devem ser no mínimo 35% mais baratos que os de referência, pois não há gastos com pesquisa e marketing inicial.</p>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-2xl mb-4">✅</div>
          <h3 className="text-xl font-black text-slate-800 mb-2">Rigor da ANVISA</h3>
          <p className="text-sm text-slate-500 leading-relaxed">No Brasil, todos os genéricos passam por testes rigorosos de qualidade e são aprovados pela Agência Nacional de Vigilância Sanitária.</p>
        </div>
      </div>

      {/* Benefits and Cost-Effectiveness Section */}
      <div className="space-y-12">
        <div className="text-center space-y-4">
          <h3 className="text-3xl md:text-4xl font-black text-[#003399] tracking-tighter">Benefícios e Custo-Benefício</h3>
          <p className="text-slate-500 font-medium max-w-2xl mx-auto">Entenda por que os genéricos são a escolha inteligente para sua saúde e seu bolso.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-[#003399] to-[#001f5c] p-10 rounded-[3rem] text-white relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
            <h4 className="text-2xl font-black text-[#FFD100] mb-6 flex items-center gap-3">
              <span className="text-3xl">🌟</span> Vantagens para a Saúde
            </h4>
            <ul className="space-y-6">
              {[
                { t: "Mesma Eficácia", d: "Aprovados em testes de bioequivalência, garantem o mesmo efeito terapêutico." },
                { t: "Segurança Comprovada", d: "Utilizam princípios ativos já conhecidos e amplamente testados no mercado." },
                { t: "Acesso a Tratamentos", d: "Permitem que mais pessoas concluam tratamentos longos devido ao preço acessível." }
              ].map((item, i) => (
                <li key={i} className="flex gap-4 items-start">
                  <div className="w-6 h-6 rounded-full bg-[#FFD100] flex items-center justify-center text-[#003399] text-[10px] font-black shrink-0 mt-1">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-black text-sm uppercase tracking-widest text-[#FFD100]">{item.t}</p>
                    <p className="text-sm text-blue-100/80 font-medium leading-relaxed">{item.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-100 shadow-xl space-y-8">
            <h4 className="text-2xl font-black text-[#003399] mb-6 flex items-center gap-3">
              <span className="text-3xl">📈</span> Impacto no seu Bolso
            </h4>
            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Economia Mínima Garantida</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black text-[#003399]">35%</span>
                  <span className="text-sm font-bold text-slate-500">Menos que o de referência</span>
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  A ausência de custos com publicidade e o fato de a patente já ter expirado permitem que o fabricante repasse essa economia diretamente para você.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                    <span className="block text-emerald-600 font-black text-lg">R$ 0,00</span>
                    <span className="text-[9px] font-black uppercase text-emerald-800 tracking-widest">Custo de Marketing</span>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                    <span className="block text-emerald-600 font-black text-lg">R$ 0,00</span>
                    <span className="text-[9px] font-black uppercase text-emerald-800 tracking-widest">Custo de Patente</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-3xl font-black text-[#003399] tracking-tighter">Conteúdo Educativo em Vídeo</h3>
            <p className="text-slate-500 font-medium">Aprenda mais sobre a ciência e a legislação dos genéricos.</p>
          </div>
          <div className="hidden md:block">
            <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Atualizado 2024</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="group cursor-pointer">
            <div className="relative aspect-video rounded-[2rem] overflow-hidden border-4 border-white shadow-xl group-hover:shadow-2xl transition-all">
              <img 
                src="https://picsum.photos/seed/generic1/800/450" 
                alt="Thumbnail Vídeo 1" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="w-16 h-16 bg-[#FFD100] rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
                  <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-[#003399] border-b-[10px] border-b-transparent ml-1"></div>
                </div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                <p className="text-white font-black text-sm">A Ciência por trás da Bioequivalência</p>
                <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">Duração: 04:20</p>
              </div>
            </div>
          </div>

          <div className="group cursor-pointer">
            <div className="relative aspect-video rounded-[2rem] overflow-hidden border-4 border-white shadow-xl group-hover:shadow-2xl transition-all">
              <img 
                src="https://picsum.photos/seed/generic2/800/450" 
                alt="Thumbnail Vídeo 2" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="w-16 h-16 bg-[#FFD100] rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
                  <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-[#003399] border-b-[10px] border-b-transparent ml-1"></div>
                </div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                <p className="text-white font-black text-sm">História dos Genéricos no Brasil</p>
                <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">Duração: 06:15</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[3.5rem] p-10 md:p-16 text-white">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h3 className="text-3xl font-black tracking-tight leading-tight">Estatísticas e Uso no Brasil 🇧🇷</h3>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="text-4xl font-black text-[#FFD100]">35%</div>
                <p className="text-sm text-slate-400 font-medium">Participação de mercado em volume de vendas no Brasil (Pró-Genéricos).</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-black text-[#FFD100]">R$ 240bi</div>
                <p className="text-sm text-slate-400 font-medium">Economia gerada para os brasileiros desde a criação da Lei dos Genéricos em 1999.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-black text-[#FFD100]">90%</div>
                <p className="text-sm text-slate-400 font-medium">Das doenças mais comuns podem ser tratadas com medicamentos genéricos disponíveis.</p>
              </div>
            </div>
          </div>
          <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10">
            <h4 className="text-[#FFD100] font-black uppercase text-xs mb-6 tracking-widest">Cenário Global 🌎</h4>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span>Estados Unidos (EUA)</span>
                  <span className="text-[#FFD100]">90%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#FFD100] w-[90%]"></div>
                </div>
                <p className="text-[10px] text-slate-400">Dos medicamentos prescritos são genéricos, gerando trilhões em economia.</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span>Alemanha</span>
                  <span className="text-[#FFD100]">80%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#FFD100] w-[80%]"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span>Reino Unido</span>
                  <span className="text-[#FFD100]">75%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#FFD100] w-[75%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#003399] p-12 rounded-[3rem] text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-6">Como identificar um Genérico?</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-[#FFD100] text-[#003399] rounded-lg flex items-center justify-center font-black shrink-0">G</div>
                <p className="text-sm leading-relaxed">A embalagem deve conter uma <span className="font-bold">faixa amarela</span> com a letra "G" em azul, escrita "Medicamento Genérico".</p>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-[#FFD100] text-[#003399] rounded-lg flex items-center justify-center font-black shrink-0">📋</div>
                <p className="text-sm leading-relaxed">O nome do produto deve ser o <span className="font-bold">Princípio Ativo</span> (ex: Dipirona Sódica), não um nome comercial.</p>
              </div>
            </div>
            <div className="bg-white/10 p-6 rounded-2xl border border-white/10">
              <p className="text-xs italic opacity-80">"A Lei 9.787 de 1999 foi um marco na saúde pública brasileira, democratizando o acesso a tratamentos de alta qualidade para todas as classes sociais."</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDifferentialsPage = () => (
    <div className="animate-in fade-in duration-500 space-y-12 pb-24 text-left">
      <div className="text-center space-y-4 pt-8">
        <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#FFD100]">Diferenciais de Mercado</h2>
        <p className="text-4xl md:text-5xl font-black text-slate-800 tracking-tighter leading-none">Por que o <span className="text-[#003399]">PharmaPro</span> é único?</p>
        <p className="text-slate-500 font-medium max-w-2xl mx-auto text-center">Nossa tecnologia não é apenas um chat, é uma arma estratégica de faturamento.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
            <div className="w-14 h-14 bg-[#003399] rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:rotate-12 transition-transform">💎</div>
            <h3 className="text-xl font-black text-[#003399] mb-4">Motor Gemini 3 Pro Elite</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
               Utilizamos a versão mais avançada da IA do Google, otimizada especificamente com a linguagem técnica do varejo farmacêutico brasileiro. Respostas em milissegundos com precisão clínica.
            </p>
         </div>
         <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
            <div className="w-14 h-14 bg-[#FFD100] rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:rotate-12 transition-transform">💊</div>
            <h3 className="text-xl font-black text-[#003399] mb-4">DNA Cimed Integrado</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
               Diferente de IAs genéricas, o PharmaPro "pensa" como a Cimed. Ele conhece cada gramatura do Lavitan, cada aroma do Carmed e sabe exatamente quando sugerir o Cimegripe ideal.
            </p>
         </div>
         <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:rotate-12 transition-transform">🧠</div>
            <h3 className="text-xl font-black text-[#003399] mb-4">Neuro-Scripts Persuasivos</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
               Não entregamos apenas nomes de remédios. Entregamos o argumento psicológico que remove a barreira do preço e foca no benefício imediato da saúde e prevenção.
            </p>
         </div>
         <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
            <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:rotate-12 transition-transform">🚀</div>
            <h3 className="text-xl font-black text-[#003399] mb-4">Aceleração de Carreira</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
               Um balconista com PharmaPro performa como um profissional com 10 anos de experiência. É a ferramenta definitiva para quem quer ser o destaque na sua unidade.
            </p>
         </div>
      </div>

      <div className="bg-[#003399] p-12 md:p-20 rounded-[4rem] text-white overflow-hidden relative">
         <div className="absolute top-0 right-0 w-1/2 h-full bg-[#FFD100] opacity-5 -skew-x-12 translate-x-20"></div>
         <div className="relative z-10 grid md:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
               <h3 className="text-4xl font-black tracking-tight leading-tight">O Fim das Oportunidades Perdidas.</h3>
               <p className="text-blue-100 text-lg opacity-80">Quantas vezes você deixou de vender uma vitamina porque não sabia como abordar? O PharmaPro elimina a dúvida e te dá segurança total.</p>
               <div className="flex gap-4">
                  <div className="flex-1 bg-white/10 p-6 rounded-3xl border border-white/10">
                     <span className="block text-3xl font-black text-[#FFD100] mb-1">0%</span>
                     <span className="text-[10px] font-black uppercase tracking-widest text-blue-200">Custo para o Usuário</span>
                  </div>
                  <div className="flex-1 bg-white/10 p-6 rounded-3xl border border-white/10">
                     <span className="block text-3xl font-black text-[#FFD100] mb-1">100%</span>
                     <span className="text-[10px] font-black uppercase tracking-widest text-blue-200">Focado em Performance</span>
                  </div>
               </div>
            </div>
            <div className="bg-white p-8 rounded-[3rem] text-slate-900 shadow-3xl transform rotate-2">
               <p className="text-[#003399] font-black text-xs uppercase tracking-widest mb-6">Case de Sucesso • Rede Popular</p>
               <div className="space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-xl">🛒</div>
                     <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Antes do PharmaPro</p>
                        <p className="font-bold text-slate-800">Ticket Médio: R$ 22,40</p>
                     </div>
                  </div>
                  <div className="h-px bg-slate-100 w-full"></div>
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-[#FFD100]/20 rounded-full flex items-center justify-center text-xl">🔥</div>
                     <div>
                        <p className="text-[10px] text-[#003399] font-bold uppercase tracking-tight">Com PharmaPro Elite</p>
                        <p className="font-black text-indigo-600">Ticket Médio: R$ 58,90</p>
                     </div>
                  </div>
               </div>
               <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-center">
                  <span className="text-emerald-500 font-black text-xl">+162% de Eficiência</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );

  const renderHowItWorksPage = () => (
    <div className="animate-in fade-in duration-500 space-y-12 pb-24 text-left">
      <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl font-black italic select-none">IA</div>
        <div className="max-w-3xl relative z-10">
          <h2 className="text-4xl md:text-5xl font-black text-[#003399] tracking-tighter mb-6">Como o PharmaPro funciona?</h2>
          <p className="text-lg text-slate-500 font-medium leading-relaxed">
            Nossa plataforma utiliza o motor de inteligência artificial <span className="text-indigo-600 font-bold">Gemini 3 Pro</span> integrado ao catálogo estratégico da Cimed para transformar o atendimento de balcão em uma experiência de alta performance.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { 
            step: "01", 
            title: "Input de Sintomas", 
            desc: "Você digita exatamente o que o cliente relatou no balcão, sem filtros.", 
            icon: "✍️",
            color: "border-blue-200 bg-blue-50"
          },
          { 
            step: "02", 
            title: "Análise Neural", 
            desc: "A IA processa o relato e cruza com farmacologia básica e o estoque Cimed.", 
            icon: "🧬",
            color: "border-indigo-200 bg-indigo-50"
          },
          { 
            step: "03", 
            title: "Sugestão de Combo", 
            desc: "O sistema gera o tratamento ideal e uma vitamina/complemento para cross-selling.", 
            icon: "📦",
            color: "border-emerald-200 bg-emerald-50"
          },
          { 
            step: "04", 
            title: "Script de Venda", 
            desc: "Você recebe o pitch pronto para falar com o cliente e fechar a venda de elite.", 
            icon: "🗣️",
            color: "border-yellow-200 bg-yellow-50"
          }
        ].map((item, i) => (
          <div key={i} className={`p-8 rounded-[2.5rem] border ${item.color} flex flex-col items-start gap-4 hover:scale-105 transition-transform duration-300 shadow-sm`}>
            <span className="text-4xl">{item.icon}</span>
            <div className="text-xs font-black uppercase tracking-widest text-slate-400">{item.step}</div>
            <h3 className="text-lg font-black text-slate-800">{item.title}</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-10 md:p-16 text-white grid md:grid-cols-2 gap-12 items-center">
         <div className="space-y-6">
            <h3 className="text-3xl font-black tracking-tight">O "Cérebro" por trás das vendas</h3>
            <p className="text-slate-400 font-medium leading-relaxed">
              Diferente de sistemas comuns, o PharmaPro não apenas lista produtos. Ele entende a dor do cliente. Se ele tem gripe, a IA sabe que a imunidade vai cair, por isso sugere Lavitan. Se ele tem azia, sugere Simeticona para o estufamento. É <span className="text-white font-bold">Lógica de Venda Aplicada</span>.
            </p>
            <ul className="space-y-4">
               {["Análise de 50+ itens Cimed em milissegundos", "Geração de scripts persuasivos personalizados", "Prevenção de erros de indicação básica", "Foco total em aumento de Ticket Médio"].map((feat, i) => (
                  <li key={i} className="flex gap-3 items-center text-sm font-bold">
                    <span className="text-emerald-500">✔</span> {feat}
                  </li>
               ))}
            </ul>
         </div>
         <div className="relative">
            <div className="bg-indigo-600/20 rounded-[2.5rem] border border-indigo-500/30 p-8 backdrop-blur-sm">
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-2xl">🧠</div>
                  <div className="h-2 flex-1 bg-white/10 rounded-full overflow-hidden">
                     <div className="h-full bg-indigo-400 w-3/4 animate-pulse"></div>
                  </div>
               </div>
               <div className="space-y-3">
                  <div className="h-4 bg-white/5 rounded-lg w-full"></div>
                  <div className="h-4 bg-white/5 rounded-lg w-5/6"></div>
                  <div className="h-4 bg-white/5 rounded-lg w-4/6"></div>
               </div>
               <div className="mt-8 flex justify-center">
                  <span className="bg-emerald-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">Processamento Otimizado</span>
               </div>
            </div>
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#FFD100] rounded-3xl -z-10 rotate-12 shadow-2xl"></div>
         </div>
      </div>
    </div>
  );

  const renderTrainingPage = () => {
    const courses = [
      { id: 'farma', title: "Farmacologia de Balcão", modules: 12, time: "4h", icon: "💊", color: "bg-blue-500", desc: "Aprenda a função de cada ativo do catálogo Cimed.", category: "Técnico" },
      { id: 'neuro', title: "Neurovendas e Persuasão", modules: 8, time: "3h", icon: "🧠", color: "bg-indigo-500", desc: "Técnicas psicológicas para fechar combos sem pressão.", category: "Vendas" },
      { id: 'lavitan', title: "A Grande Família Lavitan", modules: 15, time: "5h", icon: "⚡", color: "bg-yellow-500", desc: "Guia completo de suplementação e imunidade.", category: "Produtos" },
      { id: 'socorros', title: "Primeiros Socorros no Balcão", modules: 6, time: "2h", icon: "🩹", color: "bg-red-500", desc: "Como agir em situações de emergência básica.", category: "Técnico" },
      { id: 'etica', title: "Ética e Legislação", modules: 5, time: "1h", icon: "⚖️", color: "bg-slate-500", desc: "O que você pode e não pode fazer no atendimento.", category: "Carreira" },
      { id: 'materno', title: "Cuidado Materno-Infantil", modules: 10, time: "3h", icon: "👶", color: "bg-pink-500", desc: "Atendimento especializado para mães e bebês.", category: "Técnico" },
      { id: 'estoque', title: "Gestão de Estoque", modules: 7, time: "2h", icon: "📦", color: "bg-emerald-500", desc: "Como organizar e otimizar o estoque da sua farmácia.", category: "Operacional" },
      { id: 'excelencia', title: "Atendimento de Excelência", modules: 9, time: "3h", icon: "🌟", color: "bg-amber-500", desc: "Transforme clientes em fãs da sua farmácia.", category: "Vendas" },
      { id: 'incentivos', title: "Incentivos e Metas", modules: 4, time: "1.5h", icon: "💰", color: "bg-emerald-600", desc: "Como bater metas e ganhar mais comissões.", category: "Carreira" }
    ];

    const COURSE_MODULES_DATA: Record<string, any[]> = {
      farma: [
        { id: 'farma-1', title: "Introdução à Farmacologia", duration: "20min", status: "completed" },
        { id: 'farma-2', title: "Analgésicos e Antitérmicos", duration: "45min", status: "completed" },
        { id: 'farma-3', title: "Anti-inflamatórios Não Esteroidais", duration: "50min", status: "completed" },
        { id: 'farma-4', title: "Antibióticos: Uso e Orientações", duration: "60min", status: "current" },
        { id: 'farma-5', title: "Interações Medicamentosas Comuns", duration: "40min", status: "current" }
      ],
      neuro: [
        { id: 'neuro-1', title: "Gatilhos Mentais no Balcão", duration: "30min", status: "completed" },
        { id: 'neuro-2', title: "A Arte de Ouvir o Cliente", duration: "25min", status: "completed" },
        { id: 'neuro-3', title: "Contornando Objeções de Preço", duration: "40min", status: "current" },
        { id: 'neuro-4', title: "Fechamento de Combos Estratégicos", duration: "35min", status: "current" }
      ],
      lavitan: [
        { id: 'lavitan-1', title: "História e Qualidade Cimed", duration: "15min", status: "completed" },
        { id: 'lavitan-2', title: "Lavitan A-Z: O Carro Chefe", duration: "30min", status: "completed" },
        { id: 'lavitan-3', title: "Linha Infantil e Mastigáveis", duration: "25min", status: "completed" },
        { id: 'lavitan-4', title: "Suplementação para Atletas", duration: "40min", status: "current" },
        { id: 'lavitan-5', title: "Lavitan 50+: Cuidado Sênior", duration: "35min", status: "current" }
      ],
      socorros: [
        { id: 'socorros-1', title: "Avaliação Primária no Balcão", duration: "20min", status: "completed" },
        { id: 'socorros-2', title: "Desmaios e Crises Convulsivas", duration: "35min", status: "current" },
        { id: 'socorros-3', title: "Pequenos Ferimentos e Curativos", duration: "25min", status: "current" },
        { id: 'socorros-4', title: "Queimaduras e Insolação", duration: "30min", status: "current" }
      ],
      etica: [
        { id: 'etica-1', title: "Código de Ética Farmacêutica", duration: "40min", status: "completed" },
        { id: 'etica-2', title: "Sigilo Profissional e LGPD", duration: "30min", status: "current" },
        { id: 'etica-3', title: "Limites da Prescrição no Balcão", duration: "45min", status: "current" },
        { id: 'etica-4', title: "Responsabilidade Civil e Penal", duration: "50min", status: "current" }
      ],
      materno: [
        { id: 'materno-1', title: "Suplementação na Gestação", duration: "35min", status: "completed" },
        { id: 'materno-2', title: "Amamentação e Cuidados com o Seio", duration: "40min", status: "current" },
        { id: 'materno-3', title: "Cólicas e Dentição em Bebês", duration: "30min", status: "current" },
        { id: 'materno-4', title: "Higiene do Recém-Nascido", duration: "25min", status: "current" }
      ],
      estoque: [
        { id: 'estoque-1', title: "Curva ABC e Giro de Estoque", duration: "45min", status: "completed" },
        { id: 'estoque-2', title: "Recebimento e Conferência", duration: "30min", status: "current" },
        { id: 'estoque-3', title: "Armazenamento e FEFO/PVPS", duration: "40min", status: "current" },
        { id: 'estoque-4', title: "Inventário e Prevenção de Perdas", duration: "50min", status: "current" }
      ],
      excelencia: [
        { id: 'excelencia-1', title: "A Primeira Impressão no Balcão", duration: "20min", status: "completed" },
        { id: 'excelencia-2', title: "Comunicação Não-Verbal", duration: "30min", status: "current" },
        { id: 'excelencia-3', title: "Encantamento e Pós-Venda", duration: "35min", status: "current" },
        { id: 'excelencia-4', title: "Lidando com Clientes Difíceis", duration: "45min", status: "current" }
      ],
      incentivos: [
        { id: 'inc-1', title: "Entendendo as Comissões", duration: "20min", status: "completed" },
        { id: 'inc-2', title: "Foco em Produtos Estrela", duration: "25min", status: "current" },
        { id: 'inc-3', title: "Campanhas e Premiações Cimed", duration: "20min", status: "current" },
        { id: 'inc-4', title: "Plano de Carreira no Balcão", duration: "25min", status: "current" }
      ]
    };

    if (activeModule) {
      return (
        <div className={`animate-in fade-in zoom-in duration-500 space-y-6 md:space-y-8 pb-12 text-left ${isFocusMode ? 'fixed inset-0 z-[100] bg-white overflow-y-auto p-4 md:p-12' : ''}`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <button 
              onClick={() => {setActiveModule(null); setIsFocusMode(false)}}
              className="flex items-center gap-2 text-slate-500 hover:text-[#003399] font-black text-[10px] uppercase tracking-widest transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
              Voltar para Módulos
            </button>
            <button 
              onClick={() => setIsFocusMode(!isFocusMode)}
              className={`w-full sm:w-auto px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isFocusMode ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {isFocusMode ? 'Sair do Modo Foco' : 'Ativar Modo Foco'}
            </button>
          </div>

          <div className={`bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden ${isFocusMode ? 'max-w-4xl mx-auto' : ''}`}>
            <div className="bg-[#003399] p-6 md:p-12 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 md:p-10 opacity-10 text-6xl md:text-8xl font-black italic select-none">STUDY MODE</div>
               <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                    <p className="text-blue-200 text-[10px] font-black uppercase tracking-[0.3em]">Modo de Estudo Ativo</p>
                 </div>
                 <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tighter leading-none">{activeModule.title}</h2>
               </div>
            </div>
            
            <div className="p-6 md:p-12 prose prose-slate max-w-none">
              {activeModule.id === 'farma-1' ? (
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                    <h4 className="text-blue-900 font-black uppercase text-xs mb-2">O que você vai aprender</h4>
                    <p className="text-blue-800 text-sm font-medium leading-relaxed">Neste módulo introdutório, vamos desmistificar como os medicamentos interagem com o corpo humano e a importância do balconista entender a farmacocinética básica.</p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">1. Farmacocinética (O caminho)</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">Refere-se ao que o corpo faz com o fármaco. Lembre-se da sigla <strong>ADME</strong>:</p>
                      <ul className="space-y-2">
                        <li className="flex gap-3 text-sm text-slate-600"><strong>A</strong>bsorção: Entrada na corrente sanguínea.</li>
                        <li className="flex gap-3 text-sm text-slate-600"><strong>D</strong>istribuição: Chegada aos tecidos.</li>
                        <li className="flex gap-3 text-sm text-slate-600"><strong>M</strong>etabolismo: Transformação (geralmente no fígado).</li>
                        <li className="flex gap-3 text-sm text-slate-600"><strong>E</strong>liminação: Saída do corpo (rins/fezes).</li>
                      </ul>
                    </div>
                    <div className="bg-slate-50 p-8 rounded-[2rem] flex items-center justify-center text-6xl">🧪</div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-slate-800">2. Farmacodinâmica (A ação)</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">É o que o fármaco faz com o corpo. Como ele se liga aos receptores para produzir o efeito desejado (ex: alívio da dor).</p>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button 
                      onClick={() => {setActiveModule(null); setIsFocusMode(false)}}
                      className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-transform shadow-xl"
                    >
                      Concluir Módulo
                    </button>
                  </div>
                </div>
              ) : activeModule.id === 'farma-2' ? (
                <div className="space-y-8">
                  <div className="bg-amber-50 p-6 rounded-2xl border-l-4 border-amber-500">
                    <h4 className="text-amber-900 font-black uppercase text-xs mb-2">Foco no Balcão</h4>
                    <p className="text-amber-800 text-sm font-medium leading-relaxed">Analgésicos e Antitérmicos são os itens de maior giro. Entender a diferença entre Dipirona e Paracetamol é fundamental.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">💊 Dipirona (Cimegripe)</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">Potente analgésico e antitérmico. Excelente para dores moderadas a fortes e febre alta. <strong>Dica Cimed:</strong> Disponível em gotas, comprimidos e xarope.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">💊 Paracetamol (Bebecimed)</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">Seguro para gestantes e crianças (sob orientação). Menos agressivo ao estômago que a Dipirona em alguns casos.</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-[2rem] text-white">
                    <h4 className="text-[#FFD100] font-black uppercase text-xs mb-4 tracking-widest">🚨 Alerta de Segurança</h4>
                    <p className="text-sm text-slate-300 leading-relaxed italic">"Sempre pergunte se o cliente tem alergia a algum desses componentes. A Dipirona, embora eficaz, tem restrições em alguns países e perfis específicos de pacientes."</p>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button 
                      onClick={() => {setActiveModule(null); setIsFocusMode(false)}}
                      className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-transform shadow-xl"
                    >
                      Concluir Módulo
                    </button>
                  </div>
                </div>
              ) : activeModule.id === 'neuro-1' ? (
                <div className="space-y-8">
                  <div className="bg-indigo-50 p-6 rounded-2xl border-l-4 border-indigo-500">
                    <h4 className="text-indigo-900 font-black uppercase text-xs mb-2">Psicologia de Vendas</h4>
                    <p className="text-indigo-800 text-sm font-medium leading-relaxed">Gatilhos mentais são atalhos que o cérebro usa para tomar decisões. No balcão, eles ajudam a gerar confiança e urgência.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <h5 className="font-black text-slate-800 mb-2">🤝 Reciprocidade</h5>
                      <p className="text-xs text-slate-500">Ofereça uma dica de saúde antes de vender. O cliente se sentirá inclinado a retribuir comprando com você.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <h5 className="font-black text-slate-800 mb-2">⭐ Autoridade</h5>
                      <p className="text-xs text-slate-500">Use termos técnicos (explicando-os). Isso mostra que você domina o assunto e sabe o que está indicando.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <h5 className="font-black text-slate-800 mb-2">📉 Escassez</h5>
                      <p className="text-xs text-slate-500">"Este combo promocional do Lavitan é por tempo limitado". A urgência acelera a decisão.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <h5 className="font-black text-slate-800 mb-2">👥 Prova Social</h5>
                      <p className="text-xs text-slate-500">"Muitos clientes que levaram este xarope voltaram elogiando o resultado rápido".</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'lavitan-1' ? (
                <div className="space-y-8">
                  <div className="bg-yellow-50 p-6 rounded-2xl border-l-4 border-yellow-500">
                    <h4 className="text-yellow-900 font-black uppercase text-xs mb-2">DNA Cimed</h4>
                    <p className="text-yellow-800 text-sm font-medium leading-relaxed">A Cimed é a maior indústria farmacêutica do Brasil em volume. O Lavitan é o multivitamínico mais vendido do país.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Por que o Lavitan é líder?</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl text-center">
                        <span className="text-2xl block mb-2">🔬</span>
                        <p className="text-[10px] font-black uppercase text-slate-400">Qualidade</p>
                        <p className="text-xs font-bold text-slate-700">Fórmulas completas e testadas.</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl text-center">
                        <span className="text-2xl block mb-2">💰</span>
                        <p className="text-[10px] font-black uppercase text-slate-400">Acessibilidade</p>
                        <p className="text-xs font-bold text-slate-700">O melhor custo-benefício do mercado.</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl text-center">
                        <span className="text-2xl block mb-2">🇧🇷</span>
                        <p className="text-[10px] font-black uppercase text-slate-400">Orgulho</p>
                        <p className="text-xs font-bold text-slate-700">Empresa 100% brasileira.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'socorros-1' ? (
                <div className="space-y-8">
                  <div className="bg-red-50 p-6 rounded-2xl border-l-4 border-red-500">
                    <h4 className="text-red-900 font-black uppercase text-xs mb-2">Protocolo de Emergência</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">No balcão, você é a primeira linha de apoio. Manter a calma e saber o que avaliar pode salvar vidas.</p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-slate-800">O Método XABCDE</h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <div className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center font-black">X</div>
                        <p className="text-xs font-bold text-slate-700">Hemorragia Exanguinante (Controlar sangramentos graves primeiro).</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-black">A</div>
                        <p className="text-xs font-bold text-slate-700">Vias Aéreas (Verificar se a pessoa consegue respirar livremente).</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-black">B</div>
                        <p className="text-xs font-bold text-slate-700">Boa Ventilação (Observar a expansão do tórax).</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'socorros-2' ? (
                <div className="space-y-8">
                  <div className="bg-red-50 p-6 rounded-2xl border-l-4 border-red-500">
                    <h4 className="text-red-900 font-black uppercase text-xs mb-2">Emergências Neurológicas</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">Saber diferenciar um desmaio comum de uma crise convulsiva é vital para o atendimento correto e para acalmar os acompanhantes.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Desmaio (Síncope)</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">Perda súbita e breve da consciência. Geralmente por queda de pressão ou hipoglicemia.</p>
                      <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                        <p className="text-[10px] font-black text-emerald-700 uppercase mb-1">O que fazer:</p>
                        <p className="text-[10px] text-emerald-800 font-medium">Deite a pessoa de costas e eleve as pernas acima do nível do coração.</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Crise Convulsiva</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">Contrações musculares involuntárias e perda de consciência.</p>
                      <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                        <p className="text-[10px] font-black text-red-700 uppercase mb-1">O que fazer:</p>
                        <p className="text-[10px] text-red-800 font-medium">Proteja a cabeça, afaste objetos e NUNCA coloque nada na boca da pessoa.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'socorros-3' ? (
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                    <h4 className="text-blue-900 font-black uppercase text-xs mb-2">Primeiros Cuidados</h4>
                    <p className="text-blue-800 text-sm font-medium leading-relaxed">Ferimentos leves são comuns no dia a dia. A limpeza correta evita infecções e acelera a cicatrização.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Passo a Passo do Curativo</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                        <span className="text-2xl block mb-2">🧼</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">1. Limpeza</h5>
                        <p className="text-[10px] font-bold text-slate-700">Lave com soro fisiológico ou água corrente e sabão neutro.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                        <span className="text-2xl block mb-2">🧪</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">2. Antissepsia</h5>
                        <p className="text-[10px] font-bold text-slate-700">Use antissépticos que não ardem (ex: Clorexidina).</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                        <span className="text-2xl block mb-2">🩹</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">3. Proteção</h5>
                        <p className="text-[10px] font-bold text-slate-700">Cubra com gaze estéril ou curativos adesivos respiráveis.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'socorros-4' ? (
                <div className="space-y-8">
                  <div className="bg-orange-50 p-6 rounded-2xl border-l-4 border-orange-500">
                    <h4 className="text-orange-900 font-black uppercase text-xs mb-2">Lesões Térmicas</h4>
                    <p className="text-orange-800 text-sm font-medium leading-relaxed">Queimaduras e insolação exigem resfriamento imediato e hidratação intensa.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Graus de Queimadura</h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center font-black">1º</div>
                        <p className="text-xs font-bold text-slate-700">Vermelhidão e dor (ex: Sol). Resfrie com água fria.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center border-l-4 border-l-orange-500">
                        <div className="w-8 h-8 bg-orange-200 text-orange-700 rounded-lg flex items-center justify-center font-black">2º</div>
                        <p className="text-xs font-bold text-slate-700">Bolhas e dor intensa. NUNCA estoure as bolhas.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-[2rem] text-white">
                    <h4 className="text-[#FFD100] font-black uppercase text-xs mb-4 tracking-widest">🚨 Atenção: Insolação</h4>
                    <p className="text-sm text-slate-300 leading-relaxed italic">"Pele quente, seca, pulso rápido e confusão mental. É uma emergência médica. Chame o SAMU e resfrie a pessoa imediatamente."</p>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'estoque-1' ? (
                <div className="space-y-8">
                  <div className="bg-emerald-50 p-6 rounded-2xl border-l-4 border-emerald-500">
                    <h4 className="text-emerald-900 font-black uppercase text-xs mb-2">Gestão Inteligente</h4>
                    <p className="text-emerald-800 text-sm font-medium leading-relaxed">Uma farmácia lucrativa é aquela que não deixa dinheiro parado na prateleira nem perde vendas por falta de produto.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">A Curva ABC</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-6 bg-emerald-600 text-white rounded-2xl">
                        <h4 className="font-black text-2xl mb-1">A</h4>
                        <p className="text-[10px] font-black uppercase opacity-70 mb-3">Alta Importância</p>
                        <p className="text-xs font-medium">20% dos itens que geram 80% do faturamento. <strong>Ex: Cimegripe, Lavitan.</strong></p>
                      </div>
                      <div className="p-6 bg-emerald-400 text-white rounded-2xl">
                        <h4 className="font-black text-2xl mb-1">B</h4>
                        <p className="text-[10px] font-black uppercase opacity-70 mb-3">Média Importância</p>
                        <p className="text-xs font-medium">30% dos itens que geram 15% do faturamento.</p>
                      </div>
                      <div className="p-6 bg-emerald-200 text-emerald-800 rounded-2xl">
                        <h4 className="font-black text-2xl mb-1">C</h4>
                        <p className="text-[10px] font-black uppercase opacity-70 mb-3">Baixa Importância</p>
                        <p className="text-xs font-medium">50% dos itens que geram 5% do faturamento.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'estoque-2' ? (
                <div className="space-y-8">
                  <div className="bg-emerald-50 p-6 rounded-2xl border-l-4 border-emerald-500">
                    <h4 className="text-emerald-900 font-black uppercase text-xs mb-2">Porta de Entrada</h4>
                    <p className="text-emerald-800 text-sm font-medium leading-relaxed">O controle do estoque começa no exato momento em que o caminhão chega. Um erro no recebimento pode gerar prejuízos em cascata.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Checklist de Recebimento</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">📦</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Conferência Cega</h5>
                          <p className="text-xs text-slate-500">Conte os itens antes de olhar a nota fiscal para evitar vícios de confirmação.</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">📄</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Integridade da NF</h5>
                          <p className="text-xs text-slate-500">Verifique se os lotes e validades físicos batem exatamente com o que está registrado na nota.</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">🔍</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Inspeção Visual</h5>
                          <p className="text-xs text-slate-500">Procure por caixas amassadas, lacres rompidos ou sinais de umidade.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'estoque-3' ? (
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                    <h4 className="text-blue-900 font-black uppercase text-xs mb-2">Organização Estratégica</h4>
                    <p className="text-blue-800 text-sm font-medium leading-relaxed">Guardar um produto não é apenas colocá-lo na prateleira. É garantir que ele mantenha sua eficácia e seja vendido no tempo certo.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">A Regra de Ouro: FEFO</h3>
                      <p className="text-xs text-slate-500 leading-relaxed"><strong>First Expired, First Out</strong> (Primeiro que Vence, Primeiro que Sai). No Brasil, usamos a sigla <strong>PVPS</strong>.</p>
                      <div className="p-4 bg-blue-900 text-white rounded-2xl">
                        <p className="text-[10px] font-black uppercase opacity-70 mb-2">Como aplicar:</p>
                        <p className="text-xs font-medium italic">"Sempre coloque os produtos com validade mais próxima na frente ou em cima. Os novos devem ir para o fundo da prateleira."</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Condições de Guarda</h3>
                      <ul className="space-y-2">
                        <li className="p-3 bg-white border border-slate-100 rounded-xl text-[10px] font-bold text-slate-700 flex items-center gap-2">
                          <span className="text-blue-500">🌡️</span> Temperatura controlada (15°C a 30°C).
                        </li>
                        <li className="p-3 bg-white border border-slate-100 rounded-xl text-[10px] font-bold text-slate-700 flex items-center gap-2">
                          <span className="text-blue-500">☀️</span> Proteção contra luz solar direta.
                        </li>
                        <li className="p-3 bg-white border border-slate-100 rounded-xl text-[10px] font-bold text-slate-700 flex items-center gap-2">
                          <span className="text-blue-500">🧹</span> Limpeza e ventilação constantes.
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'estoque-4' ? (
                <div className="space-y-8">
                  <div className="bg-red-50 p-6 rounded-2xl border-l-4 border-red-500">
                    <h4 className="text-red-900 font-black uppercase text-xs mb-2">Saúde Financeira</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">O inventário é o momento da verdade. Ele revela se a sua gestão física está alinhada com o sistema e onde estão os gargalos.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Prevenção de Perdas</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">📉 Perdas por Validade</h5>
                        <p className="text-xs text-slate-500">Monitore itens que vencem em 3, 6 e 9 meses. Crie promoções ou trocas antecipadas com o fornecedor.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">🔍 Inventário Rotativo</h5>
                        <p className="text-xs text-slate-500">Não espere o fim do ano. Conte uma categoria de produtos por semana para manter o controle em dia.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-[2rem] text-white">
                    <h4 className="text-[#FFD100] font-black uppercase text-xs mb-4 tracking-widest">🚨 Alerta de Gestão</h4>
                    <p className="text-sm text-slate-300 leading-relaxed">"Um estoque bem gerido reduz em até 15% os custos operacionais da farmácia. Menos perdas significam mais lucro para reinvestir no time."</p>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'excelencia-1' ? (
                <div className="space-y-8">
                  <div className="bg-amber-50 p-6 rounded-2xl border-l-4 border-amber-500">
                    <h4 className="text-amber-900 font-black uppercase text-xs mb-2">Hospitalidade no Balcão</h4>
                    <p className="text-amber-800 text-sm font-medium leading-relaxed">A venda começa no momento em que o cliente entra na farmácia. Os primeiros 7 segundos definem a percepção de confiança.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Os 3 Pilares da Primeira Impressão</h3>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <span className="text-3xl block mb-4">😊</span>
                        <h5 className="font-black text-slate-800 mb-2">Sorriso e Olhar</h5>
                        <p className="text-xs text-slate-500">Demonstra disponibilidade e acolhimento imediato.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <span className="text-3xl block mb-4">👔</span>
                        <h5 className="font-black text-slate-800 mb-2">Apresentação</h5>
                        <p className="text-xs text-slate-500">Jaleco limpo e crachá visível transmitem profissionalismo.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <span className="text-3xl block mb-4">🗣️</span>
                        <h5 className="font-black text-slate-800 mb-2">Saudação Ativa</h5>
                        <p className="text-xs text-slate-500">"Bom dia! Como posso ajudar a cuidar da sua saúde hoje?"</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'etica-2' ? (
                <div className="space-y-8">
                  <div className="bg-slate-50 p-6 rounded-2xl border-l-4 border-slate-500">
                    <h4 className="text-slate-900 font-black uppercase text-xs mb-2">Privacidade de Dados</h4>
                    <p className="text-slate-800 text-sm font-medium leading-relaxed">Dados de saúde são considerados "dados sensíveis" pela LGPD. O sigilo profissional é a base da confiança entre o cliente e a farmácia.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Boas Práticas de Sigilo</h3>
                      <ul className="space-y-2">
                        <li className="text-xs text-slate-600"><strong>Discrição no Atendimento:</strong> Fale em tom de voz adequado para que outros clientes não ouçam detalhes do tratamento.</li>
                        <li className="text-xs text-slate-600"><strong>Destino de Receitas:</strong> Nunca deixe receitas ou dados de clientes expostos sobre o balcão.</li>
                        <li className="text-xs text-slate-600"><strong>Compartilhamento:</strong> Jamais comente sobre a saúde de um cliente com terceiros, mesmo conhecidos.</li>
                      </ul>
                    </div>
                    <div className="bg-slate-900 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center text-white">
                      <span className="text-5xl mb-4">🔒</span>
                      <p className="text-xs font-black text-blue-200 uppercase mb-2">LGPD na Prática</p>
                      <p className="text-[10px] text-blue-100 font-medium">O CPF solicitado para descontos deve ter finalidade clara e consentimento do cliente.</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'etica-3' ? (
                <div className="space-y-8">
                  <div className="bg-amber-50 p-6 rounded-2xl border-l-4 border-amber-500">
                    <h4 className="text-amber-900 font-black uppercase text-xs mb-2">Atuação Profissional</h4>
                    <p className="text-amber-800 text-sm font-medium leading-relaxed">Existe uma linha clara entre a indicação de MIPs (Medicamentos Isentos de Prescrição) e a prescrição médica. Conhecer esse limite evita o exercício ilegal da medicina.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">O que o Balconista PODE fazer:</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                        <h5 className="text-xs font-black text-emerald-600 uppercase mb-2">✅ Indicar MIPs</h5>
                        <p className="text-[10px] text-slate-600">Sugerir medicamentos para sintomas leves (dor, febre, azia) que não exigem receita.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                        <h5 className="text-xs font-black text-emerald-600 uppercase mb-2">✅ Orientar Posologia</h5>
                        <p className="text-[10px] text-slate-600">Explicar como tomar o medicamento conforme a bula ou prescrição apresentada.</p>
                      </div>
                    </div>
                    <h3 className="text-xl font-black text-slate-800 mt-8">O que o Balconista NÃO PODE fazer:</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm border-l-4 border-l-red-500">
                        <h5 className="text-xs font-black text-red-600 uppercase mb-2">❌ Diagnosticar</h5>
                        <p className="text-[10px] text-slate-600">Afirmar qual doença o cliente tem com base em sintomas complexos.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm border-l-4 border-l-red-500">
                        <h5 className="text-xs font-black text-red-600 uppercase mb-2">❌ Alterar Receitas</h5>
                        <p className="text-[10px] text-slate-600">Trocar o medicamento prescrito por outro sem a devida autorização técnica.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'etica-4' ? (
                <div className="space-y-8">
                  <div className="bg-red-50 p-6 rounded-2xl border-l-4 border-red-500">
                    <h4 className="text-red-900 font-black uppercase text-xs mb-2">Consequências Legais</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">Erros no balcão podem gerar processos civis (indenizações) e até penais (crimes contra a saúde pública). A responsabilidade é compartilhada.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Tipos de Responsabilidade</h3>
                    <div className="space-y-4">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm flex gap-4">
                        <span className="text-2xl">⚖️</span>
                        <div>
                          <h5 className="font-black text-slate-800">Responsabilidade Civil</h5>
                          <p className="text-xs text-slate-500">Dever de indenizar danos causados por negligência, imperícia ou imprudência.</p>
                        </div>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm flex gap-4">
                        <span className="text-2xl">🚔</span>
                        <div>
                          <h5 className="font-black text-slate-800">Responsabilidade Penal</h5>
                          <p className="text-xs text-slate-500">Enquadramento em crimes como exercício ilegal da profissão ou venda de produtos falsificados/vencidos.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-[2rem] text-white">
                    <h4 className="text-[#FFD100] font-black uppercase text-xs mb-4 tracking-widest">Mensagem Final</h4>
                    <p className="text-sm text-slate-300 leading-relaxed italic">"Trabalhar com ética é a melhor forma de proteger o cliente, a empresa e o seu próprio futuro profissional."</p>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'etica-1' ? (
                <div className="space-y-8">
                  <div className="bg-slate-50 p-6 rounded-2xl border-l-4 border-slate-500">
                    <h4 className="text-slate-900 font-black uppercase text-xs mb-2">Fundamentos Éticos</h4>
                    <p className="text-slate-800 text-sm font-medium leading-relaxed">A ética no balcão não é apenas uma obrigação legal, é o que garante a segurança do paciente e a longevidade da sua carreira.</p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-slate-800">Deveres do Balconista</h3>
                    <ul className="space-y-3">
                      <li className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">01</span>
                        <p className="text-xs font-medium text-slate-600">Nunca substituir uma prescrição médica sem a presença e autorização do farmacêutico responsável.</p>
                      </li>
                      <li className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">02</span>
                        <p className="text-xs font-medium text-slate-600">Respeitar o sigilo sobre as condições de saúde e tratamentos dos clientes.</p>
                      </li>
                      <li className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">03</span>
                        <p className="text-xs font-medium text-slate-600">Fornecer informações claras, precisas e baseadas em evidências (ou bulas oficiais).</p>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'materno-2' ? (
                <div className="space-y-8">
                  <div className="bg-pink-50 p-6 rounded-2xl border-l-4 border-pink-500">
                    <h4 className="text-pink-900 font-black uppercase text-xs mb-2">Amamentação</h4>
                    <p className="text-pink-800 text-sm font-medium leading-relaxed">A amamentação é um momento de conexão, mas pode trazer desafios físicos. O balconista deve orientar sobre o uso correto de pomadas e protetores.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Cuidados com as Mamas</h3>
                      <ul className="space-y-2">
                        <li className="text-xs text-slate-600"><strong>Pega Correta:</strong> A causa principal de fissuras é a pega incorreta do bebê.</li>
                        <li className="text-xs text-slate-600"><strong>Pomadas de Lanolina:</strong> Protegem e hidratam sem precisar remover antes da mamada.</li>
                        <li className="text-xs text-slate-600"><strong>Conchas de Amamentação:</strong> Ajudam a manter o bico arejado e protegido do atrito com a roupa.</li>
                      </ul>
                    </div>
                    <div className="bg-pink-100 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center">
                      <span className="text-5xl mb-4">🤱</span>
                      <p className="text-xs font-black text-pink-900 uppercase mb-2">Dica de Ouro</p>
                      <p className="text-[10px] text-pink-800 font-medium">O próprio leite materno passado no bico após a mamada ajuda na cicatrização natural.</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'materno-3' ? (
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                    <h4 className="text-blue-900 font-black uppercase text-xs mb-2">Fases do Bebê</h4>
                    <p className="text-blue-800 text-sm font-medium leading-relaxed">Cólicas e o nascimento dos dentes são fases que geram muito desconforto para o bebê e ansiedade para os pais.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Aliviando o Desconforto</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">💨 Cólicas</h5>
                        <p className="text-xs text-slate-500">Indique massagens (movimento de bicicleta) e o uso de Simeticona gotas sob orientação médica.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">🦷 Dentição</h5>
                        <p className="text-xs text-slate-500">Mordedores gelados e géis calmantes específicos para gengiva ajudam a reduzir a inflamação.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'materno-4' ? (
                <div className="space-y-8">
                  <div className="bg-emerald-50 p-6 rounded-2xl border-l-4 border-emerald-500">
                    <h4 className="text-emerald-900 font-black uppercase text-xs mb-2">Higiene e Proteção</h4>
                    <p className="text-emerald-800 text-sm font-medium leading-relaxed">A pele do recém-nascido é extremamente sensível. Produtos inadequados podem causar alergias e dermatites.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">O Enxoval de Higiene Ideal</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">✨</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Banho</h5>
                          <p className="text-xs text-slate-500">Sabonetes líquidos de pH neutro e glicerinados são os mais indicados.</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">✨</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Troca de Fralda</h5>
                          <p className="text-xs text-slate-500">Uso de algodão e água morna nos primeiros dias, seguido de pomadas preventivas de assaduras.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'materno-1' ? (
                <div className="space-y-8">
                  <div className="bg-pink-50 p-6 rounded-2xl border-l-4 border-pink-500">
                    <h4 className="text-pink-900 font-black uppercase text-xs mb-2">Cuidado Especial</h4>
                    <p className="text-pink-800 text-sm font-medium leading-relaxed">A gestação exige um aporte nutricional aumentado. O balconista deve saber orientar sobre a importância das vitaminas específicas.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Nutrientes Essenciais</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl">
                          <span className="text-xs font-black text-slate-700">Ácido Fólico</span>
                          <span className="text-[10px] font-bold text-pink-500 uppercase">Prevenção Tubo Neural</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl">
                          <span className="text-xs font-black text-slate-700">Ferro</span>
                          <span className="text-[10px] font-bold text-pink-500 uppercase">Prevenção Anemia</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl">
                          <span className="text-xs font-black text-slate-700">Ômega 3 (DHA)</span>
                          <span className="text-[10px] font-bold text-pink-500 uppercase">Desenv. Cerebral</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-pink-100 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center">
                      <span className="text-5xl mb-4">🤰</span>
                      <p className="text-xs font-black text-pink-900 uppercase mb-2">Dica Lavitan</p>
                      <p className="text-[10px] text-pink-800 font-medium">O <strong>Lavitan Gestante</strong> possui a dose exata recomendada para cada fase da gravidez.</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'lavitan-2' ? (
                <div className="space-y-8">
                  <div className="bg-yellow-50 p-6 rounded-2xl border-l-4 border-yellow-500">
                    <h4 className="text-yellow-900 font-black uppercase text-xs mb-2">Produto Estrela</h4>
                    <p className="text-yellow-800 text-sm font-medium leading-relaxed">O Lavitan A-Z é o multivitamínico mais reconhecido do Brasil. Entender sua composição ajuda a vender para o público certo.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Composição e Benefícios</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">Uma dose diária fornece as vitaminas e minerais essenciais que podem faltar na dieta moderna.</p>
                      <ul className="space-y-2">
                        <li className="text-xs text-slate-600"><strong>Vitamina C:</strong> Imunidade e energia.</li>
                        <li className="text-xs text-slate-600"><strong>Vitaminas do Complexo B:</strong> Metabolismo e foco.</li>
                        <li className="text-xs text-slate-600"><strong>Zinco e Selênio:</strong> Ação antioxidante.</li>
                      </ul>
                    </div>
                    <div className="bg-slate-50 p-8 rounded-[2rem] flex flex-col items-center justify-center">
                       <span className="text-6xl mb-4">💊</span>
                       <p className="text-xs font-black text-slate-400 uppercase">Lavitan A-Z</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'neuro-2' ? (
                <div className="space-y-8">
                  <div className="bg-indigo-50 p-6 rounded-2xl border-l-4 border-indigo-500">
                    <h4 className="text-indigo-900 font-black uppercase text-xs mb-2">Escuta Ativa</h4>
                    <p className="text-indigo-800 text-sm font-medium leading-relaxed">Ouvir é mais importante que falar. O cliente dá todas as pistas do que ele realmente precisa se você souber escutar.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Técnicas de Escuta</h3>
                    <div className="space-y-4">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm flex gap-4">
                        <span className="text-2xl">👂</span>
                        <div>
                          <h5 className="font-black text-slate-800">Não Interrompa</h5>
                          <p className="text-xs text-slate-500">Deixe o cliente terminar de explicar os sintomas ou a necessidade.</p>
                        </div>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm flex gap-4">
                        <span className="text-2xl">🤔</span>
                        <div>
                          <h5 className="font-black text-slate-800">Parafraseie</h5>
                          <p className="text-xs text-slate-500">"Então o senhor está sentindo essa dor há 3 dias, correto?". Isso mostra atenção.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setActiveModule(null)} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'farma-4' ? (
                <div className="space-y-8">
                  <div className="bg-red-50 p-6 rounded-2xl border-l-4 border-red-500">
                    <h4 className="text-red-900 font-black uppercase text-xs mb-2">Uso Racional</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">Antibióticos são medicamentos que combatem infecções bacterianas. O uso incorreto gera resistência bacteriana, um grave problema de saúde pública.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Orientações Fundamentais no Balcão</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">⏰ Horários Rígidos</h5>
                        <p className="text-xs text-slate-500">Explique que atrasar as doses permite que as bactérias se fortaleçam.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">📅 Ciclo Completo</h5>
                        <p className="text-xs text-slate-500">O cliente deve tomar até o fim, mesmo que os sintomas desapareçam antes.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-[2rem] text-white">
                    <h4 className="text-[#FFD100] font-black uppercase text-xs mb-4 tracking-widest">Legislação (RDC 20/2011)</h4>
                    <p className="text-sm text-slate-300 leading-relaxed">"A venda de antibióticos exige retenção de receita. Verifique sempre a validade (10 dias) e se todos os dados do paciente e prescritor estão corretos."</p>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'farma-5' ? (
                <div className="space-y-8">
                  <div className="bg-orange-50 p-6 rounded-2xl border-l-4 border-orange-500">
                    <h4 className="text-orange-900 font-black uppercase text-xs mb-2">Segurança do Paciente</h4>
                    <p className="text-orange-800 text-sm font-medium leading-relaxed">Interações ocorrem quando um medicamento altera o efeito de outro. Podem causar toxicidade ou falha no tratamento.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Interações Frequentes</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-orange-500 font-black">⚠️</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Antibióticos + Anticoncepcionais</h5>
                          <p className="text-xs text-slate-500">Alguns antibióticos podem reduzir a eficácia da pílula. Oriente o uso de método barreira (preservativo).</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-orange-500 font-black">⚠️</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Anti-inflamatórios + Anti-hipertensivos</h5>
                          <p className="text-xs text-slate-500">Podem elevar a pressão arterial e sobrecarregar os rins.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'neuro-3' ? (
                <div className="space-y-8">
                  <div className="bg-yellow-50 p-6 rounded-2xl border-l-4 border-yellow-500">
                    <h4 className="text-yellow-900 font-black uppercase text-xs mb-2">Valor vs Preço</h4>
                    <p className="text-yellow-800 text-sm font-medium leading-relaxed">O preço é o que o cliente paga, o valor é o que ele leva. Quando o cliente reclama do preço, ele ainda não entendeu o benefício.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Técnicas para Contornar Objeções</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">💰 Técnica da Ancoragem</h5>
                        <p className="text-xs text-slate-500">Mostre primeiro o valor do tratamento completo e depois o valor por dia. "Custa menos que um cafezinho para cuidar da sua saúde".</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">🛡️ Foco na Prevenção</h5>
                        <p className="text-xs text-slate-500">"Investir agora em imunidade com Lavitan é muito mais barato do que o custo de ficar doente e faltar ao trabalho".</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'neuro-4' ? (
                <div className="space-y-8">
                  <div className="bg-emerald-50 p-6 rounded-2xl border-l-4 border-emerald-500">
                    <h4 className="text-emerald-900 font-black uppercase text-xs mb-2">Ticket Médio de Elite</h4>
                    <p className="text-emerald-800 text-sm font-medium leading-relaxed">Vender um combo não é "empurrar" produtos, é oferecer uma solução completa para a necessidade do cliente.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Estrutura de um Combo Vencedor</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">01</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">O Alívio Imediato</h5>
                          <p className="text-xs text-slate-500">O medicamento que resolve o sintoma principal (ex: Cimegripe para a gripe).</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">02</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">O Suporte à Recuperação</h5>
                          <p className="text-xs text-slate-500">Um item que acelera a cura (ex: Vitamina C ou Lavitan Imunidade).</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-emerald-500 font-black">03</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">A Conveniência</h5>
                          <p className="text-xs text-slate-500">Um item de higiene ou cuidado relacionado (ex: Lenços de papel ou álcool em gel).</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'lavitan-4' ? (
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                    <h4 className="text-blue-900 font-black uppercase text-xs mb-2">Performance e Recuperação</h4>
                    <p className="text-blue-800 text-sm font-medium leading-relaxed">Atletas possuem uma demanda metabólica muito superior. A suplementação correta previne lesões e acelera a recuperação muscular.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Linha Lavitan Sport</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">Fórmulas desenhadas para quem busca o máximo desempenho físico e mental.</p>
                      <ul className="space-y-2">
                        <li className="text-xs text-slate-600"><strong>BCAA:</strong> Aminoácidos de cadeia ramificada para proteção muscular.</li>
                        <li className="text-xs text-slate-600"><strong>Creatina:</strong> Aumento de força e explosão nos treinos.</li>
                        <li className="text-xs text-slate-600"><strong>Termogênicos:</strong> Auxílio na queima de gordura e foco.</li>
                      </ul>
                    </div>
                    <div className="bg-blue-900 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center text-white">
                      <span className="text-5xl mb-4">🏃‍♂️</span>
                      <p className="text-xs font-black text-blue-200 uppercase mb-2">Dica de Venda</p>
                      <p className="text-[10px] text-blue-100 font-medium">Sempre pergunte o objetivo do treino do cliente para indicar o suplemento ideal.</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'lavitan-5' ? (
                <div className="space-y-8">
                  <div className="bg-indigo-50 p-6 rounded-2xl border-l-4 border-indigo-500">
                    <h4 className="text-indigo-900 font-black uppercase text-xs mb-2">Longevidade Ativa</h4>
                    <p className="text-indigo-800 text-sm font-medium leading-relaxed">Após os 50 anos, a absorção de nutrientes diminui. O Lavitan 50+ foca na saúde óssea, cognitiva e imunológica.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Diferenciais do Lavitan 50+</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-2xl block mb-2">🦴</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">Ossos Fortes</h5>
                        <p className="text-[10px] font-bold text-slate-700">Cálcio e Vitamina D em doses otimizadas.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-2xl block mb-2">👁️</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">Visão</h5>
                        <p className="text-[10px] font-bold text-slate-700">Luteína e Zeaxantina para saúde ocular.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-2xl block mb-2">🧠</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">Memória</h5>
                        <p className="text-[10px] font-bold text-slate-700">Complexo B para manutenção cognitiva.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'excelencia-2' ? (
                <div className="space-y-8">
                  <div className="bg-amber-50 p-6 rounded-2xl border-l-4 border-amber-500">
                    <h4 className="text-amber-900 font-black uppercase text-xs mb-2">Linguagem Corporal</h4>
                    <p className="text-amber-800 text-sm font-medium leading-relaxed">O que você não diz fala mais alto do que suas palavras. Postura, olhar e sorriso são suas ferramentas de venda invisíveis.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h3 className="text-xl font-black text-slate-800">Pilares da Comunicação</h3>
                      <div className="space-y-4">
                        <div className="flex gap-4">
                          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-xl">👁️</div>
                          <div>
                            <h5 className="font-black text-slate-800 text-sm">Contato Visual</h5>
                            <p className="text-xs text-slate-500">Gera confiança e mostra que você está 100% presente.</p>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-xl">🤝</div>
                          <div>
                            <h5 className="font-black text-slate-800 text-sm">Gesticulação Aberta</h5>
                            <p className="text-xs text-slate-500">Mãos visíveis e palmas para cima transmitem honestidade.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-900 rounded-[2rem] p-8 text-white">
                      <p className="text-[10px] font-black uppercase text-amber-400 mb-4 tracking-widest">Dica de Especialista</p>
                      <p className="text-sm font-medium leading-relaxed italic">"Espelhe sutilmente o ritmo do cliente. Se ele fala devagar, desacelere. Isso cria conexão instantânea."</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'excelencia-3' ? (
                <div className="space-y-8">
                  <div className="bg-pink-50 p-6 rounded-2xl border-l-4 border-pink-500">
                    <h4 className="text-pink-900 font-black uppercase text-xs mb-2">Fidelização Extrema</h4>
                    <p className="text-pink-800 text-sm font-medium leading-relaxed">A venda não termina quando o cliente paga. O encantamento acontece no detalhe e o pós-venda garante o retorno.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">O Checklist do Encantamento</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm text-center">
                        <span className="text-3xl block mb-3">🏷️</span>
                        <h5 className="font-black text-slate-800 text-xs uppercase mb-2">Personalização</h5>
                        <p className="text-[10px] text-slate-500 font-medium">Chame pelo nome e lembre de compras anteriores.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm text-center">
                        <span className="text-3xl block mb-3">🎁</span>
                        <h5 className="font-black text-slate-800 text-xs uppercase mb-2">Mimo Inesperado</h5>
                        <p className="text-[10px] text-slate-500 font-medium">Uma amostra grátis ou um brinde Cimed faz a diferença.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm text-center">
                        <span className="text-3xl block mb-3">📞</span>
                        <h5 className="font-black text-slate-800 text-xs uppercase mb-2">Follow-up</h5>
                        <p className="text-[10px] text-slate-500 font-medium">Pergunte se o tratamento está funcionando bem.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'excelencia-4' ? (
                <div className="space-y-8">
                  <div className="bg-red-50 p-6 rounded-2xl border-l-4 border-red-500">
                    <h4 className="text-red-900 font-black uppercase text-xs mb-2">Gestão de Crises</h4>
                    <p className="text-red-800 text-sm font-medium leading-relaxed">Clientes difíceis são oportunidades disfarçadas de mostrar seu profissionalismo. Mantenha a calma e domine a situação.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Técnica L.E.A.R.</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <span className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center font-black">L</span>
                        <p className="text-xs text-slate-600 font-bold">Listen (Ouvir): Deixe o cliente desabafar sem interrupções.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <span className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center font-black">E</span>
                        <p className="text-xs text-slate-600 font-bold">Empathize (Empatizar): Valide o sentimento dele ("Eu entendo sua frustração").</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <span className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center font-black">A</span>
                        <p className="text-xs text-slate-600 font-bold">Apologize (Desculpar-se): Peça desculpas pelo transtorno, mesmo que não seja sua culpa.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-center">
                        <span className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center font-black">R</span>
                        <p className="text-xs text-slate-600 font-bold">Resolve (Resolver): Foque na solução imediata do problema.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'inc-1' ? (
                <div className="space-y-8">
                  <div className="bg-emerald-50 p-6 rounded-2xl border-l-4 border-emerald-500">
                    <h4 className="text-emerald-900 font-black uppercase text-xs mb-2">Ganhos Reais</h4>
                    <p className="text-emerald-800 text-sm font-medium leading-relaxed">Entender como sua comissão é calculada é o primeiro passo para aumentar sua renda mensal. Transparência e foco geram resultados.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Estrutura de Remuneração</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">💵 Comissão Direta</h5>
                        <p className="text-xs text-slate-500">Percentual fixo sobre o valor total das vendas realizadas no mês.</p>
                      </div>
                      <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <h5 className="font-black text-slate-800 mb-2">🚀 Aceleradores</h5>
                        <p className="text-xs text-slate-500">Bônus extras por atingir metas de categorias específicas (ex: Lavitan).</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'inc-2' ? (
                <div className="space-y-8">
                  <div className="bg-yellow-50 p-6 rounded-2xl border-l-4 border-yellow-500">
                    <h4 className="text-yellow-900 font-black uppercase text-xs mb-2">Mix de Sucesso</h4>
                    <p className="text-yellow-800 text-sm font-medium leading-relaxed">Produtos Estrela são aqueles que trazem maior rentabilidade para a farmácia e melhores comissões para você. Focar neles é estratégia pura.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-black text-slate-800">Por que focar neles?</h3>
                      <ul className="space-y-2">
                        <li className="text-xs text-slate-600"><strong>Maior Margem:</strong> Geralmente são produtos de marca própria ou parcerias exclusivas.</li>
                        <li className="text-xs text-slate-600"><strong>Giro Rápido:</strong> Itens de alta procura que facilitam o fechamento da venda.</li>
                        <li className="text-xs text-slate-600"><strong>Fidelização:</strong> Produtos de qualidade que fazem o cliente voltar.</li>
                      </ul>
                    </div>
                    <div className="bg-yellow-100 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center">
                      <span className="text-5xl mb-4">⭐</span>
                      <p className="text-xs font-black text-yellow-900 uppercase mb-2">Dica de Ouro</p>
                      <p className="text-[10px] text-yellow-800 font-medium">Sempre ofereça um Produto Estrela como complemento à receita principal.</p>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'inc-3' ? (
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-2xl border-l-4 border-blue-500">
                    <h4 className="text-blue-900 font-black uppercase text-xs mb-2">Campanhas Cimed</h4>
                    <p className="text-blue-800 text-sm font-medium leading-relaxed">A Cimed é famosa por suas campanhas agressivas e premiações incríveis. Fique por dentro para não perder nenhuma oportunidade.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Tipos de Premiação</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-2xl block mb-2">🎁</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">Prêmios Físicos</h5>
                        <p className="text-[10px] font-bold text-slate-700">Eletrônicos, eletrodomésticos e brindes exclusivos.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-2xl block mb-2">✈️</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">Viagens</h5>
                        <p className="text-[10px] font-bold text-slate-700">Experiências inesquecíveis para os melhores vendedores.</p>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl text-center shadow-sm">
                        <span className="text-2xl block mb-2">💳</span>
                        <h5 className="text-[10px] font-black uppercase text-slate-400">Gift Cards</h5>
                        <p className="text-[10px] font-bold text-slate-700">Créditos para usar como quiser em grandes lojas.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : activeModule.id === 'inc-4' ? (
                <div className="space-y-8">
                  <div className="bg-slate-50 p-6 rounded-2xl border-l-4 border-slate-500">
                    <h4 className="text-slate-900 font-black uppercase text-xs mb-2">Crescimento Profissional</h4>
                    <p className="text-slate-800 text-sm font-medium leading-relaxed">Ser balconista é apenas o começo. Com dedicação e estudo, você pode trilhar um caminho de sucesso dentro do setor farmacêutico.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800">Trilha de Carreira</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-slate-500 font-black">01</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Balconista Sênior</h5>
                          <p className="text-xs text-slate-500">Referência técnica e em vendas para os novos colegas.</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-slate-500 font-black">02</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Subgerente / Gerente</h5>
                          <p className="text-xs text-slate-500">Gestão de pessoas, processos e resultados da loja.</p>
                        </div>
                      </div>
                      <div className="p-4 bg-white border border-slate-100 rounded-xl flex gap-4 items-start">
                        <span className="text-slate-500 font-black">03</span>
                        <div>
                          <h5 className="font-black text-slate-800 text-sm">Propagandista / Consultor</h5>
                          <p className="text-xs text-slate-500">Atuação direta na indústria farmacêutica (ex: Cimed).</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Fim do conteúdo do módulo</span>
                    <button onClick={() => {setActiveModule(null); setIsFocusMode(false)}} className="bg-[#003399] text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Concluir Módulo</button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="text-6xl mb-6">🚧</div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Conteúdo em Desenvolvimento</h3>
                  <p className="text-slate-500 font-medium">Este módulo está sendo preparado pelos nossos especialistas Cimed.</p>
                  <button 
                    onClick={() => setActiveModule(null)}
                    className="mt-8 bg-slate-100 text-slate-600 px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest"
                  >
                    Voltar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (selectedCourse) {
      const modules = COURSE_MODULES_DATA[selectedCourse.id] || [
        { title: "Introdução ao Módulo", duration: "15min", status: "current" },
        { title: "Conceitos Fundamentais", duration: "30min", status: "locked" },
        { title: "Prática e Exercícios", duration: "45min", status: "locked" },
        { title: "Avaliação Final", duration: "20min", status: "locked" }
      ];

      return (
        <div className="animate-in slide-in-from-right duration-500 space-y-6 md:space-y-8 pb-12 text-left">
          <button 
            onClick={() => setSelectedCourse(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-[#003399] font-black text-[10px] uppercase tracking-widest transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
            Voltar para Cursos
          </button>

          <div className={`${selectedCourse.color} p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden`}>
            <div className="absolute top-0 right-0 p-6 md:p-10 opacity-10 text-7xl md:text-9xl font-black italic select-none">{selectedCourse.icon}</div>
            <div className="relative z-10">
              <span className="text-[10px] font-black uppercase px-3 py-1 bg-white/20 rounded-full mb-4 inline-block">{selectedCourse.category}</span>
              <h2 className="text-3xl md:text-5xl font-black mb-4 uppercase tracking-tighter leading-none">{selectedCourse.title}</h2>
              <p className="text-white/80 font-medium text-base md:text-lg max-w-2xl">{selectedCourse.desc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg md:text-xl font-black text-slate-800 flex items-center gap-3">
                <span className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-sm">📁</span>
                Módulos do Curso
              </h3>
              <div className="space-y-3">
                {modules.map((mod, idx) => (
                  <div key={idx} className={`p-4 md:p-6 rounded-2xl md:rounded-3xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group ${
                    mod.status === 'completed' ? 'bg-emerald-50 border-emerald-100' : 
                    mod.status === 'current' ? 'bg-white border-[#003399] shadow-md' : 
                    'bg-slate-50 border-slate-100 opacity-60'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black flex-shrink-0 ${
                        mod.status === 'completed' ? 'bg-emerald-500 text-white' : 
                        mod.status === 'current' ? 'bg-[#003399] text-white' : 
                        'bg-slate-200 text-slate-400'
                      }`}>
                        {mod.status === 'completed' ? '✓' : idx + 1}
                      </div>
                      <div>
                        <h4 className={`font-black text-sm md:text-base ${mod.status === 'locked' ? 'text-slate-400' : 'text-slate-800'}`}>{mod.title}</h4>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">⏱️ {mod.duration}</span>
                      </div>
                    </div>
                    <div className="w-full sm:w-auto flex justify-end">
                      {mod.status === 'current' ? (
                        <button 
                          onClick={() => setActiveModule(mod)}
                          className="w-full sm:w-auto bg-[#003399] text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform"
                        >
                          Continuar
                        </button>
                      ) : mod.status === 'completed' ? (
                        <button 
                          onClick={() => setActiveModule(mod)}
                          className="text-emerald-600 font-black text-[10px] uppercase tracking-widest hover:underline"
                        >
                          Revisar
                        </button>
                      ) : (
                        <span className="text-slate-300">🔒</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="text-lg font-black text-slate-800 mb-6">Seu Instrutor</h3>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 md:w-16 md:h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl md:text-3xl">👨‍🏫</div>
                  <div>
                    <p className="font-black text-slate-800 text-sm md:text-base">Dr. Ricardo Cimed</p>
                    <p className="text-[10px] md:text-xs text-slate-500 font-medium">Especialista em Farmacologia</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-medium italic">"Este curso foi desenhado para te dar as ferramentas práticas que você precisa no dia a dia do balcão."</p>
              </div>

              <div className="bg-[#FFD100] p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] shadow-xl relative overflow-hidden">
                <div className="absolute -bottom-4 -right-4 text-6xl md:text-8xl opacity-10 rotate-12">🏆</div>
                <h3 className="text-lg font-black text-[#003399] mb-2">Certificação</h3>
                <p className="text-[#003399]/70 text-[10px] md:text-xs font-bold leading-relaxed mb-6">Conclua todos os módulos para receber seu certificado oficial Cimed Pro e 500 pontos extras.</p>
                <div className="w-full h-2 bg-[#003399]/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#003399] w-[40%]"></div>
                </div>
                <p className="text-[10px] font-black text-[#003399] mt-2 uppercase tracking-widest">40% Completo</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const filteredCourses = courses.filter(c => 
      (selectedTrainingCategory === 'Todos' || c.category === selectedTrainingCategory) &&
      (c.title.toLowerCase().includes(trainingSearch.toLowerCase()) || c.desc.toLowerCase().includes(trainingSearch.toLowerCase()))
    );

    if (activeQuiz) {
      return (
        <div className="animate-in fade-in zoom-in duration-500 space-y-6 md:space-y-8 pb-12 text-left">
          <button 
            onClick={() => setActiveQuiz(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-[#003399] font-black text-[10px] uppercase tracking-widest transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
            Sair do Simulado
          </button>

          <div className="bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden max-w-3xl mx-auto">
            <div className="bg-slate-900 p-6 md:p-8 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-1">Simulado em Tempo Real</p>
                <h2 className="text-lg md:text-xl font-black">{activeQuiz.title}</h2>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10 w-full sm:w-auto text-center">
                <span className="text-xs font-bold">Questão 1/10</span>
              </div>
            </div>
            <div className="p-6 md:p-10 space-y-6 md:space-y-8">
              <h3 className="text-base md:text-lg font-black text-slate-800 leading-tight">Qual a principal diferença farmacocinética entre a Dipirona e o Paracetamol no tratamento da febre alta?</h3>
              <div className="space-y-3">
                {[
                  "A Dipirona possui ação antitérmica mais potente e rápida em picos febris elevados.",
                  "O Paracetamol é metabolizado exclusivamente pelos rins, enquanto a Dipirona pelo fígado.",
                  "A Dipirona não possui ação analgésica, apenas antitérmica.",
                  "O Paracetamol é contraindicado para crianças abaixo de 12 anos."
                ].map((opt, i) => (
                  <button key={i} className="w-full text-left p-4 md:p-6 rounded-2xl border border-slate-100 hover:border-[#003399] hover:bg-blue-50 transition-all flex gap-4 items-center group">
                    <span className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#003399] group-hover:text-white flex items-center justify-center font-black text-xs transition-colors flex-shrink-0">{String.fromCharCode(65 + i)}</span>
                    <span className="text-xs md:text-sm font-medium text-slate-700">{opt}</span>
                  </button>
                ))}
              </div>
              <div className="pt-6 border-t border-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tempo restante: 14:22</p>
                <button className="w-full sm:w-auto bg-[#003399] text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-transform shadow-lg">Próxima Questão</button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="animate-in fade-in duration-500 space-y-6 md:space-y-8 pb-12 text-left">
        <div className="bg-gradient-to-br from-[#003399] to-indigo-900 p-8 md:p-12 lg:p-16 rounded-[2.5rem] md:rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 lg:p-16 opacity-10 text-7xl md:text-9xl font-black italic select-none">ACADEMY</div>
          <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-[#FFD100] text-[#003399] text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-yellow-400/20">Cimed Pro</span>
                <span className="text-blue-200 text-xs font-black uppercase tracking-widest opacity-60">Certificação Oficial</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 uppercase tracking-tighter leading-none">Academia <span className="text-[#FFD100]">PharmaPro</span></h2>
              <p className="text-blue-100 font-bold text-lg md:text-xl leading-relaxed opacity-90">A plataforma definitiva para transformar balconistas em especialistas de elite. Aprenda, pratique e conquiste sua certificação.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 w-full lg:w-auto">
               <div className="bg-white/10 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] border border-white/20 shadow-2xl flex-1 lg:min-w-[240px]">
                  <p className="text-[10px] font-black uppercase text-blue-200 mb-2 tracking-widest">Seu Progresso</p>
                  <div className="flex items-end gap-3">
                    <p className="text-3xl md:text-4xl font-black tracking-tighter">68%</p>
                    <span className="text-[10px] font-black text-green-400 mb-1.5 bg-green-400/10 px-2 py-0.5 rounded-full">+12%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full mt-4 overflow-hidden shadow-inner">
                    <div className="h-full bg-[#FFD100] w-[68%] shadow-[0_0_15px_rgba(255,209,0,0.5)]"></div>
                  </div>
               </div>
               <div className="bg-white/10 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] border border-white/20 shadow-2xl flex-1 lg:min-w-[240px]">
                  <p className="text-[10px] font-black uppercase text-blue-200 mb-2 tracking-widest">Pontos Cimed</p>
                  <div className="flex items-center gap-4">
                    <p className="text-3xl md:text-4xl font-black tracking-tighter">1.250</p>
                    <div className="w-10 h-10 bg-[#FFD100] rounded-2xl flex items-center justify-center text-[#003399] font-black text-xl shadow-lg shadow-yellow-400/20 rotate-12">★</div>
                  </div>
                  <p className="text-[10px] font-black text-blue-300 mt-3 uppercase tracking-widest">Nível: Especialista Ouro</p>
               </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-6 items-center justify-between bg-white p-5 md:p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex flex-col md:flex-row items-center gap-8 w-full xl:w-auto">
            <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full md:w-auto">
              <button 
                onClick={() => setAcademyTab('courses')}
                className={`flex-1 md:flex-none px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${academyTab === 'courses' ? 'bg-white text-[#003399] shadow-lg shadow-blue-900/5' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Cursos
              </button>
              <button 
                onClick={() => setAcademyTab('simulations')}
                className={`flex-1 md:flex-none px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${academyTab === 'simulations' ? 'bg-white text-[#003399] shadow-lg shadow-blue-900/5' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Simulados
              </button>
            </div>
            {academyTab === 'courses' && (
              <div className="h-10 w-px bg-slate-200 hidden md:block"></div>
            )}
            {academyTab === 'courses' && (
              <div className="flex gap-3 overflow-x-auto pb-2 md:pb-0 scrollbar-hide w-full">
                {['Todos', 'Técnico', 'Vendas', 'Produtos', 'Operacional', 'Carreira'].map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setSelectedTrainingCategory(cat)}
                    className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedTrainingCategory === cat ? 'bg-[#003399] text-white shadow-xl shadow-blue-900/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative w-full xl:w-96">
            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-lg">🔍</span>
            <input 
              type="text" 
              placeholder="Buscar curso ou módulo..." 
              value={trainingSearch}
              onChange={(e) => setTrainingSearch(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-bold shadow-inner placeholder:text-slate-300"
            />
          </div>
        </div>

        {academyTab === 'courses' ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredCourses.map((course, i) => (
                <div key={i} className="bg-white group rounded-[2.5rem] border border-slate-100 overflow-hidden hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] hover:-translate-y-3 transition-all duration-500 flex flex-col relative">
                  <div className={`${course.color} h-3 flex items-center`}></div>
                  <div className="p-8 md:p-10 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-8">
                        <div className="text-4xl md:text-5xl group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">{course.icon}</div>
                        <span className="text-[9px] font-black uppercase px-3 py-1.5 bg-slate-50 text-slate-400 rounded-xl border border-slate-100 tracking-widest">{course.category}</span>
                      </div>
                      <h3 className="text-xl font-black text-slate-800 mb-3 leading-tight group-hover:text-[#003399] transition-colors tracking-tight">{course.title}</h3>
                      <p className="text-xs text-slate-500 font-bold mb-10 leading-relaxed line-clamp-3 opacity-80">{course.desc}</p>
                      <div className="mt-auto pt-8 border-t border-slate-50 flex items-center justify-between">
                        <div className="flex flex-col gap-2">
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Duração Estimada</span>
                            <div className="flex gap-4">
                              <span className="text-[10px] font-black text-slate-600 flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg">📁 {course.modules}</span>
                              <span className="text-[10px] font-black text-slate-600 flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg">⏱️ {course.time}</span>
                            </div>
                        </div>
                        <button 
                          onClick={() => setSelectedCourse(course)}
                          className="bg-slate-900 text-white w-12 h-12 rounded-2xl flex items-center justify-center hover:bg-[#003399] hover:scale-110 transition-all shadow-xl shadow-slate-900/10 active:scale-95"
                        >
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        </button>
                      </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Seção de Incentivos e Premiações */}
            <div className="mt-16 space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Incentivos e Premiações</h3>
                  <p className="text-slate-500 font-medium">Campanhas ativas para você bater metas e ganhar prêmios.</p>
                </div>
                <button className="text-[10px] font-black uppercase text-[#003399] tracking-widest hover:underline">Ver todas as campanhas</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-8 rounded-[3rem] text-white shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 text-8xl group-hover:scale-110 transition-transform">🏆</div>
                  <div className="relative z-10">
                    <span className="bg-white/20 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">Campanha Ativa</span>
                    <h4 className="text-3xl font-black mb-2 uppercase tracking-tighter">Mestre do Lavitan</h4>
                    <p className="text-emerald-100 text-sm font-medium mb-8 max-w-md">Bata a meta de 50 unidades de Lavitan A-Z no mês e ganhe um vale-compras de R$ 500,00.</p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-[#FFD100] w-[75%]"></div>
                      </div>
                      <span className="text-xs font-black">38/50</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-[3rem] text-white shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 text-8xl group-hover:scale-110 transition-transform">🎁</div>
                  <div className="relative z-10">
                    <span className="bg-white/20 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">Próximo Nível</span>
                    <h4 className="text-3xl font-black mb-2 uppercase tracking-tighter">Especialista Cimed</h4>
                    <p className="text-indigo-100 text-sm font-medium mb-8 max-w-md">Complete todos os cursos da Academia e ganhe o Kit Exclusivo PharmaPro Elite.</p>
                    <button className="bg-[#FFD100] text-[#003399] px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform">Ver Detalhes do Kit</button>
                  </div>
                </div>
              </div>
            </div>

            {filteredCourses.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[2rem] md:rounded-[3rem] border-2 border-dashed border-slate-100">
                <div className="text-6xl mb-4 opacity-20">📚</div>
                <p className="text-slate-400 font-bold">Nenhum curso encontrado para "{trainingSearch}"</p>
                <button onClick={() => {setTrainingSearch(''); setSelectedTrainingCategory('Todos')}} className="mt-4 text-[#003399] font-black text-xs uppercase underline tracking-widest">Ver todos os cursos</button>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Desafio Farmacologia I", questions: 10, time: "15min", level: "Intermediário", icon: "🧪" },
              { title: "Mestre em Neurovendas", questions: 15, time: "20min", level: "Avançado", icon: "🧠" },
              { title: "Expert em Lavitan", questions: 12, time: "15min", level: "Básico", icon: "⚡" },
              { title: "Simulado Geral PharmaPro", questions: 30, time: "45min", level: "Elite", icon: "🎓" }
            ].map((quiz, i) => (
              <div key={i} className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col">
                <div className="text-3xl md:text-4xl mb-6">{quiz.icon}</div>
                <h3 className="text-base md:text-lg font-black text-slate-800 mb-2">{quiz.title}</h3>
                <div className="flex gap-3 mb-8">
                  <span className="text-[9px] font-black uppercase px-2 py-1 bg-slate-50 text-slate-400 rounded-lg border border-slate-100">{quiz.level}</span>
                  <span className="text-[9px] font-black uppercase px-2 py-1 bg-slate-50 text-slate-400 rounded-lg border border-slate-100">{quiz.questions} Questões</span>
                </div>
                <button 
                  onClick={() => setActiveQuiz(quiz)}
                  className="mt-auto bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-[#003399] transition-colors"
                >
                  Iniciar Simulado
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="bg-slate-900 rounded-[2rem] md:rounded-[3rem] p-8 md:p-10 text-white flex flex-col md:flex-row items-center gap-6 md:gap-10">
           <div className="w-16 h-16 md:w-20 md:h-20 bg-[#FFD100] rounded-2xl md:rounded-3xl flex items-center justify-center text-3xl md:text-4xl shadow-2xl rotate-3">🎓</div>
           <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-black mb-2">Próximo Passo: Certificação Master</h3>
              <p className="text-slate-400 text-xs md:text-sm font-medium">Complete mais 3 módulos de Farmacologia para desbloquear o exame de Certificação Master Cimed.</p>
           </div>
           <button className="w-full md:w-auto bg-white text-slate-900 px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all whitespace-nowrap">Ver Requisitos</button>
        </div>
      </div>
    );
  };

  const renderReportsPage = () => {
    const clerkStats = [
      { label: 'Ticket Médio', value: 'R$ 84,50', trend: '+12%', color: 'text-indigo-600' },
      { label: 'Vendas Cimed', value: 'R$ 12.450', trend: '+8%', color: 'text-emerald-600' },
      { label: 'Conversão', value: '32%', trend: '+5%', color: 'text-orange-500' },
      { label: 'Pontos Academia', value: '1.250', trend: '+150', color: 'text-yellow-600' },
    ];

    const teamStats = [
      { name: 'João (Você)', sales: 'R$ 42.500', conversion: '32%', cimedShare: '45%' },
      { name: 'Maria', sales: 'R$ 38.200', conversion: '28%', cimedShare: '40%' },
      { name: 'Pedro', sales: 'R$ 35.900', conversion: '30%', cimedShare: '38%' },
      { name: 'Ana', sales: 'R$ 31.400', conversion: '25%', cimedShare: '35%' },
    ];

    return (
      <div className="animate-in fade-in duration-500 space-y-8 pb-24 text-left">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tighter uppercase">Painel de Desempenho</h2>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-widest opacity-60">Acompanhe seus resultados e metas em tempo real.</p>
          </div>
          <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full lg:w-auto">
            <button 
              onClick={() => setReportsRole('clerk')}
              className={`flex-1 lg:flex-none px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${reportsRole === 'clerk' ? 'bg-white text-[#003399] shadow-lg shadow-blue-900/5' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Balconista
            </button>
            <button 
              onClick={() => setReportsRole('manager')}
              className={`flex-1 lg:flex-none px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${reportsRole === 'manager' ? 'bg-white text-[#003399] shadow-lg shadow-blue-900/5' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Gerente
            </button>
          </div>
        </div>

        {reportsRole === 'clerk' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {clerkStats.map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest group-hover:text-indigo-600 transition-colors">{stat.label}</p>
                  <div className="flex items-end justify-between">
                    <h4 className={`text-3xl font-black ${stat.color} tracking-tighter`}>{stat.value}</h4>
                    <span className="text-[10px] font-black text-green-500 mb-1 bg-green-50 px-2 py-0.5 rounded-full">{stat.trend}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Vendas Mensais (Cimed)</h3>
                  <select className="bg-slate-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 appearance-none">
                    <option>Últimos 6 meses</option>
                    <option>Este ano</option>
                  </select>
                </div>
                <div className="h-72 flex items-end justify-between gap-3 md:gap-6">
                  {[45, 62, 55, 80, 72, 95].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group h-full">
                      <div className="w-full bg-slate-50 rounded-2xl relative overflow-hidden h-full flex items-end border border-slate-100 shadow-inner">
                        <div 
                          className="w-full bg-indigo-600 rounded-t-xl transition-all duration-1000 group-hover:bg-[#FFD100] group-hover:shadow-[0_0_20px_rgba(255,209,0,0.4)]" 
                          style={{ height: `${val}%` }}
                        ></div>
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[9px] font-black px-2 py-1 rounded shadow-xl z-10">
                          {val}%
                        </div>
                      </div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mes {i+1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl flex flex-col border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-5 text-8xl font-black italic select-none">TOP</div>
                <h3 className="text-xl font-black mb-8 uppercase tracking-tight relative z-10">Top Produtos (Cimed)</h3>
                <div className="space-y-4 flex-1 relative z-10">
                  {[
                    { name: 'Lavitan A-Z', sales: 145, grow: '+12%', icon: '💊' },
                    { name: 'Cimegripe', sales: 98, grow: '+5%', icon: '🤧' },
                    { name: 'Bebê Cimed', sales: 64, grow: '+18%', icon: '👶' },
                    { name: 'Derma Cimed', sales: 42, grow: '+2%', icon: '🧴' },
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <span className="text-2xl group-hover:scale-110 transition-transform">{p.icon}</span>
                        <div>
                          <p className="text-sm font-black tracking-tight">{p.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{p.sales} un. vendidas</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-lg">{p.grow}</span>
                    </div>
                  ))}
                </div>
                <button className="mt-10 w-full bg-[#FFD100] text-[#003399] py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-all shadow-xl shadow-yellow-400/10 relative z-10">Ver Catálogo Completo</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Desempenho da Equipe</h3>
                  <button className="bg-slate-50 hover:bg-slate-100 text-[10px] font-black uppercase text-indigo-600 tracking-widest px-4 py-2 rounded-xl transition-all border border-slate-100">Exportar CSV</button>
                </div>
                <div className="overflow-x-auto scrollbar-hide">
                  <table className="w-full text-left min-w-[600px]">
                    <thead>
                      <tr className="bg-slate-50/50">
                        <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Colaborador</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Vendas Totais</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Conversão</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Share Cimed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {teamStats.map((member, i) => (
                        <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-lg font-black group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                {member.name.charAt(0)}
                              </div>
                              <span className="text-sm font-black text-slate-800 tracking-tight">{member.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-sm font-black text-slate-600">{member.sales}</td>
                          <td className="px-8 py-5 text-sm font-black text-slate-600">{member.conversion}</td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden w-24 shadow-inner">
                                <div className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]" style={{ width: member.cimedShare }}></div>
                              </div>
                              <span className="text-[10px] font-black text-emerald-600">{member.cimedShare}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-indigo-900 p-8 rounded-[2.5rem] text-white shadow-xl">
                  <h3 className="text-xl font-black mb-4 tracking-tight">Meta da Loja</h3>
                  <p className="text-indigo-200 text-xs font-medium mb-6">Faltam apenas R$ 12.500 para atingir a meta de faturamento Cimed do mês.</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span>Progresso</span>
                      <span>82%</span>
                    </div>
                    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-[#FFD100] w-[82%] shadow-[0_0_15px_rgba(255,209,0,0.5)]"></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-black text-slate-800 mb-6">Alertas de Gestão</h3>
                  <div className="space-y-4">
                    <div className="flex gap-3 p-3 bg-red-50 rounded-xl border border-red-100">
                      <span className="text-lg">⚠️</span>
                      <p className="text-[10px] text-red-800 font-medium leading-tight">Estoque de Lavitan Kids abaixo do mínimo de segurança.</p>
                    </div>
                    <div className="flex gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                      <span className="text-lg">💡</span>
                      <p className="text-[10px] text-amber-800 font-medium leading-tight">Aproveite a frente fria para aumentar o share de Cimegripe.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderComparePage = () => {
    if (compareList.length === 0) {
      return (
        <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
          <div className="text-6xl mb-4 opacity-20">⚖️</div>
          <p className="text-slate-400 font-bold">Nenhum produto selecionado para comparação.</p>
          <button onClick={() => setViewTab('catalog')} className="mt-4 text-indigo-600 font-black text-xs uppercase underline tracking-widest">Voltar ao Catálogo</button>
        </div>
      );
    }

    return (
      <div className="animate-in fade-in duration-500 space-y-8 pb-24 text-left">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tighter uppercase">Comparativo de Produtos</h2>
            <p className="text-slate-500 font-medium">Análise técnica lado a lado para melhor orientação no balcão.</p>
          </div>
          <button 
            onClick={() => setCompareList([])}
            className="text-[10px] font-black uppercase text-red-500 tracking-widest hover:underline"
          >
            Limpar Tudo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {compareList.map((product) => (
            <div key={product.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col animate-in zoom-in duration-300">
              <div className="bg-slate-50 p-8 flex items-center justify-center text-6xl relative">
                <button 
                  onClick={() => setCompareList(compareList.filter(p => p.id !== product.id))}
                  className="absolute top-4 right-4 w-8 h-8 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors"
                >
                  ✕
                </button>
                {product.category.includes('Gripe') ? '🤒' : 
                 product.category.includes('Vitamina') || product.category.includes('Multivitamínico') ? '⚡' : 
                 product.category.includes('Labial') ? '💄' : 
                 product.category.includes('Dor') ? '🩹' : 
                 product.category.includes('Digestão') || product.category.includes('Estômago') ? '🍃' :
                 product.category.includes('Vermífugo') ? '🐛' :
                 product.category.includes('Alergia') ? '🤧' : 
                 product.category.includes('Higiene') ? '🧼' : '📦'}
              </div>
              <div className="p-8 space-y-6 flex-1 flex flex-col">
                <div>
                  <span className="text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3 inline-block">{product.category}</span>
                  <h3 className="text-xl font-black text-slate-800 leading-tight">{product.name}</h3>
                </div>

                <div className="py-4 border-y border-slate-50">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Preço Sugerido</p>
                  <p className="text-3xl font-black text-emerald-600">R$ {product.price.toFixed(2)}</p>
                </div>

                <div className="space-y-4 flex-1">
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Diferenciais</h4>
                    <ul className="space-y-2">
                      {product.benefits?.map((benefit, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex gap-2 items-start font-medium">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0 mt-1.5"></span>
                          {benefit}
                        </li>
                      )) || <li className="text-xs text-slate-400 italic">Nenhum benefício específico listado.</li>}
                    </ul>
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    onClick={() => {
                      setClientInput({...clientInput, symptoms: `Comparando: ${product.name}`});
                      setViewTab('consult');
                      window.scrollTo(0,0);
                    }}
                    className="w-full bg-[#003399] text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all shadow-lg"
                  >
                    Consultar IA
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {compareList.length > 1 && (
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-in fade-in duration-700">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Tabela Comparativa Detalhada</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">Atributo</th>
                    {compareList.map(p => (
                      <th key={p.id} className="p-6 text-sm font-black text-slate-800 border-b border-slate-100 min-w-[200px]">{p.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/20">Categoria</td>
                    {compareList.map(p => (
                      <td key={p.id} className="p-6 text-xs font-bold text-indigo-600 border-b border-slate-50">{p.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/20">Preço</td>
                    {compareList.map(p => (
                      <td key={p.id} className="p-6 text-sm font-black text-emerald-600 border-b border-slate-50">R$ {p.price.toFixed(2)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/20">Estoque</td>
                    {compareList.map(p => (
                      <td key={p.id} className={`p-6 text-xs font-black border-b border-slate-50 ${p.stock > 10 ? 'text-green-600' : 'text-amber-600'}`}>
                        {p.stock > 0 ? `${p.stock} un` : 'Esgotado'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50/20">Diferenciais</td>
                    {compareList.map(p => (
                      <td key={p.id} className="p-6 text-[11px] text-slate-600 font-medium leading-relaxed">
                        <ul className="space-y-1">
                          {p.benefits?.map((b, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-emerald-500">✓</span> {b}
                            </li>
                          )) || <li className="italic text-slate-400">Nenhum listado</li>}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderBenefitsPage = () => (
    <div className="animate-in fade-in duration-500 space-y-12 pb-24 text-left">
      <div className="text-center space-y-4 pt-8">
        <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600">Performance Elevada</h2>
        <p className="text-4xl md:text-5xl font-black text-slate-800 tracking-tighter leading-none">Vantagens do <span className="text-[#003399]">PharmaPro</span></p>
        <p className="text-slate-500 font-medium max-w-2xl mx-auto text-center">Muito mais que uma calculadora de sintomas, uma plataforma completa para o seu sucesso profissional.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Zero Erros", desc: "IA treinada para evitar contraindicações e sugerir o melhor tratamento.", icon: "✅", stat: "99.8%", label: "Precisão" },
          { title: "Ticket Médio", desc: "Estratégias de cross-selling que aumentam o valor de cada venda.", icon: "💰", stat: "+42%", label: "Crescimento" },
          { title: "Confiança", desc: "Scripts baseados em ciência que geram autoridade imediata no balcão.", icon: "🤝", stat: "85%", label: "Fidelização" },
          { title: "Agilidade", desc: "Respostas instantâneas para casos complexos, reduzindo filas.", icon: "⚡", stat: "-60%", label: "Tempo de Atendimento" }
        ].map((benefit, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col">
            <div className="text-4xl mb-6">{benefit.icon}</div>
            <h3 className="text-lg font-black text-slate-800 mb-2">{benefit.title}</h3>
            <p className="text-sm text-slate-500 font-medium mb-8 leading-relaxed">{benefit.desc}</p>
            <div className="mt-auto pt-6 border-t border-slate-50 text-center">
              <span className="block text-3xl font-black text-indigo-600 tracking-tighter">{benefit.stat}</span>
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{benefit.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-12 text-white flex flex-col md:flex-row items-center gap-12 overflow-hidden relative">
         <div className="absolute top-0 right-0 p-12 opacity-5 text-[20rem] font-black italic select-none pointer-events-none">ROI</div>
         <div className="flex-1 space-y-6 relative z-10">
            <h3 className="text-3xl font-black tracking-tight">O Balconista do Futuro</h3>
            <p className="text-slate-400 font-medium leading-relaxed">Não perca mais tempo tentando lembrar de cada detalhe técnico. Deixe a IA cuidar da base e foque no que importa: <span className="text-white font-bold">o relacionamento com o seu cliente.</span></p>
            <button 
              onClick={() => setViewTab('consult')}
              className="bg-[#FFD100] text-[#003399] px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-transform"
            >
              Começar Atendimento
            </button>
         </div>
         <div className="flex-1 grid grid-cols-2 gap-4 relative z-10">
            <div className="bg-white/10 p-6 rounded-3xl border border-white/10 backdrop-blur-sm text-center">
               <span className="block text-2xl font-black text-[#FFD100]">2x</span>
               <span className="text-[9px] font-black uppercase text-blue-200">Mais Vendas</span>
            </div>
            <div className="bg-white/10 p-6 rounded-3xl border border-white/10 backdrop-blur-sm text-center">
               <span className="block text-2xl font-black text-[#FFD100]">15m</span>
               <span className="text-[9px] font-black uppercase text-blue-200">Treino Diário</span>
            </div>
            <div className="bg-white/10 p-6 rounded-3xl border border-white/10 backdrop-blur-sm text-center">
               <span className="block text-2xl font-black text-[#FFD100]">Gratis</span>
               <span className="text-[9px] font-black uppercase text-blue-200">Custo Zero</span>
            </div>
            <div className="bg-white/10 p-6 rounded-3xl border border-white/10 backdrop-blur-sm text-center">
               <span className="block text-2xl font-black text-[#FFD100]">24/7</span>
               <span className="text-[9px] font-black uppercase text-blue-200">Suporte IA</span>
            </div>
         </div>
      </div>
    </div>
  );

  const renderVendaPlus = () => (
    <div className="animate-in fade-in duration-500 space-y-6 text-left">
      <div className="bg-gradient-to-r from-orange-500 to-red-600 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-10 text-9xl font-black italic">$$$</div>
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-2 uppercase tracking-tighter">Venda + Cimed</h2>
          <p className="text-orange-100 font-medium max-w-xl">Estratégias avançadas de cross-selling para aumentar o ticket médio da sua farmácia com o portfólio Lavitan e Carmed.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            title: "Combo Imunidade",
            main: "Cimegripe",
            cross: "Lavitan Vitamina C 1g",
            script: "Como você está gripado, sua imunidade cai bastante. Levando a Vitamina C agora, você acelera sua recuperação e evita ficar doente de novo semana que vem.",
            icon: "🛡️"
          },
          {
            title: "Combo Energia",
            main: "Qualquer medicamento",
            cross: "Lavitan A-Z",
            script: "Aproveita que você está cuidando da saúde e leva o Lavitan A-Z. Ele completa as vitaminas que faltam na sua dieta e te dá muito mais disposição no dia a dia.",
            icon: "⚡"
          },
          {
            title: "Combo Bem-Estar",
            main: "Higiene / Beleza",
            cross: "Carmed Fini",
            script: "Já conhece o novo Carmed Fini? Ele está super em alta, hidrata demais os lábios e tem um cheirinho incrível. É o queridinho do momento!",
            icon: "💄"
          },
          {
            title: "Combo Digestivo",
            main: "Gastrogel / Omeprazol",
            cross: "Simeticona",
            script: "Além de tratar a azia, a Simeticona vai ajudar a eliminar os gases e aquele estufamento que incomoda depois de comer. É o par perfeito pro seu tratamento.",
            icon: "🍃"
          },
          {
            title: "Combo Saúde Feminina",
            main: "Fluconazol",
            cross: "Dermafeme Sabonete Íntimo",
            script: "Para garantir que o tratamento seja 100% eficaz e evitar que o problema volte, o uso do sabonete íntimo com pH equilibrado é fundamental no dia a dia.",
            icon: "🌸"
          }
        ].map((combo, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{combo.icon}</span>
              <h3 className="font-black text-slate-800 uppercase tracking-tight">{combo.title}</h3>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                <span>Produto Base</span>
                <span>Venda Cruzada</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex-1 bg-slate-100 p-2 rounded-lg text-[10px] font-bold text-center">{combo.main}</span>
                <span className="text-indigo-600 font-bold">+</span>
                <span className="flex-1 bg-orange-50 p-2 rounded-lg text-[10px] font-bold text-orange-700 text-center border border-orange-100">{combo.cross}</span>
              </div>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 italic text-[11px] text-slate-600 relative">
              <span className="absolute -top-2 left-4 bg-white px-2 text-[8px] font-black text-indigo-500 uppercase">Script Sugerido</span>
              "{combo.script}"
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl">💡</div>
          <div>
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Dicas Rápidas de Atendimento</h3>
            <p className="text-slate-500 font-medium text-sm">Pequenos ajustes que fazem grandes diferenças no fechamento da venda.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "Escuta Ativa", desc: "Deixe o cliente terminar de falar. Muitas vezes ele entrega a oportunidade de venda cruzada no final da frase.", icon: "👂" },
            { title: "Linguagem Corporal", desc: "Mantenha os braços descruzados e faça contato visual. Isso transmite confiança e autoridade.", icon: "🤝" },
            { title: "Foco no Benefício", desc: "Não venda 'vitaminas', venda 'energia para brincar com os netos'. O benefício emocional vende mais.", icon: "🎯" },
            { title: "O Poder do 'Por que'", desc: "Sempre explique o motivo da sugestão. 'Sugiro este xarope PORQUE ele age mais rápido na tosse seca'.", icon: "🧠" },
            { title: "Fechamento Suave", desc: "Em vez de 'quer levar?', use 'vamos garantir o tratamento completo com o combo promocional?'.", icon: "✨" },
            { title: "Sorriso na Voz", desc: "Mesmo de máscara ou por telefone, o entusiasmo é percebido pelo tom de voz. Seja positivo!", icon: "😊" }
          ].map((tip, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex gap-4 items-start">
              <span className="text-2xl">{tip.icon}</span>
              <div>
                <h4 className="font-black text-slate-800 text-xs uppercase mb-1">{tip.title}</h4>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLandingPage = () => (
    <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden selection:bg-yellow-200 animate-in fade-in duration-700">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-md z-[100] border-b border-slate-100 px-4 md:px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => {setViewTab('landing'); window.scrollTo(0,0)}}>
            <span className="text-2xl md:text-3xl group-hover:rotate-12 transition-transform inline-block animate-pill-10s">💊</span>
            <span className="text-xl md:text-2xl font-black text-[#003399] tracking-tight animate-blink-10s">PharmaPro <span className="text-[#FFD100]">Cimed</span></span>
          </div>
          <nav className="hidden lg:flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-500">
            <button onClick={() => setViewTab('benefits')} className="hover:text-[#003399] transition-colors">Benefícios</button>
            <button onClick={() => setViewTab('howItWorks')} className="hover:text-[#003399] transition-colors">Como Funciona</button>
            <button onClick={() => setViewTab('differentials')} className="hover:text-[#003399] transition-colors">Diferenciais</button>
            <button onClick={() => setViewTab('generics')} className="hover:text-[#003399] transition-colors">Genéricos</button>
            <button onClick={() => setViewTab('aboutCimed')} className="hover:text-[#003399] transition-colors">Sobre a Cimed</button>
          </nav>
          <button 
            onClick={() => setViewTab('consult')}
            className="bg-[#003399] text-white px-4 md:px-6 py-2 md:py-2.5 rounded-full font-black text-[9px] md:text-[10px] uppercase tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all shadow-lg hover:shadow-[#FFD100]/30"
          >
            Acessar Plataforma
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-28 md:pt-40 pb-12 md:pb-20 px-6 relative">
        <div className="absolute top-20 -right-20 w-[20rem] md:w-[40rem] h-[20rem] md:h-[40rem] bg-[#FFD100]/10 rounded-full blur-[80px] md:blur-[120px] -z-10"></div>
        <div className="absolute bottom-0 -left-20 w-[15rem] md:w-[30rem] h-[15rem] md:h-[30rem] bg-[#003399]/5 rounded-full blur-[80px] md:blur-[120px] -z-10"></div>
        
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="space-y-6 md:space-y-8 animate-in slide-in-from-left duration-1000">
            <div className="inline-flex items-center gap-2 bg-[#FFD100]/20 text-[#003399] px-4 py-1.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest border border-[#FFD100]/30">
              <span className="flex h-2 w-2 rounded-full bg-[#FFD100] animate-pulse"></span>
              Líder em inovação no balcão
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-[#003399] leading-[1.1] md:leading-[1] tracking-tighter text-left">
              Atendimento de <span className="text-[#FFD100] drop-shadow-sm">Elite</span> para Balconistas.
            </h1>
            <p className="text-base md:text-lg text-slate-500 font-medium max-w-xl leading-relaxed text-left">
              Transforme cada atendimento em uma venda estratégica. O PharmaPro Cimed utiliza inteligência artificial avançada para sugerir o tratamento completo, aumentando seu ticket médio e a confiança do cliente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => setViewTab('consult')}
                className="bg-[#FFD100] text-[#003399] px-8 md:px-10 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] font-black text-xs md:text-sm uppercase tracking-widest hover:bg-[#003399] hover:text-white transition-all shadow-2xl hover:scale-105 active:scale-95"
              >
                Ativar Assistente Agora
              </button>
              <div className="flex items-center gap-4 px-5 md:px-6 py-3 border border-slate-100 rounded-2xl bg-white/50 backdrop-blur-sm">
                 <div className="flex -space-x-3">
                    {[1,2,3].map(i => <div key={i} className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-200 border-2 md:border-4 border-white flex items-center justify-center text-xs md:text-sm shadow-sm">👨‍⚕️</div>)}
                 </div>
                 <div className="text-left">
                    <span className="block text-[9px] md:text-[10px] font-black text-slate-800 uppercase leading-none">+5.000 Farmácias</span>
                    <span className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase">Utilizando a plataforma</span>
                 </div>
              </div>
            </div>
          </div>

          <div className="relative animate-in zoom-in duration-1000 delay-300 mt-12 lg:mt-0">
             <div className="bg-gradient-to-br from-[#003399] to-[#001f5c] p-0.5 md:p-1 rounded-[2.5rem] md:rounded-[3.5rem] shadow-[0_30px_60px_-15px_rgba(0,51,153,0.3)] md:shadow-[0_50px_100px_-20px_rgba(0,51,153,0.4)] border-[6px] md:border-[12px] border-white relative overflow-hidden group">
                <div className="bg-white/5 backdrop-blur-md p-6 md:p-10 rounded-[2.2rem] md:rounded-[2.8rem] border border-white/10 space-y-6 md:space-y-8">
                   <div className="flex items-center gap-4 md:gap-5">
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-[#FFD100] rounded-[1.2rem] md:rounded-[1.5rem] flex items-center justify-center text-2xl md:text-3xl shadow-lg shadow-[#FFD100]/20 group-hover:rotate-12 transition-transform">🤖</div>
                      <div className="text-left">
                        <p className="text-[#FFD100] font-black text-[10px] md:text-xs uppercase tracking-widest">IA PharmaPro Online</p>
                        <p className="text-blue-100 text-xs md:text-sm font-medium">Analisando Sintomas...</p>
                      </div>
                   </div>
                   <div className="p-4 md:p-5 bg-white/10 rounded-2xl md:rounded-3xl border border-white/10 text-left">
                      <p className="text-white/90 text-xs md:text-sm italic font-medium">"Cliente com tosse seca persistente e cansaço físico há 3 dias..."</p>
                   </div>
                   <div className="grid grid-cols-1 gap-3 md:gap-4 text-left">
                      <div className="p-3 md:p-4 bg-emerald-500/20 rounded-xl md:rounded-2xl border border-emerald-500/30 flex items-center justify-between">
                         <div>
                            <p className="text-[8px] md:text-[10px] text-emerald-300 font-bold uppercase tracking-widest mb-0.5 md:mb-1">Indicado (Tratamento)</p>
                            <p className="text-white font-black text-sm md:text-base">Cimegripe + Carbocisteína</p>
                         </div>
                         <span className="text-xl md:text-2xl">✅</span>
                      </div>
                      <div className="p-3 md:p-4 bg-[#FFD100]/20 rounded-xl md:rounded-2xl border border-[#FFD100]/30 flex items-center justify-between">
                         <div>
                            <p className="text-[8px] md:text-[10px] text-[#FFD100] font-bold uppercase tracking-widest mb-0.5 md:mb-1">Venda+ (Recuperação)</p>
                            <p className="text-white font-black text-sm md:text-base">Lavitan Vitamina C 1g</p>
                         </div>
                         <span className="text-xl md:text-2xl">⚡</span>
                      </div>
                   </div>
                   <div className="pt-4 border-t border-white/10 flex justify-between items-center text-left">
                      <div className="flex-1 mr-4 md:mr-6">
                        <div className="h-1.5 md:h-2 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-[#FFD100] w-[94%] shadow-[0_0_10px_rgba(255,209,0,0.6)]"></div>
                        </div>
                        <p className="text-[8px] md:text-[9px] text-white/40 mt-1.5 md:mt-2 font-black uppercase tracking-widest">Chance de Fechamento: 94%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] md:text-[9px] text-white/40 font-black uppercase tracking-widest">Valor do Ticket</p>
                        <p className="text-[#FFD100] font-black text-base md:text-lg">R$ 84,90</p>
                      </div>
                   </div>
                </div>
             </div>
             {/* Floating Elements - Adjusted for mobile */}
             <div className="absolute -bottom-6 -right-4 md:-bottom-10 md:-right-6 w-28 h-28 md:w-36 md:h-36 bg-[#FFD100] rounded-[1.5rem] md:rounded-[2rem] -z-10 rotate-12 shadow-2xl flex flex-col items-center justify-center text-[#003399]">
                <span className="text-3xl md:text-4xl font-black">74%</span>
                <span className="text-[8px] md:text-[9px] font-black uppercase text-center mt-1">+ Ticket<br/>Médio</span>
             </div>
             <div className="absolute -top-6 -left-6 md:-top-10 md:-left-10 w-20 h-20 md:w-28 md:h-28 bg-[#003399] rounded-full -z-10 animate-bounce shadow-2xl flex items-center justify-center text-2xl md:text-3xl">✨</div>
          </div>
        </div>
      </section>

      {/* Benefits Section Preview */}
      <section id="beneficios" className="py-24 bg-slate-50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#003399]">Por que PharmaPro?</h2>
            <p className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">O Poder da <span className="text-[#003399]">Cimed</span> no seu bolso.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'IA Especialista', desc: 'Base de dados alimentada com todo o portfólio estratégico Cimed para recomendações precisas.', icon: '🧠', color: 'bg-blue-50' },
              { title: 'Venda Consultiva', desc: 'Aprenda a oferecer o produto certo para o sintoma certo, sem empurrar, mas sim tratando.', icon: '🤝', color: 'bg-yellow-50' },
              { title: 'Mais Comissões', desc: 'Foco total em cross-selling (venda casada) que aumenta o ticket médio e seus ganhos.', icon: '📈', color: 'bg-emerald-50' }
            ].map((b, i) => (
              <div key={i} className={`p-10 rounded-[2.5rem] ${b.color} border border-slate-100 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 group text-left`}>
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">{b.icon}</div>
                <h3 className="text-xl font-black text-slate-800 mb-4">{b.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section id="proposta" className="py-24 bg-[#003399] text-white overflow-hidden relative">
         <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
            <div className="grid grid-cols-6 h-full">
               {[...Array(24)].map((_, i) => <div key={i} className="border border-white"></div>)}
            </div>
         </div>
         <div className="max-w-5xl mx-auto px-6 relative z-10">
            <div className="text-center mb-16 space-y-4">
               <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD100]">A Diferença é Brutal</h2>
               <p className="text-4xl font-black">O Balconista Comum vs <span className="text-[#FFD100]">PharmaPro</span></p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
               <div className="bg-white/5 backdrop-blur-sm p-10 rounded-[2.5rem] border border-white/10 opacity-60 text-left">
                  <h3 className="text-xl font-black mb-8 text-white/50">Balconista Padrão</h3>
                  <ul className="space-y-6">
                     <li className="flex gap-4 items-start text-sm">
                        <span className="text-red-400">❌</span>
                        <p>Vende apenas o que o cliente pede.</p>
                     </li>
                     <li className="flex gap-4 items-start text-sm">
                        <span className="text-red-400">❌</span>
                        <p>Esquece de alertar sobre contraindicações básicas.</p>
                     </li>
                     <li className="flex gap-4 items-start text-sm">
                        <span className="text-red-400">❌</span>
                        <p>Ticket médio baixo (apenas 1 item).</p>
                     </li>
                     <li className="flex gap-4 items-start text-sm">
                        <span className="text-red-400">❌</span>
                        <p>Dificuldade em explicar benefícios técnicos.</p>
                     </li>
                  </ul>
               </div>
               <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl scale-105 border-4 border-[#FFD100] text-left">
                  <h3 className="text-xl font-black mb-8 text-[#003399] animate-blink-10s">PharmaPro Cimed</h3>
                  <ul className="space-y-6">
                     <li className="flex gap-4 items-start text-sm text-slate-700">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <p className="font-bold">Oferece o tratamento completo (Combo).</p>
                     </li>
                     <li className="flex gap-4 items-start text-sm text-slate-700">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <p className="font-bold">Aumenta a confiança do cliente com embasamento.</p>
                     </li>
                     <li className="flex gap-4 items-start text-sm text-slate-700">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <p className="font-bold">Ticket médio 2x a 3x maior por atendimento.</p>
                     </li>
                     <li className="flex gap-4 items-start text-sm text-slate-700">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <p className="font-bold">Treinamento contínuo em farmacologia aplicada.</p>
                     </li>
                  </ul>
               </div>
            </div>
         </div>
      </section>

      {/* Footer / CTA Final */}
      <footer className="py-32 px-6 text-center bg-white">
         <div className="max-w-3xl mx-auto space-y-12">
            <div className="text-6xl mb-8 animate-bounce">🚀</div>
            <h2 className="text-5xl font-black text-[#003399] tracking-tighter">Pronto para subir de nível?</h2>
            <p className="text-lg text-slate-500 font-medium">Junte-se a milhares de balconistas que já estão dominando o balcão com a tecnologia Cimed.</p>
            <div className="flex flex-col items-center gap-6">
               <button 
                onClick={() => {setViewTab('consult'); window.scrollTo(0,0)}}
                className="bg-[#003399] text-white px-16 py-6 rounded-[2.5rem] font-black text-lg uppercase tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all shadow-2xl hover:scale-110 active:scale-95"
               >
                  Começar Agora Grátis
               </button>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Uso exclusivo para profissionais de farmácia</p>
            </div>
         </div>
         <div className="mt-20 md:mt-40 pt-10 border-t border-slate-100 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-slate-400 font-medium text-xs">
            <div className="flex flex-col items-center md:items-start gap-1">
               <p>© 2024 PharmaPro Cimed. Todos os direitos reservados.</p>
            </div>
            <div className="flex flex-wrap justify-center md:justify-end gap-4 md:gap-10">
               <button onClick={() => {setViewTab('aboutCimed'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Sobre a Cimed</button>
               <button onClick={() => {setViewTab('benefits'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Benefícios</button>
               <button onClick={() => {setViewTab('howItWorks'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Como Funciona</button>
               <button onClick={() => {setViewTab('differentials'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Diferenciais</button>
               <button onClick={() => {setViewTab('generics'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Genéricos</button>
               <button onClick={() => {setViewTab('terms'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Termos de Uso</button>
               <button onClick={() => {setViewTab('privacy'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Privacidade</button>
               <button onClick={() => {setViewTab('help'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Ajuda</button>
               <button onClick={() => {setViewTab('feedback'); window.scrollTo(0,0)}} className="hover:text-[#003399] transition-colors">Feedback</button>
            </div>
         </div>
      </footer>
    </div>
  );

  const renderTermsOfUse = () => (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 animate-in fade-in duration-700 pb-20">
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center sticky top-0 z-[100]">
         <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewTab('landing')}>
            <span className="text-2xl">💊</span>
            <span className="font-black text-[#003399] animate-blink-10s">PharmaPro <span className="text-[#FFD100]">Cimed</span></span>
         </div>
         <button onClick={() => setViewTab('landing')} className="text-xs font-black uppercase text-[#003399] hover:text-[#FFD100] transition-colors">Sair</button>
      </header>
      <div className="max-w-3xl mx-auto px-6 pt-16 space-y-12 text-left">
         <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black text-[#003399] tracking-tight">Termos de Uso</h1>
            <p className="text-slate-400 text-sm font-medium">Última atualização: Maio de 2024</p>
         </div>
         <div className="space-y-8 text-slate-600 leading-relaxed font-medium">
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">1. Aceitação dos Termos</h2>
               <p>Ao acessar e utilizar a plataforma PharmaPro Cimed, você concorda integralmente com estes termos. Este sistema é destinado exclusivamente a profissionais que atuam no balcão de farmácias e drogarias no território brasileiro.</p>
            </section>
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">2. Isenção de Responsabilidade Médica</h2>
               <div className="bg-amber-50 border-l-4 border-[#FFD100] p-6 rounded-r-2xl">
                  <p className="text-amber-900 font-bold">IMPORTANTE: A inteligência artificial integrada nesta plataforma é uma ferramenta de suporte à decisão e sugestão de vendas consultivas. Ela NÃO substitui o julgamento clínico do farmacêutico responsável, nem o diagnóstico de um médico qualificado.</p>
               </div>
               <p>As sugestões geradas baseiam-se em algoritmos de processamento de linguagem natural e no catálogo de produtos Cimed. O usuário assume total responsabilidade pela conferência técnica antes da entrega de qualquer produto ao cliente final.</p>
            </section>
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">3. Propriedade Intelectual</h2>
               <p>Todo o conteúdo, marcas (Cimed, Lavitan, Carmed, etc.), algoritmos e design da interface são de propriedade exclusiva da Cimed Farmacêutica ou de seus licenciadores. É proibida a reprodução, engenharia reversa ou uso comercial indevido dos dados aqui contidos.</p>
            </section>
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">4. Modificações no Serviço</h2>
               <p>A Cimed reserva-se o direito de atualizar, modificar ou descontinuar qualquer funcionalidade da plataforma a qualquer momento, visando a melhoria contínua e a segurança dos dados.</p>
            </section>
         </div>
         <div className="pt-10 border-t border-slate-200 flex flex-col gap-4">
            <button onClick={() => setViewTab('landing')} className="bg-[#003399] text-white px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all self-start">Voltar ao Início</button>
         </div>
      </div>
    </div>
  );

  const renderPrivacyPolicy = () => (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 animate-in fade-in duration-700 pb-20">
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center sticky top-0 z-[100]">
         <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewTab('landing')}>
            <span className="text-2xl">💊</span>
            <span className="font-black text-[#003399] animate-blink-10s">PharmaPro <span className="text-[#FFD100]">Cimed</span></span>
         </div>
         <button onClick={() => setViewTab('landing')} className="text-xs font-black uppercase text-[#003399] hover:text-[#FFD100] transition-colors">Sair</button>
      </header>
      <div className="max-w-3xl mx-auto px-6 pt-16 space-y-12 text-left">
         <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black text-[#003399] tracking-tight">Política de Privacidade</h1>
            <p className="text-slate-400 text-sm font-medium">Conformidade com a LGPD • Atualizado em Maio de 2024</p>
         </div>
         <div className="space-y-8 text-slate-600 leading-relaxed font-medium">
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">1. Coleta de Dados</h2>
               <p>Para o funcionamento da IA, processamos apenas os relatos de sintomas e perfis genéricos inseridos pelo balconista. Não solicitamos nem armazenamos nomes, CPFs, endereços ou qualquer dado que possa identificar o cliente final da farmácia.</p>
            </section>
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">2. Uso das Informações</h2>
               <p>Os dados de consulta são utilizados exclusivamente para:</p>
               <ul className="list-disc pl-6 space-y-2">
                  <li>Geração de recomendações de produtos Cimed em tempo real.</li>
                  <li>Melhoria da precisão dos modelos de linguagem.</li>
                  <li>Análise estatística agregada (não identificável) de tendências de balcão.</li>
               </ul>
            </section>
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">3. Compartilhamento com Terceiros</h2>
               <p>Seus dados não são vendidos para terceiros. O processamento de IA é realizado via Google Cloud e Gemini API sob rígidos protocolos de segurança e confidencialidade empresarial.</p>
            </section>
            <section className="space-y-4">
               <h2 className="text-xl font-black text-slate-800">4. Seus Direitos</h2>
               <p>De acordo com a LGPD, você tem o direito de solicitar a exclusão de seus dados de perfil de balconista ou obter informações sobre como seus dados estão sendo tratados enviando um e-mail para dpo@cimed.com.br.</p>
            </section>
         </div>
         <div className="pt-10 border-t border-slate-200 flex flex-col gap-4">
            <button onClick={() => setViewTab('landing')} className="bg-[#003399] text-white px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all self-start">Aceitar e Voltar</button>
         </div>
      </div>
    </div>
  );

  const renderHelpPage = () => (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 animate-in fade-in duration-700 pb-20">
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center sticky top-0 z-[100]">
         <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewTab('landing')}>
            <span className="text-2xl">💊</span>
            <span className="font-black text-[#003399] animate-blink-10s">PharmaPro <span className="text-[#FFD100]">Cimed</span></span>
         </div>
         <button onClick={() => setViewTab('landing')} className="text-xs font-black uppercase text-[#003399] hover:text-[#FFD100] transition-colors">Sair</button>
      </header>
      
      <div className="max-w-4xl mx-auto px-6 pt-16 space-y-16 text-left">
         <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-black text-[#003399] tracking-tight">Central de Ajuda</h1>
            <p className="text-slate-500 font-medium max-w-lg mx-auto text-center">Precisa de apoio? Estamos aqui para garantir que você tenha a melhor experiência dominando o balcão.</p>
         </div>

         <div className="space-y-8">
            <h2 className="text-xl font-black text-[#003399] uppercase tracking-widest flex items-center gap-3">
               <span className="bg-[#FFD100] text-[#003399] w-8 h-8 rounded-lg flex items-center justify-center text-sm">?</span>
               Perguntas Frequentes
            </h2>
            <div className="grid gap-4">
               {[
                  { q: "A IA substitui o farmacêutico?", a: "Absolutamente não. A IA PharmaPro é uma ferramenta de consulta para agilizar o atendimento e sugerir combos de venda. A palavra final e a responsabilidade técnica são sempre do profissional presente no balcão." },
                  { q: "O catálogo é atualizado automaticamente?", a: "Sim, o catálogo reflete os produtos estratégicos da Cimed e suas disponibilidades genéricas para o mercado brasileiro." },
                  { q: "Como a IA sugere o ticket médio alto?", a: "Ela utiliza algoritmos de cross-selling que relacionam sintomas agudos (ex: gripe) com necessidades de recuperação (ex: vitaminas), criando combos lógicos e benéficos para o cliente." },
                  { q: "A plataforma funciona offline?", a: "Atualmente, a plataforma requer conexão constante com a internet para processar as consultas via IA de forma rápida e precisa." }
               ].map((faq, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                     <h3 className="font-black text-slate-800 mb-2">{faq.q}</h3>
                     <p className="text-sm text-slate-500 font-medium leading-relaxed">{faq.a}</p>
                  </div>
               ))}
            </div>
         </div>

         <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#003399] text-white p-10 rounded-3xl shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-10 text-6xl group-hover:rotate-12 transition-transform">📧</div>
               <h3 className="text-xl font-black mb-4">Suporte Técnico</h3>
               <p className="text-blue-100 text-sm mb-8 leading-relaxed">Teve algum problema com a plataforma ou tem sugestão de novos produtos? Nossa equipe técnica está pronta para ajudar.</p>
               <a href="mailto:suporte@pharmapro.com.br" className="inline-block bg-[#FFD100] text-[#003399] px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform">Enviar E-mail</a>
            </div>
            <div className="bg-white border-2 border-slate-100 p-10 rounded-3xl shadow-sm group text-left">
               <h3 className="text-xl font-black text-[#003399] mb-4">Treinamento Cimed</h3>
               <p className="text-slate-500 text-sm mb-8 leading-relaxed">Quer se aprofundar ainda mais nos produtos Cimed e técnicas de venda? Acesse nossa academia de cursos online.</p>
               <a href="https://cimed.com.br" target="_blank" className="inline-block bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-colors">Acessar Cimed Pro</a>
            </div>
         </div>

         <div className="pt-10 border-t border-slate-200 text-center flex flex-col items-center gap-6">
            <button onClick={() => setViewTab('landing')} className="bg-[#003399] text-white px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:bg-[#FFD100] hover:text-[#003399] transition-all">Voltar ao Início</button>
         </div>
      </div>
    </div>
  );

  const renderProductCardItem = (item: any) => {
    const p = item.catalogMatch;
    return (
      <div key={item.name} className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm mb-2 hover:border-indigo-200 transition-colors text-left relative overflow-hidden">
        {p?.promotion && (
          <div className="absolute top-0 right-0 bg-[#FFD100] text-[#003399] text-[8px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-tighter z-10">
            {p.promotion}
          </div>
        )}
        <div className="flex justify-between items-start">
          <div className="font-bold text-slate-800 text-sm">{p ? p.name : item.name}</div>
          {p && <div className="text-emerald-600 font-bold text-sm whitespace-nowrap ml-2">R$ {p.price.toFixed(2)}</div>}
        </div>
        {item.reason && <p className="text-[11px] text-slate-500 mt-1 leading-tight">{item.reason}</p>}
        {item.whatToSay && (
          <div className="mt-2 p-2 bg-indigo-50 rounded-lg border-l-4 border-indigo-400">
            <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest mb-0.5 flex items-center gap-1">
              <span>💬</span> O que falar:
            </p>
            <p className="text-[11px] text-indigo-900 font-bold italic leading-tight">"{item.whatToSay}"</p>
          </div>
        )}
        {p && (
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${p.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              Estoque: {p.stock}
            </span>
            <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full uppercase">
              {p.category}
            </span>
          </div>
        )}
      </div>
    );
  };

  if (viewTab === 'landing') {
    return renderLandingPage();
  }

  if (viewTab === 'terms') {
    return renderTermsOfUse();
  }

  if (viewTab === 'privacy') {
    return renderPrivacyPolicy();
  }

  if (viewTab === 'help') {
    return renderHelpPage();
  }

  if (viewTab === 'benefits') {
    return (
      <Layout>
        <button onClick={() => setViewTab('landing')} className="mb-4 text-[10px] font-black uppercase text-indigo-600 flex items-center gap-2">← Voltar</button>
        {renderBenefitsPage()}
      </Layout>
    );
  }

  if (viewTab === 'howItWorks') {
    return (
      <Layout>
        <button onClick={() => setViewTab('landing')} className="mb-4 text-[10px] font-black uppercase text-indigo-600 flex items-center gap-2">← Voltar</button>
        {renderHowItWorksPage()}
      </Layout>
    );
  }

  if (viewTab === 'differentials') {
    return (
      <Layout>
        <button onClick={() => setViewTab('landing')} className="mb-4 text-[10px] font-black uppercase text-indigo-600 flex items-center gap-2">← Voltar</button>
        {renderDifferentialsPage()}
      </Layout>
    );
  }

  if (viewTab === 'generics') {
    return (
      <Layout>
        <button onClick={() => setViewTab('landing')} className="mb-4 text-[10px] font-black uppercase text-indigo-600 flex items-center gap-2">← Voltar</button>
        {renderGenericsPage()}
      </Layout>
    );
  }

  if (viewTab === 'feedback') {
    return (
      <Layout>
        <button onClick={() => setViewTab('landing')} className="mb-4 text-[10px] font-black uppercase text-indigo-600 flex items-center gap-2">← Voltar</button>
        <FeedbackPage setViewTab={setViewTab} />
      </Layout>
    );
  }

  if (viewTab === 'aboutCimed') {
    return (
      <Layout>
        <button onClick={() => setViewTab('landing')} className="mb-4 text-[10px] font-black uppercase text-indigo-600 flex items-center gap-2">← Voltar</button>
        <AboutCimedPage setViewTab={setViewTab} />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 flex w-full lg:w-auto overflow-x-auto scrollbar-hide no-scrollbar gap-1">
                <button
                    onClick={() => setViewTab('consult')}
                    className={`flex-1 min-w-[90px] md:min-w-[120px] py-2.5 md:py-3 px-3 md:px-6 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 whitespace-nowrap ${
                        viewTab === 'consult' 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                >
                    <span className="text-base md:text-lg">🤖</span> Assistente
                </button>
                <button
                    onClick={() => setViewTab('vendaPlus')}
                    className={`flex-1 min-w-[90px] md:min-w-[120px] py-2.5 md:py-3 px-3 md:px-6 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 whitespace-nowrap ${
                        viewTab === 'vendaPlus' 
                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                >
                    <span className="text-base md:text-lg">💰</span> Venda +
                </button>
                <button
                    onClick={() => setViewTab('training')}
                    className={`flex-1 min-w-[90px] md:min-w-[120px] py-2.5 md:py-3 px-3 md:px-6 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 whitespace-nowrap ${
                        viewTab === 'training' 
                        ? 'bg-indigo-900 text-white shadow-lg shadow-indigo-900/20' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                >
                    <span className="text-base md:text-lg">🎓</span> Academia
                </button>
                <button
                    onClick={() => setViewTab('catalog')}
                    className={`flex-1 min-w-[90px] md:min-w-[120px] py-2.5 md:py-3 px-3 md:px-6 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 whitespace-nowrap ${
                        viewTab === 'catalog' 
                        ? 'bg-yellow-400 text-[#003399] shadow-lg shadow-yellow-200' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                >
                    <span className="text-base md:text-lg">📋</span> Catálogo
                </button>
                <button
                    onClick={() => setViewTab('reports')}
                    className={`flex-1 min-w-[90px] md:min-w-[120px] py-2.5 md:py-3 px-3 md:px-6 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 whitespace-nowrap ${
                        viewTab === 'reports' 
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                >
                    <span className="text-base md:text-lg">📊</span> Relatórios
                </button>
                <button
                    onClick={() => setViewTab('compare')}
                    className={`flex-1 min-w-[90px] md:min-w-[120px] py-2.5 md:py-3 px-3 md:px-6 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 whitespace-nowrap ${
                        viewTab === 'compare' 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                >
                    <span className="text-base md:text-lg">⚖️</span> Comparar {compareList.length > 0 && `(${compareList.length})`}
                </button>
            </div>
            
            <button 
              onClick={() => {setViewTab('landing'); window.scrollTo(0,0)}}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[9px] font-black text-slate-500 hover:text-[#003399] transition-all uppercase flex items-center gap-2 rounded-full border border-slate-200"
            >
              <span>←</span> Voltar para a Landing
            </button>
        </div>

        {viewTab === 'training' ? renderTrainingPage() : viewTab === 'reports' ? renderReportsPage() : viewTab === 'compare' ? renderComparePage() : viewTab === 'howItWorks' ? renderHowItWorksPage() : viewTab === 'differentials' ? renderDifferentialsPage() : viewTab === 'vendaPlus' ? renderVendaPlus() : viewTab === 'consult' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-500">
            <div className="lg:col-span-4 space-y-6">
                <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h2 className="text-base font-black mb-4 flex items-center gap-2 text-left uppercase tracking-tight">
                        <span className="text-indigo-600 text-xl">👤</span> Perfil do Balconista
                    </h2>
                    <div className="grid grid-cols-1 gap-4 text-sm text-left">
                        <div className="relative">
                            <label className="text-[9px] uppercase font-black text-slate-400 absolute left-3 top-1 tracking-widest">Nome</label>
                            <input 
                                type="text" 
                                value={clerk.name}
                                onChange={(e) => setClerk({...clerk, name: e.target.value})}
                                className="w-full pt-5 pb-2 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm"
                            />
                        </div>
                        <div className="relative">
                            <label className="text-[9px] uppercase font-black text-slate-400 absolute left-3 top-1 tracking-widest">Experiência</label>
                            <select 
                                value={clerk.experience}
                                onChange={(e) => setClerk({...clerk, experience: e.target.value as any})}
                                className="w-full pt-5 pb-2 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm appearance-none"
                            >
                                <option value="iniciante">Iniciante</option>
                                <option value="intermediário">Intermediário</option>
                                <option value="experiente">Experiente</option>
                            </select>
                        </div>
                    </div>
                </section>

                <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-black flex items-center gap-2 text-left uppercase tracking-tight">
                          <span className="text-indigo-600 text-xl">🛒</span> Ficha do Atendimento
                      </h2>
                      <div className="relative">
                        <button
                          type="button"
                          onMouseEnter={() => setShowSymptomsTooltip(true)}
                          onMouseLeave={() => setShowSymptomsTooltip(false)}
                          onClick={() => setShowSymptomsTooltip(!showSymptomsTooltip)}
                          className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-[10px] flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all border border-slate-200 font-black"
                        >
                          ?
                        </button>
                        {showSymptomsTooltip && (
                          <div className="absolute right-0 bottom-full mb-3 w-64 p-5 bg-slate-900 text-white text-[11px] rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in duration-200 text-left border border-white/10">
                            <p className="font-black text-indigo-400 uppercase tracking-widest mb-2 text-[9px]">Como preencher?</p>
                            <p className="opacity-90 leading-relaxed font-medium">Descreva o que o cliente relatou. Quanto mais detalhes sobre tempo e intensidade, melhor a IA sugere o tratamento completo.</p>
                            <p className="mt-3 font-black text-indigo-300 uppercase text-[9px]">Exemplos:</p>
                            <ul className="mt-1 space-y-1.5 opacity-90 italic font-medium">
                              <li>• "Tosse seca e dor de garganta há 3 dias"</li>
                              <li>• "Febre de 38.5 e dor no corpo (Gripe)"</li>
                              <li>• "Azia e queimação após o almoço"</li>
                            </ul>
                            <div className="absolute top-full right-2 border-8 border-transparent border-t-slate-900"></div>
                          </div>
                        )}
                      </div>
                    </div>
                    <form onSubmit={handleConsult} className="space-y-4">
                        <div className="bg-indigo-50 p-1 rounded-xl flex gap-1 mb-2">
                            {(Object.values(AppMode) as AppMode[]).map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => setMode(m)}
                                    className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                                        mode === m ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-400/60 hover:text-indigo-500'
                                    }`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                        <div className="text-left">
                            <textarea 
                                required
                                rows={4}
                                placeholder="Relato do cliente..."
                                value={clientInput.symptoms}
                                onChange={(e) => setClientInput({...clientInput, symptoms: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 min-h-[140px] resize-none font-bold placeholder:text-slate-300"
                            />
                        </div>
                        <div className="flex gap-2">
                            <select 
                                value={clientInput.ageProfile}
                                onChange={(e) => setClientInput({...clientInput, ageProfile: e.target.value})}
                                className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-black appearance-none"
                            >
                                <option>Adulto</option>
                                <option>Criança</option>
                                <option>Idoso</option>
                                <option>Gestante</option>
                            </select>
                        </div>
                        <button 
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-2xl font-black text-white shadow-xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs ${
                                loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] shadow-indigo-200'
                            }`}
                        >
                            {loading ? (
                                <><span className="animate-spin text-lg">💊</span> Analisando...</>
                            ) : (
                                <><span>✨</span> Gerar Sugestão</>
                            )}
                        </button>
                    </form>
                </section>
            </div>

            <div className="lg:col-span-8">
                {loading && (
                  <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-slate-200 shadow-inner">
                    <div className="text-6xl mb-6 animate-pulse">🧪</div>
                    <p className="text-indigo-600 font-black text-xl text-center uppercase tracking-tighter">IA Analisando Sintomas</p>
                    <p className="text-slate-400 text-sm mt-2 font-bold text-center uppercase tracking-widest opacity-60">Consultando portfólio estratégico Cimed...</p>
                  </div>
                )}

                {!result && !loading && (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12 bg-slate-100 border-2 border-dashed border-slate-300 rounded-3xl opacity-70">
                        <div className="text-7xl mb-6 grayscale opacity-30">💊</div>
                        <h3 className="text-xl font-black text-slate-500 uppercase tracking-widest">Atendimento</h3>
                        <p className="text-slate-400 max-w-sm mx-auto mt-3 font-bold text-sm leading-relaxed">Inicie o atendimento preenchendo os dados do cliente para receber recomendações estratégicas.</p>
                    </div>
                )}

                {result && !loading && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500 text-left">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border-l-8 border-indigo-600">
                            <h3 className="text-[10px] uppercase font-black text-indigo-500 mb-2 tracking-widest">Avaliação da IA</h3>
                            <p className="text-slate-800 font-black text-xl leading-tight">{result.situation}</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 shadow-sm">
                                <h3 className="text-[10px] uppercase font-black text-emerald-700 mb-4 flex items-center gap-2 tracking-widest">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                                    Recomendação Principal
                                </h3>
                                <div className="space-y-3">{result.mainSuggestion.map(renderProductCardItem)}</div>
                            </div>
                            <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 shadow-sm">
                                <h3 className="text-[10px] uppercase font-black text-amber-700 mb-4 flex items-center gap-2 tracking-widest">
                                    <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                                    Venda Adicional (Combo)
                                </h3>
                                <div className="space-y-3">
                                    {result.upSellOpportunity && (
                                        <div className="mb-4 p-4 bg-indigo-100/50 rounded-2xl border border-indigo-200">
                                            <span className="text-[8px] font-black uppercase text-indigo-700 bg-white px-2 py-0.5 rounded-full mb-2 inline-block tracking-widest shadow-sm">🚀 Oportunidade Up-Sell (Premium)</span>
                                            {renderProductCardItem(result.upSellOpportunity)}
                                        </div>
                                    )}
                                    {result.crossSellOpportunity && (
                                        <div className="mb-4 p-4 bg-violet-100/50 rounded-2xl border border-violet-200">
                                            <span className="text-[8px] font-black uppercase text-violet-700 bg-white px-2 py-0.5 rounded-full mb-2 inline-block tracking-widest shadow-sm">🔗 Oportunidade Cross-Sell (Complementar)</span>
                                            {renderProductCardItem(result.crossSellOpportunity)}
                                        </div>
                                    )}
                                    {result.additionalSales.map(renderProductCardItem)}
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-700 to-indigo-900 p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group border-b-8 border-yellow-400">
                            <div className="absolute top-0 right-0 p-10 opacity-5 text-8xl font-black italic select-none">SCRIPT</div>
                            <h3 className="text-[10px] uppercase font-black text-indigo-200 mb-4 tracking-widest flex items-center gap-2">
                                💬 Script de Venda Sugerido
                            </h3>
                            <p className="text-xl md:text-2xl font-black leading-tight italic relative z-10">
                                "{result.pitch}"
                            </p>
                        </div>

                        {mode === AppMode.TRAINING && (
                            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                                <h2 className="text-xs uppercase font-black text-indigo-600 mb-4 tracking-widest">📚 Conhecimento Técnico</h2>
                                <div className="p-5 bg-indigo-50 rounded-2xl mb-6 border border-indigo-100">
                                    <p className="text-sm text-indigo-900 leading-relaxed font-bold italic">"{result.explanation}"</p>
                                </div>
                                {result.errorsToAvoid && result.errorsToAvoid.length > 0 && (
                                  <div className="mt-4 pt-6 border-t border-slate-100">
                                    <p className="text-[10px] uppercase font-black text-red-500 mb-3 tracking-widest">🚨 EVITAR NESTE CASO:</p>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      {result.errorsToAvoid.map((e, idx) => (
                                        <li key={idx} className="text-xs text-red-700 flex gap-3 items-center font-black bg-red-50 p-3 rounded-xl border border-red-100">
                                            <span className="w-2 h-2 bg-red-400 rounded-full shrink-0"></span> {e}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                            </div>
                        )}

                        <div className="bg-slate-900 p-6 rounded-3xl text-slate-300 text-xs flex flex-col sm:flex-row gap-6 items-center border border-slate-700 shadow-2xl">
                            <span className="text-4xl">🛡️</span>
                            <div>
                                <p className="font-black text-slate-100 uppercase mb-1 tracking-widest text-xs text-center sm:text-left">Segurança e Ética</p>
                                <p className="leading-relaxed opacity-75 font-bold text-center sm:text-left">{result.warnings}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500 space-y-4 md:space-y-6 text-left">
            <div className="bg-white p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
               <div className="text-center md:text-left">
                  <h2 className="text-xl md:text-2xl font-black text-indigo-900">Soluções Cimed</h2>
                  <p className="text-slate-500 text-xs md:text-sm font-medium">Portfólio estratégico para o balcão.</p>
               </div>
               
               <div className="flex flex-col md:flex-row gap-4 items-center w-full md:w-auto">
                 <div className="flex bg-slate-100 p-1 rounded-xl md:rounded-2xl">
                   <button 
                    onClick={() => setStockFilter('all')}
                    className={`px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black uppercase tracking-tighter transition-all ${stockFilter === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Todos
                   </button>
                   <button 
                    onClick={() => setStockFilter('available')}
                    className={`px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black uppercase tracking-tighter transition-all ${stockFilter === 'available' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Disponível
                   </button>
                   <button 
                    onClick={() => setStockFilter('outOfStock')}
                    className={`px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black uppercase tracking-tighter transition-all ${stockFilter === 'outOfStock' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Esgotado
                   </button>
                   <button 
                    onClick={() => setStockFilter('promotions')}
                    className={`px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black uppercase tracking-tighter transition-all ${stockFilter === 'promotions' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Promoções
                   </button>
                 </div>

                 <div className="relative w-full md:w-80">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                    <input 
                      type="text" 
                      placeholder="Buscar produto ou doença..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 md:py-3 bg-slate-50 border border-slate-200 rounded-xl md:rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs md:text-sm font-medium shadow-inner"
                    />
                 </div>
               </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {['Todos', 'Gripe e Resfriado', 'Dor e Febre', 'Vitaminas', 'Digestão', 'Cuidados e Higiene', 'Outros'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-tighter transition-all ${
                    selectedCategory === cat 
                    ? 'bg-indigo-600 text-white shadow-md scale-105' 
                    : 'bg-white text-slate-500 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  {cat === 'Gripe e Resfriado' ? '🤒 ' : 
                   cat === 'Dor e Febre' ? '🩹 ' : 
                   cat === 'Vitaminas' ? '⚡ ' : 
                   cat === 'Digestão' ? '🍃 ' : 
                   cat === 'Cuidados e Higiene' ? '🧼 ' : 
                   cat === 'Outros' ? '📦 ' : ''}
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 pb-12">
                {filteredCatalog.map((product) => (
                  <div 
                    key={product.id} 
                    onClick={() => setSelectedProduct(product)}
                    className="bg-white rounded-2xl md:rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group text-left cursor-pointer"
                  >
                    <div className="p-1 relative">
                      {product.promotion && (
                        <div className="absolute top-4 right-4 bg-[#FFD100] text-[#003399] text-[9px] md:text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg z-10 animate-bounce">
                          {product.promotion}
                        </div>
                      )}
                      <div className="h-32 md:h-44 bg-slate-50 rounded-xl md:rounded-[1.8rem] flex items-center justify-center text-4xl md:text-6xl group-hover:scale-105 transition-transform duration-500 ease-out">
                        {product.category.includes('Gripe') ? '🤒' : 
                         product.category.includes('Vitamina') || product.category.includes('Multivitamínico') ? '⚡' : 
                         product.category.includes('Labial') ? '💄' : 
                         product.category.includes('Dor') ? '🩹' : 
                         product.category.includes('Digestão') || product.category.includes('Estômago') ? '🍃' :
                         product.category.includes('Vermífugo') ? '🐛' :
                         product.category.includes('Alergia') ? '🤧' : 
                         product.category.includes('Higiene') ? '🧼' : '📦'}
                      </div>
                    </div>
                    <div className="p-4 md:p-6 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[8px] md:text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">{product.category}</span>
                        <div className="flex flex-col items-end">
                           <span className="text-base md:text-xl font-black text-emerald-600">R$ {product.price.toFixed(2)}</span>
                        </div>
                      </div>
                      <h3 className="font-black text-slate-800 text-sm md:text-base leading-tight mb-2 h-8 md:h-12 overflow-hidden line-clamp-2">{product.name}</h3>
                      <p className="text-[10px] md:text-xs text-slate-400 font-medium leading-relaxed mb-5 line-clamp-2">{product.description}</p>
                      
                      <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                         <div className="flex flex-col">
                            <span className="text-[8px] md:text-[9px] uppercase font-bold text-slate-300">Estoque</span>
                            <span className={`text-[10px] md:text-xs font-black ${product.stock > 10 ? 'text-green-600' : 'text-amber-600'}`}>
                              {product.stock > 0 ? `${product.stock} un` : 'Esgotado'}
                            </span>
                         </div>
                         <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setClientInput({...clientInput, symptoms: `Interesse no produto: ${product.name}`});
                            setViewTab('consult');
                            window.scrollTo(0,0);
                          }}
                          className="bg-slate-900 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-xl text-[9px] md:text-[10px] font-black uppercase hover:bg-indigo-600 hover:scale-105 transition-all shadow-md active:scale-95"
                         >
                            Consultar IA
                         </button>
                         <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (compareList.find(p => p.id === product.id)) {
                              setCompareList(compareList.filter(p => p.id !== product.id));
                            } else {
                              if (compareList.length >= 3) {
                                alert('Máximo de 3 produtos para comparação.');
                                return;
                              }
                              setCompareList([...compareList, product]);
                            }
                          }}
                          className={`px-3 md:px-4 py-2 md:py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md active:scale-95 text-[9px] md:text-[10px] font-black uppercase ${
                            compareList.find(p => p.id === product.id) 
                            ? 'bg-indigo-600 text-white' 
                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-600 hover:text-indigo-600'
                          }`}
                         >
                            <span>⚖️</span>
                            <span>{compareList.find(p => p.id === product.id) ? 'Remover' : 'Comparar'}</span>
                         </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Product Detail Modal */}
            {selectedProduct && (
              <div 
                className="fixed inset-0 z-[200] flex items-center justify-center p-2 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={() => setSelectedProduct(null)}
              >
                <div 
                  className="bg-white w-full max-w-2xl rounded-3xl md:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 relative max-h-[95vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    onClick={() => setSelectedProduct(null)}
                    className="absolute top-4 md:top-6 right-4 md:right-6 w-8 h-8 md:w-10 md:h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all z-10"
                  >
                    ✕
                  </button>
                  
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-1/2 bg-slate-50 p-6 md:p-8 flex items-center justify-center text-7xl md:text-9xl">
                      {selectedProduct.category.includes('Gripe') ? '🤒' : 
                       selectedProduct.category.includes('Vitamina') || selectedProduct.category.includes('Multivitamínico') ? '⚡' : 
                       selectedProduct.category.includes('Labial') ? '💄' : 
                       selectedProduct.category.includes('Dor') ? '🩹' : 
                       selectedProduct.category.includes('Digestão') || selectedProduct.category.includes('Estômago') ? '🍃' :
                       selectedProduct.category.includes('Vermífugo') ? '🐛' :
                       selectedProduct.category.includes('Alergia') ? '🤧' : 
                       selectedProduct.category.includes('Higiene') ? '🧼' : '📦'}
                    </div>
                    <div className="md:w-1/2 p-6 md:p-10 flex flex-col">
                      <div className="mb-4 md:mb-6">
                        <span className="text-[9px] md:text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-2 md:mb-3 inline-block">
                          {selectedProduct.category}
                        </span>
                        <h2 className="text-xl md:text-3xl font-black text-slate-800 leading-tight mb-1 md:mb-2">
                          {selectedProduct.name}
                        </h2>
                        <p className="text-xl md:text-2xl font-black text-emerald-600">
                          R$ {selectedProduct.price.toFixed(2)}
                        </p>
                      </div>

                      <div className="space-y-4 md:space-y-6 flex-1">
                        <div>
                          <h4 className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 md:mb-2">Descrição Completa</h4>
                          <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed">
                            {selectedProduct.description}
                          </p>
                        </div>

                        {selectedProduct.benefits && selectedProduct.benefits.length > 0 && (
                          <div>
                            <h4 className="text-[9px] md:text-[10px] font-black uppercase text-emerald-600 tracking-widest mb-2">Benefícios Principais</h4>
                            <ul className="space-y-1.5">
                              {selectedProduct.benefits.map((benefit, idx) => (
                                <li key={idx} className="text-[11px] md:text-xs text-slate-600 flex gap-2 items-center font-medium">
                                  <span className="w-1 h-1 bg-emerald-400 rounded-full shrink-0"></span> {benefit}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex gap-6 md:gap-8">
                          <div>
                            <h4 className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5 md:mb-1">Estoque</h4>
                            <p className={`text-base md:text-lg font-black ${selectedProduct.stock > 10 ? 'text-green-600' : 'text-amber-600'}`}>
                              {selectedProduct.stock} un
                            </p>
                          </div>
                          <div>
                            <h4 className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5 md:mb-1">ID</h4>
                            <p className="text-base md:text-lg font-black text-slate-800">
                              #{selectedProduct.id}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 md:mt-10 flex flex-col sm:flex-row gap-3">
                        <button 
                          onClick={() => {
                            setClientInput({...clientInput, symptoms: `Interesse no produto: ${selectedProduct.name}`});
                            setViewTab('consult');
                            setSelectedProduct(null);
                            window.scrollTo(0,0);
                          }}
                          className="flex-1 bg-indigo-600 text-white py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-indigo-700 hover:scale-[1.02] transition-all shadow-lg active:scale-95"
                        >
                          Consultar IA
                        </button>
                        <button 
                          onClick={() => {
                            if (compareList.find(p => p.id === selectedProduct.id)) {
                              setCompareList(compareList.filter(p => p.id !== selectedProduct.id));
                            } else {
                              if (compareList.length >= 3) {
                                alert('Máximo de 3 produtos para comparação.');
                                return;
                              }
                              setCompareList([...compareList, selectedProduct]);
                            }
                          }}
                          className={`flex-1 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 ${
                            compareList.find(p => p.id === selectedProduct.id)
                            ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          ⚖️ {compareList.find(p => p.id === selectedProduct.id) ? 'Remover Comparação' : 'Adicionar ao Comparativo'}
                        </button>
                        <button 
                          onClick={() => setSelectedProduct(null)}
                          className="px-6 bg-slate-100 text-slate-600 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-slate-200 transition-all"
                        >
                          Fechar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {filteredCatalog.length === 0 && (
              <div className="text-center py-16 md:py-24 bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                <div className="text-5xl md:text-7xl mb-4 opacity-20">🔎</div>
                <p className="text-slate-400 font-bold text-sm md:text-lg">
                  Nenhum produto Cimed encontrado {searchTerm && `para "${searchTerm}"`} {selectedCategory !== 'Todos' && `na categoria "${selectedCategory}"`}.
                </p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('Todos');
                  }} 
                  className="mt-4 text-indigo-600 font-bold text-xs underline"
                >
                  Limpar filtros
                </button>
              </div>
            )}

            {compareList.length > 0 && (
              <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-bottom-10 duration-500">
                <div className="bg-slate-900 text-white px-6 py-4 rounded-[2rem] shadow-2xl flex items-center gap-6 border border-slate-700 backdrop-blur-md bg-opacity-90">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">⚖️</span>
                    <span className="text-sm font-black uppercase tracking-widest">{compareList.length} {compareList.length === 1 ? 'Produto' : 'Produtos'}</span>
                  </div>
                  <div className="h-6 w-px bg-slate-700"></div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setViewTab('compare')}
                      className="bg-[#FFD100] text-[#003399] px-6 py-2 rounded-xl font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-transform"
                    >
                      Comparar Agora
                    </button>
                    <button 
                      onClick={() => setCompareList([])}
                      className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-black uppercase text-[10px] tracking-widest transition-colors"
                    >
                      Limpar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
