// @ts-nocheck
// Ported from the original single-file Serconfer system; data now lives in Lovable Cloud.
import { useState, useEffect, useMemo, useRef } from "react";
import { useSerconferBackend, ChangePasswordCard } from "./backend";
import { UsersCard } from "./UsersCard";
import { ReportsView, CostsView, DatabaseCard } from "./ReportsCosts";


const INITIAL_COMPANIES = [
  {
    id: 'serconfer',
    shortName: 'SERCONFER',
    name: 'M SERCONFER SERVIÇOS EIRELI',
    cnpj: '06.203.214/0001-41',
    ie: '',
    address: 'Av. Dr. Gerino de Souza Filho, Nº 1073 Galpão 12 - Lauro de Freitas-BA - CEP 42738-200',
    phone: '(71) 99966-7518 / 98794-2636',
    email: 'valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com'
  },
  {
    id: 'vcas',
    shortName: 'VCAS',
    name: "VCA'S - SERRALHERIA IND. COMERCIO EIRELI - ME",
    cnpj: '10.344.443/0001-53',
    ie: '78.353.503',
    address: 'Av. Dr. Gerino de Souza Filho, 1061 Galpão 10 - Itinga - Lauro de Freitas-BA - CEP 42700-000',
    phone: '(71) 99966-7518 / 98794-2636',
    email: 'valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com'
  },
  {
    id: 'vgmetal',
    shortName: 'VG METAL',
    name: 'VG METAL SERRALHERIA LTDA',
    cnpj: '54.537.260/0001-20',
    ie: '',
    address: 'Av. Fortaleza - 573 Galpão 06 - Lauro de Freitas-BA - CEP 42.738-595',
    phone: '(71) 99966-7518 / 98794-2636',
    email: 'valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com'
  },
  {
    id: 'mfp',
    shortName: 'MFP',
    name: 'MFP SERRALHERIA INDUSTRIA E COMÉRCIO EIRELI',
    cnpj: '23.493.099/0001-06',
    ie: '',
    address: 'Av. Dr. Gerino de Souza Filho, 1215 - Lauro de Freitas-BA - CEP 42738-200',
    phone: '(71) 99966-7518 / 98794-2636',
    email: 'valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com'
  }
];

const STATUS_STYLES = {
  'Aguardando Aprovação': {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    text: 'text-amber-500'
  },
  'Aprovado': {
    badge: 'bg-green-100 text-green-800 border-green-300',
    dot: 'bg-green-500',
    text: 'text-green-600'
  },
  'Emitido NFe': {
    badge: 'bg-emerald-700 text-white border-emerald-800',
    dot: 'bg-white',
    text: 'text-emerald-800'
  },
  'Finalizado': {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
    text: 'text-blue-600'
  },
  'Cancelado': {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    dot: 'bg-rose-500',
    text: 'text-rose-600'
  }
};

const ALL_STATUSES = ['Aguardando Aprovação', 'Aprovado', 'Emitido NFe', 'Cancelado'];

const CompanyTag = ({ companies, companyId }) => {
  const c = (companies || []).find(x => x.id === companyId);
  if (!c) return null;
  return <span title={c.name} className="block w-fit mt-1 px-1.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-[10px] font-bold tracking-wide text-[#9B2C2C] uppercase">{c.shortName}</span>;
};

const DEFAULT_RESPONSIBILITIES = [
  { code: '01', description: 'FORNECIMENTO DE MÃO DE OBRA, EQUIPAMENTOS, FERRAMENTAS E MATERIAIS NECESSÁRIOS À PRESTAÇÃO DE SERVIÇO', contratada: true, contratante: false },
  { code: '02', description: "FORNECIMENTO DE EPI'S E EPC", contratada: true, contratante: false },
  { code: '03', description: 'FORNECIMENTO DE ALIMENTAÇÃO AOS COLABORADORES', contratada: true, contratante: false },
  { code: '04', description: 'DOCUMENTAÇÃO NECESSÁRIA PARA PRESTAÇÃO DOS SERVIÇOS', contratada: true, contratante: false },
  { code: '05', description: 'SEGURO DE VIDA DOS FUNCIONÁRIOS', contratada: true, contratante: false },
  { code: '06', description: 'TRANSPORTE DOS COLABORADORES', contratada: true, contratante: false },
  { code: '07', description: 'FRETE DOS MATERIAIS ATÉ A OBRA', contratada: true, contratante: false },
  { code: '08', description: 'VISITA TÉCNICA PARA CONFIRMAR AS MEDIDAS IN LOCO COM O ENGENHEIRO RESPONSÁVEL', contratada: true, contratante: false },
  { code: '09', description: 'TRANSPORTE VERTICAL E HORIZONTAL', contratada: true, contratante: false }
];

const DEFAULT_FINAL_NOTES = 'Os valores propostos assim como os prazos são passíveis de alteração, caso haja inclusão de itens não previstos anteriormente na visita, toda e qualquer alteração será negociada entre as partes previamente e formalizada via e-mail, carta etc. Os itens listados devem ser apresentados dentro das datas postas no cronograma com de acordo das partes para o cumprimento rigoroso da execução, tendo como consequência a entrega impreterível na data acordada. Para quaisquer dúvidas estaremos à disposição.';

const INITIAL_QUOTES = [
  {
    id: 'pc-8-113-26',
    number: 'PC. 8.113.26 rv 04',
    companyId: 'serconfer',
    obra: 'SAUPE',
    clientName: 'CILICON',
    clientCnpj: '06.203.214/0001-41',
    clientAddress: 'Rua Dr. Gerino de Souza Filho, N.1061 Galpão 10 – Itinga – Lauro de Freitas - BA',
    localObra: 'SALVADOR',
    contactName: 'ENGº CAMILA / VALMIR',
    contactPhone: '(71) 99966-7518',
    contactEmail: 'valmirserconfer@hotmail.com',
    date: '2026-09-29T10:30:00',
    status: 'Aguardando Aprovação',
    seller: 'Fabricio',
    introText: 'Prezados Senhores (a), venho por meio desta proposta técnica/comercial, apresentar as condições de fornecimento de prestação de serviços, em acordo com a solução de engenharia definida.',
    items: [
      {
        id: 'i-1',
        description: 'PORTÃO DE CORRER GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
        dimensions: '2,00 x 2,50 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 7212.60,
        laborPrice: 801.40
      },
      {
        id: 'i-2',
        description: 'PORTÃO DE CORRER GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, FECHADURA BRANCA, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
        dimensions: '2,20 x 2,60 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 7518.60,
        laborPrice: 835.40
      },
      {
        id: 'i-3',
        description: 'PORTÃO DE ABRIR GALVANIZADO COM TELA DE GALVANIZADA, GONZOS, BATENTE LATERAIS E SUPERIOR, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO.',
        dimensions: '1,60 x 2,10 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 4050.00,
        laborPrice: 450.00
      },
      {
        id: 'i-4',
        description: 'PORTÃO DE CORRER GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
        dimensions: '1,60 x 2,10 m',
        unit: 'PÇ',
        qty: 2,
        unitPrice: 4979.70,
        laborPrice: 1106.60
      },
      {
        id: 'i-5',
        description: 'PORTÃO DE CORRER GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
        dimensions: '2,60 x 3,10 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 12034.80,
        laborPrice: 1337.20
      },
      {
        id: 'i-6',
        description: 'PORTÃO DE CORRER DUAS FOLHAS SENTIDO AO CONTRÁRIO, GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
        dimensions: '2,60 x 3,10 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 12034.80,
        laborPrice: 1337.20
      },
      {
        id: 'i-7',
        description: 'PORTÃO DE ABRIR DUAS FOLHAS, GALVANIZADO, BATENTE EM CANTONEIRA, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
        dimensions: '2,60 x 2,60 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 10093.50,
        laborPrice: 1121.50
      }
    ],
    generalSpecs: 'TODOS COM A GRAFITE ESCURO RAL 76016\nINCLUSO INSTALAÇÃO MECÂNICA, ALVENARIA POR CONTA DO CLIENTE\nTODOS COM METALON 50X50X1,95 MM',
    paymentCondition: '21 DDL',
    deliveryDeadline: 'Fabricação 20 dias e instalação 07/10 dias',
    validity: '15 dias',
    deliveryLocation: 'POSTO OBRA',
    taxes: 'INCLUSO 90% material e 10% m. obra',
    responsibilities: JSON.parse(JSON.stringify(DEFAULT_RESPONSIBILITIES)),
    finalNotes: DEFAULT_FINAL_NOTES,
    signerName: 'VALMIR CARDOSO — COMERCIAL',
    signerPhone: '(71) 9.9966.7518'
  },
  {
    id: 'orc-001',
    number: '001',
    companyId: 'serconfer',
    obra: 'GALPÃO INDUSTRIAL ALMEIDA',
    clientName: 'Construtora Almeida Ltda',
    clientCnpj: '14.892.310/0001-88',
    clientAddress: 'Rua das Obras, 88 - Lauro de Freitas - BA',
    localObra: 'Lauro de Freitas - BA',
    contactName: 'Eng. Roberto Almeida',
    contactPhone: '(71) 99123-4455',
    contactEmail: 'compras@construtoraalmeida.com.br',
    date: '2026-11-04T15:14:00',
    status: 'Aprovado',
    seller: 'Eduardo',
    introText: 'Prezados Senhores (a), venho por meio desta proposta técnica/comercial, apresentar as condições de fornecimento de prestação de serviços, em acordo com a solução de engenharia definida.',
    items: [
      {
        id: 'a-1',
        description: 'PORTÃO DE CORRER INDUSTRIAL GALVANIZADO COM REFORÇO ESTRUTURAL E PINTURA PU GRAFITE RAL 76016',
        dimensions: '4,50 x 3,00 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 17900.00,
        laborPrice: 2000.00
      }
    ],
    generalSpecs: 'ACABAMENTO EM PINTURA PU BI-COMPONENTE GRAFITE RAL 76016\nESTRUTURA EM METALON 50X50X1,95 MM',
    paymentCondition: '50% de entrada + 50% na instalação',
    deliveryDeadline: '15 dias úteis',
    validity: '15 dias',
    deliveryLocation: 'POSTO OBRA',
    taxes: 'INCLUSO 90% material e 10% m. obra',
    responsibilities: JSON.parse(JSON.stringify(DEFAULT_RESPONSIBILITIES)),
    finalNotes: DEFAULT_FINAL_NOTES,
    signerName: 'VALMIR CARDOSO — COMERCIAL',
    signerPhone: '(71) 9.9966.7518'
  },
  {
    id: 'orc-002',
    number: '002',
    companyId: 'vcas',
    obra: 'RESIDENCIAL JOÃO FERREIRA',
    clientName: 'João Ferreira da Silva',
    clientCnpj: '321.654.987-00',
    clientAddress: 'Av. Praia de Itapuã, 420 - Lauro de Freitas - BA',
    localObra: 'Villas do Atlântico - Lauro de Freitas - BA',
    contactName: 'Sr. João Ferreira',
    contactPhone: '(71) 98845-1122',
    contactEmail: 'joao.ferreira@email.com',
    date: '2026-11-11T15:14:00',
    status: 'Emitido NFe',
    seller: 'Fabricio',
    introText: 'Prezados Senhores (a), venho por meio desta proposta técnica/comercial, apresentar as condições de fornecimento de prestação de serviços, em acordo com a solução de engenharia definida.',
    items: [
      {
        id: 'j-1',
        description: 'PORTÃO DE CORRER AUTOMATIZADO EM CHAPA LAMBRI GALVANIZADO COM PINTURA ELETROSTÁTICA',
        dimensions: '3,80 x 2,40 m',
        unit: 'PÇ',
        qty: 1,
        unitPrice: 13800.00,
        laborPrice: 1800.00
      }
    ],
    generalSpecs: 'PINTURA EM PU BI-COMPONENTE WEG\nAUTOMATIZAÇÃO POR CONTA DO CLIENTE',
    paymentCondition: '21 DDL',
    deliveryDeadline: 'Fabricação 15 dias e instalação 05 dias',
    validity: '10 dias',
    deliveryLocation: 'POSTO OBRA',
    taxes: 'INCLUSO 90% material e 10% m. obra',
    responsibilities: JSON.parse(JSON.stringify(DEFAULT_RESPONSIBILITIES)),
    finalNotes: DEFAULT_FINAL_NOTES,
    signerName: 'VALMIR CARDOSO — COMERCIAL',
    signerPhone: '(71) 9.9966.7518'
  },
  {
    id: 'orc-003',
    number: '003',
    companyId: 'mfp',
    obra: 'PRAÇA CENTRAL - CORRIMÃO',
    clientName: 'Prefeitura Municipal — Sec. de Obras',
    clientCnpj: '13.927.819/0001-40',
    clientAddress: 'Praça Matriz, s/n - Centro - Lauro de Freitas - BA',
    localObra: 'Praça Central - Lauro de Freitas - BA',
    contactName: 'Eng. Marcos',
    contactPhone: '(71) 3288-0000',
    contactEmail: 'obras@laurodefreitas.ba.gov.br',
    date: '2026-10-17T15:14:00',
    status: 'Finalizado',
    seller: 'Eduardo',
    introText: 'Prezados Senhores (a), venho por meio desta proposta técnica/comercial, apresentar as condições de fornecimento de prestação de serviços, em acordo com a solução de engenharia definida.',
    items: [
      {
        id: 'p-1',
        description: 'GUARDA-CORPO E CORRIMÃO TUBULAR GALVANIZADO A FOGO COM PINTURA PU',
        dimensions: '24,00 x 1,10 m',
        unit: 'CJ',
        qty: 1,
        unitPrice: 12900.00,
        laborPrice: 1500.00
      }
    ],
    generalSpecs: 'TUBO GALVANIZADO 2" PAREDE 2,00 MM\nINSTALAÇÃO MECÂNICA INCLUSA',
    paymentCondition: '30 DDL após medição',
    deliveryDeadline: '20 dias úteis',
    validity: '15 dias',
    deliveryLocation: 'POSTO OBRA',
    taxes: 'INCLUSO 90% material e 10% m. obra',
    responsibilities: JSON.parse(JSON.stringify(DEFAULT_RESPONSIBILITIES)),
    finalNotes: DEFAULT_FINAL_NOTES,
    signerName: 'VALMIR CARDOSO — COMERCIAL',
    signerPhone: '(71) 9.9966.7518'
  }
];

const INITIAL_CLIENTS = [
  { id: 'cli-1', name: 'CILICON', cnpj: '06.203.214/0001-41', contact: 'ENGº CAMILA', phone: '(71) 99966-7518', email: 'camila@cilicon.com.br', address: 'Salvador - BA' },
  { id: 'cli-2', name: 'Construtora Almeida Ltda', cnpj: '14.892.310/0001-88', contact: 'Eng. Roberto Almeida', phone: '(71) 99123-4455', email: 'compras@construtoraalmeida.com.br', address: 'Rua das Obras, 88 - Lauro de Freitas - BA' },
  { id: 'cli-3', name: 'João Ferreira da Silva', cnpj: '321.654.987-00', contact: 'João Ferreira', phone: '(71) 98845-1122', email: 'joao.ferreira@email.com', address: 'Villas do Atlântico - Lauro de Freitas - BA' },
  { id: 'cli-4', name: 'Prefeitura Municipal — Sec. de Obras', cnpj: '13.927.819/0001-40', contact: 'Eng. Marcos', phone: '(71) 3288-0000', email: 'obras@laurodefreitas.ba.gov.br', address: 'Praça Matriz - Lauro de Freitas - BA' }
];

const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Portão de Correr Galvanizado — Chapa Lambri (PU WEG)',
    description: 'PORTÃO DE CORRER GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
    dimensions: '2,00 x 2,50 m',
    unit: 'PÇ',
    unitPrice: 7212.60,
    laborPrice: 801.40
  },
  {
    id: 'prod-2',
    name: 'Portão de Correr Duas Folhas Sentido ao Contrário — Lambri',
    description: 'PORTÃO DE CORRER DUAS FOLHAS SENTIDO AO CONTRÁRIO, GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
    dimensions: '2,60 x 3,10 m',
    unit: 'PÇ',
    unitPrice: 12034.80,
    laborPrice: 1337.20
  },
  {
    id: 'prod-3',
    name: 'Portão de Abrir Galvanizado com Tela Galvanizada',
    description: 'PORTÃO DE ABRIR GALVANIZADO COM TELA DE GALVANIZADA, GONZOS, BATENTE LATERAIS E SUPERIOR, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO.',
    dimensions: '1,60 x 2,10 m',
    unit: 'PÇ',
    unitPrice: 4050.00,
    laborPrice: 450.00
  },
  {
    id: 'prod-4',
    name: 'Portão de Abrir Duas Folhas — Batente Cantoneira e Lambri',
    description: 'PORTÃO DE ABRIR DUAS FOLHAS, GALVANIZADO, BATENTE EM CANTONEIRA, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.',
    dimensions: '2,60 x 2,60 m',
    unit: 'PÇ',
    unitPrice: 10093.50,
    laborPrice: 1121.50
  },
  {
    id: 'prod-5',
    name: 'Guarda-Corpo e Corrimão Tubular Galvanizado',
    description: 'GUARDA-CORPO E CORRIMÃO EM TUBO GALVANIZADO 2" PAREDE 2,00 MM COM PINTURA BI-COMPONENTE WEG EM PU GRAFITE RAL 76016.',
    dimensions: '10,00 x 1,10 m',
    unit: 'CJ',
    unitPrice: 5400.00,
    laborPrice: 650.00
  }
];

const INITIAL_EVENTS = [
  {
    id: 'ev-1',
    date: '2026-11-18',
    time: '08:00',
    type: 'Instalação',
    title: 'Instalação de Portão Industrial — Galpão Almeida',
    client: 'Construtora Almeida Ltda',
    quoteNumber: '001',
    status: 'Agendado'
  },
  {
    id: 'ev-2',
    date: '2026-11-20',
    time: '14:00',
    type: 'Entrega',
    title: 'Entrega de Portão Automatizado — Villas do Atlântico',
    client: 'João Ferreira da Silva',
    quoteNumber: '002',
    status: 'Agendado'
  }
];

const INITIAL_COMMISSIONS = [
  { id: 'com-eduardo', seller: 'Eduardo', rate: 10 },
  { id: 'com-fabricio', seller: 'Fabricio', rate: 15 }
];

// =========================================================================
// 2. FUNÇÕES AUXILIARES
// =========================================================================
const formatBRL = (val) => (Number(val) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatDateTime = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR') + ', ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
};

const formatDateOnly = (iso) => {
  if (!iso) return '-';
  const parts = iso.split('T')[0].split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const calcQuoteTotals = (quote) => {
  let material = 0;
  let labor = 0;
  (quote.items || []).forEach(it => {
    material += (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
    labor += Number(it.laborPrice) || 0;
  });
  return { material, labor, total: material + labor };
};

const getNextQuoteCode = (quotes) => {
  let maxNum = 0;
  quotes.forEach(q => {
    if (/^\d+$/.test(String(q.number).trim())) {
      const n = parseInt(q.number, 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return String(maxNum + 1).padStart(3, '0');
};

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// =========================================================================
// 3. ÍCONES SVG INLINE LEVES
// =========================================================================
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const paths = {
    hammer: <><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></>,
    grid: <><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></>,
    filePlus: <><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M9 15h6"/><path d="M12 18v-6"/></>,
    fileText: <><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></>,
    calendar: <><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    box: <><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></>,
    sliders: <><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></>,
    plus: <><path d="M5 12h14"/><path d="M12 5v14"/></>,
    search: <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
    printer: <><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect width="12" height="8" x="6" y="14" rx="1"/></>,
    pencil: <><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></>,
    trash: <><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></>,
    arrowLeft: <><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></>,
    check: <><path d="M20 6 9 17l-5-5"/></>,
    building: <><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></>,
    cloud: <><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></>,
    menu: <><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></>,
    x: <><path d="M18 6 6 18"/><path d="m6 6 12 12"/></>
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths[name] || null}
    </svg>
  );
};

// =========================================================================
// 4. COMPONENTE PRINCIPAL
// =========================================================================
function App() {
  const { currentUser, handleLogin, handleLogout, data, persist } = useSerconferBackend();
      const { companies, quotes, clients, products, events, commissions, costs, cost_categories, loaded } = data;
      const [activeCompanyId, setActiveCompanyId] = useState('serconfer');
      useEffect(() => { const v = localStorage.getItem('serconfer_active_comp'); if (v) setActiveCompanyId(v); }, []);
      useEffect(() => { localStorage.setItem('serconfer_active_comp', activeCompanyId); }, [activeCompanyId]);
      const [activeTab, setActiveTab] = useState('dashboard');
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Estados de Navegação Interna / Modais
  const [viewingQuoteId, setViewingQuoteId] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);
  const [approvalModalQuote, setApprovalModalQuote] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

      const updateQuotes = (next) => persist('quotes', quotes, next, showToast);
      const updateClients = (next) => persist('clients', clients, next, showToast);
      const updateProducts = (next) => persist('products', products, next, showToast);
      const updateEvents = (next) => persist('events', events, next, showToast);
      const updateCompanies = (next) => persist('companies', companies, next, showToast);
      const updateCommissions = (next) => persist('commissions', commissions, next, showToast);
      const updateCosts = (next) => persist('costs', costs, next, showToast);
      const updateCostCategories = (next) => persist('cost_categories', cost_categories, next, showToast);
      const onLogin = async (u, p) => { const ok = await handleLogin(u, p); if (ok) { setActiveTab('dashboard'); showToast('Bem-vindo(a)!'); } return ok; };

  // Iniciar novo orçamento
  const handleStartNewQuote = () => {
    const nextCode = getNextQuoteCode(quotes);
    setEditingQuote({
      id: 'q-' + Date.now(),
      number: nextCode,
      companyId: companies[0]?.id || 'serconfer',
      obra: '',
      clientName: '',
      clientCnpj: '',
      clientAddress: '',
      localObra: 'Lauro de Freitas - BA',
      contactName: '',
      contactPhone: '',
      contactEmail: '',
      date: new Date().toISOString(),
      status: 'Aguardando Aprovação',
      seller: currentUser && currentUser.username !== 'adm' ? currentUser.name : '',
      introText: 'Prezados Senhores (a), venho por meio desta proposta técnica/comercial, apresentar as condições de fornecimento de prestação de serviços, em acordo com a solução de engenharia definida.',
      items: [],
      generalSpecs: 'TODOS COM A GRAFITE ESCURO RAL 76016\nINCLUSO INSTALAÇÃO MECÂNICA, ALVENARIA POR CONTA DO CLIENTE\nTODOS COM METALON 50X50X1,95 MM',
      paymentCondition: '21 DDL',
      deliveryDeadline: 'Fabricação 20 dias e instalação 07/10 dias',
      validity: '15 dias',
      deliveryLocation: 'POSTO OBRA',
      taxes: 'INCLUSO 90% material e 10% m. obra',
      responsibilities: JSON.parse(JSON.stringify(DEFAULT_RESPONSIBILITIES)),
      finalNotes: DEFAULT_FINAL_NOTES,
      signerName: 'VALMIR CARDOSO — COMERCIAL',
      signerPhone: '(71) 9.9966.7518'
    });
    setViewingQuoteId(null);
    setActiveTab('emitir');
    setMobileMenuOpen(false);
  };

  // Alterar Status de Orçamento (com agendamento ao Aprovar)
  const handleRequestStatusChange = (quote, newStatus) => {
    if (newStatus === 'Aprovado' && quote.status !== 'Aprovado') {
      setApprovalModalQuote(quote);
      return;
    }
    const updated = quotes.map(q => q.id === quote.id ? { ...q, status: newStatus } : q);
    updateQuotes(updated);
    showToast(`Status da proposta ${quote.number} atualizado para "${newStatus}".`);
  };

  const confirmApprovalWithSchedule = (quote, scheduleDate, scheduleTime) => {
    const updatedQuotes = quotes.map(q => q.id === quote.id ? { ...q, status: 'Aprovado' } : q);
    updateQuotes(updatedQuotes);

    if (scheduleDate) {
      const newEvent = {
        id: 'ev-' + Date.now(),
        date: scheduleDate,
        time: scheduleTime || '08:00',
        type: 'Instalação',
        title: `Obra ${quote.obra || quote.clientName} — Proposta ${quote.number}`,
        client: quote.clientName,
        quoteNumber: quote.number,
        status: 'Agendado'
      };
      updateEvents([...events, newEvent]);
      showToast(`Proposta ${quote.number} aprovada e enviada para a Agenda!`);
    } else {
      showToast(`Proposta ${quote.number} aprovada!`);
    }
    setApprovalModalQuote(null);
  };

  if (!currentUser) {
    return currentUser === undefined ? <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">Carregando…</div> : <LoginScreen onLogin={onLogin} />;
  }

  if (!loaded) return <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">Carregando dados…</div>;
  const activeCompany = companies.find(c => c.id === activeCompanyId) || companies[0] || { id: '', shortName: '', name: '', cnpj: '', address: '', phone: '', email: '' };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 no-print ${
          toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}>
          <Icon name="check" className="w-4 h-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Modal de Agendamento ao Aprovar */}
      {approvalModalQuote && (
        <ApprovalScheduleModal
          quote={approvalModalQuote}
          onClose={() => setApprovalModalQuote(null)}
          onConfirm={confirmApprovalWithSchedule}
        />
      )}

      {/* Header Mobile */}
      <div className="lg:hidden bg-[#9B2C2C] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md no-print">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
            <Icon name="hammer" className="w-4 h-4" />
          </div>
          <div>
            <span className="font-extrabold tracking-tight text-base block leading-none">GRUPO SERCONFER</span>
            <span className="text-[9px] tracking-widest uppercase text-red-200">Serralheria & Metalurgia</span>
          </div>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg bg-white/10">
          <Icon name="menu" className="w-5 h-5" />
        </button>
      </div>

      {mobileMenuOpen && (
        <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden no-print" />
      )}

      {/* Sidebar Lateral */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#9B2C2C] text-white flex flex-col justify-between shrink-0 transform transition-transform duration-200 no-print ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div>
          <div className="px-6 pt-7 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                <Icon name="hammer" className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="block text-[10px] font-semibold tracking-[0.22em] text-red-200 uppercase">Grupo</span>
                <span className="block text-xl font-extrabold tracking-tight leading-none mt-0.5">SERCONFER</span>
              </div>
            </div>
            <p className="text-[10px] font-medium tracking-[0.16em] text-red-200/80 uppercase mt-3">
              Serralheria & Metalurgia
            </p>
          </div>

          <nav className="px-3 space-y-1">
            {[
              { id: 'dashboard', label: 'Painel Geral', icon: 'grid', action: () => { setViewingQuoteId(null); setActiveTab('dashboard'); setMobileMenuOpen(false); } },
              { id: 'emitir', label: 'Emitir Orçamento', icon: 'filePlus', action: handleStartNewQuote },
              { id: 'orcamentos', label: 'Orçamentos', icon: 'fileText', badge: quotes.length, action: () => { setViewingQuoteId(null); setActiveTab('orcamentos'); setMobileMenuOpen(false); } },
              { id: 'agenda', label: 'Agenda & Serviços', icon: 'calendar', action: () => { setViewingQuoteId(null); setActiveTab('agenda'); setMobileMenuOpen(false); } },
              { id: 'clientes', label: 'Clientes', icon: 'users', action: () => { setViewingQuoteId(null); setActiveTab('clientes'); setMobileMenuOpen(false); } },
              { id: 'produtos', label: 'Produtos', icon: 'box', action: () => { setViewingQuoteId(null); setActiveTab('produtos'); setMobileMenuOpen(false); } },
              { id: 'relatorios', label: 'Relatórios', icon: 'fileText', action: () => { setViewingQuoteId(null); setActiveTab('relatorios'); setMobileMenuOpen(false); } },
              { id: 'custos', label: 'Custos', icon: 'box', action: () => { setViewingQuoteId(null); setActiveTab('custos'); setMobileMenuOpen(false); } },
              { id: 'configuracoes', label: 'Configurações', icon: 'sliders', action: () => { setViewingQuoteId(null); setActiveTab('configuracoes'); setMobileMenuOpen(false); } }
            ].filter(item => item.id !== 'configuracoes' || currentUser.isAdmin).map(item => {
              const isActive = activeTab === item.id && !viewingQuoteId;
              return (
                <button key={item.id} onClick={item.action}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition ${
                    isActive ? 'bg-white/15 text-white font-semibold shadow-2xs' : 'text-red-100 hover:bg-white/10 font-medium'
                  }`}>
                  <span className="flex items-center gap-3">
                    <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span className="text-[11px] bg-black/20 px-2 py-0.5 rounded-full font-semibold">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Usuário Logado */}
        <div className="p-4">
          <div className="bg-black/20 rounded-xl p-3.5 border border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center font-bold text-sm uppercase shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{currentUser.name}</p>
                <p className="text-[11px] text-red-200/80 truncate">{currentUser.role}</p>
              </div>
            </div>
            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-300">
                <span className={`w-2 h-2 rounded-full ${true ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span>{true ? 'Nuvem Ativa' : 'Modo Local'}</span>
              </span>
              <button onClick={handleLogout} className="inline-flex items-center gap-1 text-xs text-red-100 hover:text-white font-medium">
                <Icon name="logout" className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPO COM SELETOR DE UNIDADE ATIVA */}
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-4 ml-auto">
            <div className="hidden sm:block text-right">
              <p className="text-xs text-slate-400">Responsável</p>
              <p className="text-xs font-semibold text-slate-700">{currentUser.name}</p>
            </div>
            <button
              onClick={handleStartNewQuote}
              className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-2"
            >
              <Icon name="plus" className="w-4 h-4" />
              <span>Novo Orçamento</span>
            </button>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          {viewingQuoteId ? (
            <QuotePrintView
              quote={quotes.find(q => q.id === viewingQuoteId)}
              companies={companies}
              onBack={() => setViewingQuoteId(null)}
              onEdit={(q) => { setEditingQuote(JSON.parse(JSON.stringify(q))); setViewingQuoteId(null); setActiveTab('emitir'); }}
              onChangeStatus={handleRequestStatusChange}
            />
          ) : activeTab === 'dashboard' ? (
            <DashboardView
              activeCompany={activeCompany}
              companies={companies}
              quotes={quotes}
              events={events}
              commissions={commissions}
              onNewQuote={handleStartNewQuote}
              onViewQuote={(id) => setViewingQuoteId(id)}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          ) : activeTab === 'emitir' && editingQuote ? (
            <QuoteEditorView
              initialQuote={editingQuote}
              companies={companies}
              clients={clients}
              products={products}
              onCancel={() => setActiveTab('orcamentos')}
              onSave={(savedQuote) => {
                const exists = quotes.some(q => q.id === savedQuote.id);
                const nextQuotes = exists
                  ? quotes.map(q => q.id === savedQuote.id ? savedQuote : q)
                  : [savedQuote, ...quotes];
                updateQuotes(nextQuotes);
                setEditingQuote(null); setActiveTab('orcamentos');
                setViewingQuoteId(savedQuote.id);
                showToast(`Orçamento ${savedQuote.number} salvo como Aguardando Aprovação!`);
              }}
            />
          ) : activeTab === 'orcamentos' ? (
            <QuotesListView
              quotes={quotes}
              companies={companies}
              onNewQuote={handleStartNewQuote}
              onViewQuote={(id) => setViewingQuoteId(id)}
              onEditQuote={(q) => { setEditingQuote(JSON.parse(JSON.stringify(q))); setActiveTab('emitir'); }}
              onDeleteQuote={(id) => {
                updateQuotes(quotes.filter(q => q.id !== id));
                showToast('Orçamento excluído.');
              }}
              onChangeStatus={handleRequestStatusChange}
            />
          ) : activeTab === 'agenda' ? (
            <AgendaView
              events={events}
              quotes={quotes}
              onSaveEvent={(evt) => {
                const exists = events.some(e => e.id === evt.id);
                const next = exists ? events.map(e => e.id === evt.id ? evt : e) : [...events, evt];
                updateEvents(next);
                showToast('Compromisso salvo na agenda!');
              }}
              onUpdateEventStatus={(id, st) => {
                updateEvents(events.map(e => e.id === id ? { ...e, status: st } : e));
                showToast('Status atualizado.');
              }}
              onDeleteEvent={(id) => {
                updateEvents(events.filter(e => e.id !== id));
                showToast('Evento removido.');
              }}
            />
          ) : activeTab === 'clientes' ? (
            <ClientsView
              clients={clients}
              onSaveClient={(cli) => {
                const exists = clients.some(c => c.id === cli.id);
                const next = exists ? clients.map(c => c.id === cli.id ? cli : c) : [...clients, cli];
                updateClients(next);
                showToast('Cliente salvo com sucesso!');
              }}
              onDeleteClient={(id) => {
                updateClients(clients.filter(c => c.id !== id));
                showToast('Cliente excluído.');
              }}
            />
          ) : activeTab === 'produtos' ? (
            <ProductsView
              products={products}
              onSaveProduct={(prod) => {
                const exists = products.some(p => p.id === prod.id);
                const next = exists ? products.map(p => p.id === prod.id ? prod : p) : [...products, prod];
                updateProducts(next);
                showToast('Produto salvo com sucesso!');
              }}
              onDeleteProduct={(id) => {
                updateProducts(products.filter(p => p.id !== id));
                showToast('Produto excluído.');
              }}
            />
          ) : activeTab === 'relatorios' ? (
            <ReportsView quotes={quotes} companies={companies} costs={costs} calcTotal={(q) => calcQuoteTotals(q).total} />
          ) : activeTab === 'custos' ? (
            <CostsView costs={costs} categories={cost_categories} companies={companies} products={products}
              onSaveCosts={(n) => { updateCosts(n); showToast('Custos atualizados!'); }}
              onSaveCategories={(n) => { updateCostCategories(n); showToast('Tipos de custo atualizados!'); }} />
          ) : !currentUser.isAdmin ? null : (
            <SettingsView
              currentUser={currentUser}
              companies={companies}
              commissions={commissions}
              onUpdateCompanies={(next) => { updateCompanies(next); showToast('Empresas atualizadas!'); }}
              onUpdateCommissions={(next) => { updateCommissions(next); showToast('Comissões atualizadas!'); }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// =========================================================================
// 5. TELA DE LOGIN (LIMPA, SEM ACESSO RÁPIDO)
// =========================================================================
function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!(await onLogin(username, password))) {
      setError('Usuário ou senha incorretos.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-[#9B2C2C] p-8 text-white">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
              <Icon name="hammer" className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-red-200 uppercase">Grupo</p>
              <h1 className="text-2xl font-extrabold tracking-tight leading-none">SERCONFER</h1>
              <p className="text-[10px] tracking-[0.16em] text-red-100/90 uppercase mt-1">Serralheria & Metalurgia</p>
            </div>
          </div>
          <p className="text-sm text-red-100 mt-5">
            Sistema de gestão comercial, propostas e serviços.
          </p>
        </div>

        <form onSubmit={submit} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Usuário</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ex: seu nome"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9B2C2C]/30 focus:border-[#9B2C2C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9B2C2C]/30 focus:border-[#9B2C2C]"
            />
          </div>

          {error && (
            <div className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 bg-[#9B2C2C] hover:bg-[#822020] text-white font-semibold text-sm rounded-xl shadow-md transition"
          >
            Entrar no Sistema
          </button>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// 6. PAINEL GERAL (DASHBOARD)
// =========================================================================
function DashboardView({ activeCompany, companies, quotes, events, commissions, onNewQuote, onViewQuote, onNavigate }) {
  const awaitingCount = quotes.filter(q => q.status === 'Aguardando Aprovação').length;
  const approvedCount = quotes.filter(q => q.status === 'Aprovado').length;
  const finalizedCount = quotes.filter(q => q.status === 'Emitido NFe').length;
  const totalEmitted = quotes
    .filter(q => q.status !== 'Cancelado')
    .reduce((acc, q) => acc + calcQuoteTotals(q).total, 0);

  const recentQuotes = [...quotes]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const finalizedQuotes = [...quotes]
    .filter(q => q.status === 'Finalizado')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  const upcomingEvents = [...events]
    .filter(e => e.status !== 'Concluído')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 4);

  // Cálculo de comissões (somente visualização) sobre orçamentos fechados (Aprovado, Emitido NFe, Finalizado)
  const closedQuotes = quotes.filter(q => ['Aprovado', 'Emitido NFe', 'Finalizado'].includes(q.status));
  const commissionSummary = commissions.map(com => {
    const sellerQuotes = closedQuotes.filter(q => (q.seller || '').toLowerCase().includes(com.seller.toLowerCase()));
    const salesVolume = sellerQuotes.reduce((acc, q) => acc + calcQuoteTotals(q).total, 0);
    const commissionValue = salesVolume * ((Number(com.rate) || 0) / 100);
    return { ...com, count: sellerQuotes.length, salesVolume, commissionValue };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Painel Geral</h1>
          <p className="text-sm text-slate-500 mt-0.5">{activeCompany.name} • CNPJ {activeCompany.cnpj}</p>
        </div>
        <button onClick={onNewQuote} className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2">
          <Icon name="filePlus" className="w-4 h-4" />
          <span>Emitir orçamento</span>
        </button>
      </div>

      {/* 4 Cards Superiores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div onClick={() => onNavigate('orcamentos')} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:border-amber-300 transition cursor-pointer">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Aguardando Aprovação</p>
          <p className="text-3xl font-extrabold text-amber-500 mt-2.5">{awaitingCount}</p>
        </div>

        <div onClick={() => onNavigate('orcamentos')} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:border-emerald-300 transition cursor-pointer">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Aprovados</p>
          <p className="text-3xl font-extrabold text-green-500 mt-2.5">{approvedCount}</p>
        </div>

        <div onClick={() => onNavigate('orcamentos')} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:border-blue-300 transition cursor-pointer">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Emitido NFe</p>
          <p className="text-3xl font-extrabold text-emerald-800 mt-2.5">{finalizedCount}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Valor Total Emitido</p>
          <p className="text-2xl font-extrabold text-slate-800 mt-3">{formatBRL(totalEmitted)}</p>
        </div>
      </div>

      {/* Colunas Principais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUNA ESQUERDA: Últimos Orçamentos + Comissões embaixo */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Últimos orçamentos</h2>
              <button onClick={() => onNavigate('orcamentos')} className="text-xs font-medium text-[#9B2C2C] hover:underline mt-0.5">Ver todos</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 pr-3">Nº</th>
                    <th className="py-3 px-3">Cliente</th>
                    <th className="py-3 px-3">Data</th>
                    <th className="py-3 px-3 text-right">Total</th>
                    <th className="py-3 pl-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentQuotes.map(q => {
                    const st = STATUS_STYLES[q.status] || STATUS_STYLES['Aguardando Aprovação'];
                    return (
                      <tr key={q.id} onClick={() => onViewQuote(q.id)} className="hover:bg-slate-50/90 transition cursor-pointer">
                        <td className="py-3.5 pr-3 font-semibold text-slate-800 whitespace-nowrap">{q.number}<CompanyTag companies={companies} companyId={q.companyId} /></td>
                        <td className="py-3.5 px-3 font-medium text-slate-800 truncate max-w-[200px]">{q.clientName}</td>
                        <td className="py-3.5 px-3 text-xs text-slate-500 whitespace-nowrap">{formatDateTime(q.date)}</td>
                        <td className="py-3.5 px-3 font-semibold text-slate-800 text-right whitespace-nowrap">{formatBRL(calcQuoteTotals(q).total)}</td>
                        <td className="py-3.5 pl-3 text-center whitespace-nowrap">
                          <span className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${st.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {q.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Comissões Comerciais (abaixo dos últimos orçamentos, somente visualização) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Comissões Comerciais</h2>
                <p className="text-xs text-slate-500 mt-0.5">Cálculo automático sobre propostas aprovadas, emitidas NFe e finalizadas.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {commissionSummary.map(item => (
                <div key={item.id} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">{item.seller}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#9B2C2C]">{item.rate}%</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {item.count} {item.count === 1 ? 'venda fechada' : 'vendas fechadas'} ({formatBRL(item.salesVolume)})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-bold uppercase text-slate-400">Comissão</span>
                    <span className="text-base font-extrabold text-emerald-600">{formatBRL(item.commissionValue)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA: Próximos Compromissos + Finalizados logo abaixo */}
        <div className="lg:col-span-4 space-y-6">
          {/* Próximos compromissos */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Próximos compromissos</h2>
              <button onClick={() => onNavigate('agenda')} className="text-xs font-medium text-[#9B2C2C] hover:underline mt-0.5">Ver agenda</button>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-400">Sem entregas ou instalações agendadas.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map(ev => (
                  <div key={ev.id} onClick={() => onNavigate('agenda')} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:border-slate-300 transition cursor-pointer">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-700">{ev.type}</span>
                      <span className="text-xs font-semibold text-slate-500">{formatDateOnly(ev.date)} • {ev.time}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 leading-snug">{ev.title}</p>
                    <p className="text-xs text-slate-500 mt-1 truncate">{ev.client}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Serviços Finalizados (card simétrico abaixo de Próximos compromissos) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Serviços finalizados</h2>
              <button onClick={() => onNavigate('orcamentos')} className="text-xs font-medium text-[#9B2C2C] hover:underline mt-0.5">Ver todos</button>
            </div>

            {finalizedQuotes.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-400">Nenhum serviço finalizado ainda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {finalizedQuotes.map(q => (
                  <div key={q.id} onClick={() => onViewQuote(q.id)} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:border-blue-300 transition cursor-pointer">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-700">Finalizado</span>
                      <span className="text-xs font-bold text-slate-700">{formatBRL(calcQuoteTotals(q).total)}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 leading-snug">{q.number} — {q.clientName}</p>
                    <p className="text-xs text-slate-500 mt-1 truncate">{q.obra || formatDateOnly(q.date)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 7. EMITIR / EDITAR ORÇAMENTO
// =========================================================================
function QuoteEditorView({ initialQuote, companies, clients, products, onCancel, onSave }) {
  const [form, setForm] = useState(initialQuote);
  const [clientSearch, setClientSearch] = useState(initialQuote.clientName || '');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [showProductDropdown, setShowProductDropdown] = useState(false);

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const matchingClients = clients.filter(c =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
    (c.cnpj && c.cnpj.includes(clientSearch))
  );

  const selectClient = (cli) => {
    setClientSearch(cli.name);
    setShowClientDropdown(false);
    setForm(prev => ({
      ...prev,
      clientName: cli.name,
      clientCnpj: cli.cnpj || '',
      clientAddress: cli.address || '',
      contactName: cli.contact || '',
      contactPhone: cli.phone || '',
      contactEmail: cli.email || ''
    }));
  };

  const matchingProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.description.toLowerCase().includes(productSearch.toLowerCase())
  );

  const addProductToQuote = (prod) => {
    const newItem = {
      id: 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      description: prod.description,
      dimensions: prod.dimensions || '2,00 x 2,50 m',
      unit: prod.unit || 'PÇ',
      qty: 1,
      unitPrice: String(prod.unitPrice || 0),
      laborPrice: String(prod.laborPrice || 0)
    };
    setForm(prev => ({ ...prev, items: [...prev.items, newItem] }));
    setProductSearch('');
    setShowProductDropdown(false);
  };

  const updateItemField = (index, field, value) => {
    setForm(prev => {
      const nextItems = [...prev.items];
      nextItems[index] = { ...nextItems[index], [field]: value };
      return { ...prev, items: nextItems };
    });
  };

  const removeItem = (index) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index)
    }));
  };

  const toggleResp = (idx, key) => {
    setForm(prev => {
      const next = [...prev.responsibilities];
      next[idx] = { ...next[idx], [key]: !next[idx][key] };
      return { ...prev, responsibilities: next };
    });
  };

  const totals = calcQuoteTotals(form);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.clientName.trim()) {
      alert('Informe o nome do cliente.');
      return;
    }
    const normalizedItems = form.items.map(it => ({
      ...it,
      qty: Number(it.qty) || 1,
      unitPrice: parseFloat(String(it.unitPrice).replace(',', '.')) || 0,
      laborPrice: parseFloat(String(it.laborPrice).replace(',', '.')) || 0
    }));
    onSave({
      ...form,
      status: 'Aguardando Aprovação',
      items: normalizedItems
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onCancel} className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600">
            <Icon name="arrowLeft" className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Emitir Orçamento</h1>
            <p className="text-sm text-slate-500">Salvo automaticamente como Aguardando Aprovação.</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onCancel} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Cancelar
          </button>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold shadow-sm flex items-center gap-2">
            <Icon name="check" className="w-4 h-4" />
            <span>Salvar Orçamento</span>
          </button>
        </div>
      </div>

      {/* 1. IDENTIFICAÇÃO */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <span className="w-6 h-6 rounded-lg bg-red-50 text-[#9B2C2C] text-xs font-extrabold flex items-center justify-center">1</span>
          Identificação
        </h2>

        {/* Busca / Nome do Cliente logo abaixo de 1. Identificação */}
        <div className="relative">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Cliente (digite para buscar no cadastro ou informe novo) *</label>
          <input
            type="text"
            required
            value={clientSearch}
            onFocus={() => setShowClientDropdown(true)}
            onBlur={() => setTimeout(() => setShowClientDropdown(false), 180)}
            onChange={(e) => {
              setClientSearch(e.target.value);
              updateField('clientName', e.target.value);
              setShowClientDropdown(true);
            }}
            placeholder="Digite o nome do cliente..."
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:border-[#9B2C2C]"
          />
          {showClientDropdown && matchingClients.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-30 max-h-48 overflow-y-auto">
              {matchingClients.map(c => (
                <button
                  type="button"
                  key={c.id}
                  onMouseDown={() => selectClient(c)}
                  className="w-full text-left px-4 py-2 hover:bg-red-50/60 text-sm flex items-center justify-between border-b border-slate-100 last:border-0"
                >
                  <span className="font-semibold text-slate-800">{c.name}</span>
                  <span className="text-xs text-slate-400">{c.cnpj}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Código da Proposta</label>
            <input
              type="text"
              value={form.number}
              onChange={(e) => updateField('number', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-800 bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Empresa Emissora</label>
            <select
              value={form.companyId}
              onChange={(e) => updateField('companyId', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              {companies.map(c => <option key={c.id} value={c.id}>{c.shortName} — {c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Vendedor</label>
            <input
              type="text"
              list="sellers-suggestions"
              value={form.seller}
              onChange={(e) => updateField('seller', e.target.value)}
              placeholder="Digite o nome do vendedor..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#9B2C2C]"
            />
            <datalist id="sellers-suggestions">
              <option value="Eduardo" />
              <option value="Fabricio" />
              <option value="Carol" />
              <option value="Valmir" />
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Obra / Referência</label>
            <input
              type="text"
              value={form.obra}
              onChange={(e) => updateField('obra', e.target.value)}
              placeholder="Ex: SAUPE"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">CNPJ / CPF</label>
            <input
              type="text"
              value={form.clientCnpj}
              onChange={(e) => updateField('clientCnpj', e.target.value)}
              placeholder="00.000.000/0001-00"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Endereço</label>
            <input
              type="text"
              value={form.clientAddress}
              onChange={(e) => updateField('clientAddress', e.target.value)}
              placeholder="Endereço completo"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Contato</label>
            <input
              type="text"
              value={form.contactName}
              onChange={(e) => updateField('contactName', e.target.value)}
              placeholder="Nome do contato"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone (opcional)</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => updateField('contactPhone', e.target.value)}
                placeholder="(71) 99999-0000"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail (opcional)</label>
              <input
                type="text"
                value={form.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                placeholder="email@cliente.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. ITENS DA PROPOSTA */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <span className="w-6 h-6 rounded-lg bg-red-50 text-[#9B2C2C] text-xs font-extrabold flex items-center justify-center">2</span>
          Itens da Proposta
        </h2>

        {/* Campo único de busca de produto cadastrado */}
        <div className="relative">
          <div className="relative">
            <input
              type="text"
              value={productSearch}
              onFocus={() => setShowProductDropdown(true)}
              onBlur={() => setTimeout(() => setShowProductDropdown(false), 180)}
              onChange={(e) => {
                setProductSearch(e.target.value);
                setShowProductDropdown(true);
              }}
              placeholder="Escreva o nome do produto cadastrado..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-[#9B2C2C]"
            />
            <span className="absolute left-3 top-3 text-slate-400">
              <Icon name="search" className="w-4 h-4" />
            </span>
          </div>

          {showProductDropdown && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-30 max-h-56 overflow-y-auto">
              {matchingProducts.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-400">Nenhum produto encontrado com esse nome.</div>
              ) : (
                matchingProducts.map(p => (
                  <button
                    type="button"
                    key={p.id}
                    onMouseDown={() => addProductToQuote(p)}
                    className="w-full text-left px-4 py-2.5 hover:bg-red-50/60 border-b border-slate-100 last:border-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{p.name}</p>
                      <p className="text-xs text-slate-400 truncate">{p.description}</p>
                    </div>
                    <span className="text-xs font-bold text-[#9B2C2C] shrink-0">{formatBRL(p.unitPrice)}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Lista de Itens Adicionados */}
        {form.items.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl text-sm text-slate-400">
            Digite acima o nome de um produto cadastrado para adicioná-lo à proposta.
          </div>
        ) : (
          <div className="space-y-3">
            {form.items.map((item, idx) => {
              const rowTotal = ((Number(item.qty) || 0) * (parseFloat(String(item.unitPrice).replace(',', '.')) || 0)) + (parseFloat(String(item.laborPrice).replace(',', '.')) || 0);
              return (
                <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-[#9B2C2C]">Item #{idx + 1}</span>
                    <button type="button" onClick={() => removeItem(idx)} className="text-xs text-rose-600 hover:underline flex items-center gap-1">
                      <Icon name="trash" className="w-3.5 h-3.5" /> Remover
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Descrição Técnica</label>
                    <textarea
                      rows="2"
                      value={item.description}
                      onChange={(e) => updateItemField(idx, 'description', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Dimensão</label>
                      <input
                        type="text"
                        value={item.dimensions}
                        onChange={(e) => updateItemField(idx, 'dimensions', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Qtd</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={item.qty}
                        onChange={(e) => updateItemField(idx, 'qty', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Vl. Unitário (R$)</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={item.unitPrice}
                        onChange={(e) => updateItemField(idx, 'unitPrice', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Mão de Obra (R$)</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={item.laborPrice}
                        onChange={(e) => updateItemField(idx, 'laborPrice', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm"
                      />
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex flex-col justify-end">
                      <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-right">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Total</span>
                        <span className="text-sm font-extrabold text-slate-800">{formatBRL(rowTotal)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Resumo Total */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-6 text-xs">
            <div>
              <span className="block text-slate-400 uppercase">Materiais</span>
              <span className="text-base font-bold">{formatBRL(totals.material)}</span>
            </div>
            <div>
              <span className="block text-slate-400 uppercase">Mão de Obra</span>
              <span className="text-base font-bold">{formatBRL(totals.labor)}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="block text-[11px] uppercase text-red-300">Total Geral</span>
            <span className="text-xl font-extrabold">{formatBRL(totals.total)}</span>
          </div>
        </div>
      </div>

      {/* 3. CONDIÇÕES COMERCIAIS E MATRIZ */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <span className="w-6 h-6 rounded-lg bg-red-50 text-[#9B2C2C] text-xs font-extrabold flex items-center justify-center">3</span>
          Condições Comerciais & Matriz de Responsabilidades
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Condição de Pagamento</label>
            <input type="text" value={form.paymentCondition} onChange={(e) => updateField('paymentCondition', e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Prazo de Entrega</label>
            <input type="text" value={form.deliveryDeadline} onChange={(e) => updateField('deliveryDeadline', e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Validade da Proposta</label>
            <input type="text" value={form.validity} onChange={(e) => updateField('validity', e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Especificações Gerais</label>
          <textarea rows="2" value={form.generalSpecs} onChange={(e) => updateField('generalSpecs', e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold uppercase">
                <th className="py-2 px-3 w-12">Item</th>
                <th className="py-2 px-3">Descrição</th>
                <th className="py-2 px-3 text-center w-24">Contratada</th>
                <th className="py-2 px-3 text-center w-24">Contratante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {form.responsibilities.map((r, rIdx) => (
                <tr key={r.code}>
                  <td className="py-1.5 px-3 text-slate-500 font-semibold">{r.code}</td>
                  <td className="py-1.5 px-3 text-slate-800">{r.description}</td>
                  <td className="py-1.5 px-3 text-center">
                    <input type="checkbox" checked={r.contratada} onChange={() => toggleResp(rIdx, 'contratada')} className="accent-[#9B2C2C]" />
                  </td>
                  <td className="py-1.5 px-3 text-center">
                    <input type="checkbox" checked={r.contratante} onChange={() => toggleResp(rIdx, 'contratante')} className="accent-[#9B2C2C]" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}

// =========================================================================
// 8. LISTA DE ORÇAMENTOS (STATUS CENTRALIZADOS)
// =========================================================================
function QuotesListView({ quotes, companies, onNewQuote, onViewQuote, onEditQuote, onDeleteQuote, onChangeStatus }) {
  const [statusFilter, setStatusFilter] = useState('Todas');
  const [search, setSearch] = useState('');

  const filterTabs = ['Todas', ...ALL_STATUSES];

  const filtered = quotes.filter(q => {
    const matchSt = statusFilter === 'Todas' || q.status === statusFilter;
    const term = search.toLowerCase();
    const matchSearch = !term ||
      (q.number && q.number.toLowerCase().includes(term)) ||
      (q.clientName && q.clientName.toLowerCase().includes(term)) ||
      (q.seller && q.seller.toLowerCase().includes(term));
    return matchSt && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Orçamentos</h1>
          <p className="text-sm text-slate-500 mt-0.5">Controle de aprovações, emissão de NFe, finalizados e cancelados.</p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente, nº ou vendedor..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#9B2C2C]"
            />
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Icon name="search" className="w-4 h-4" />
            </span>
          </div>
          <button onClick={onNewQuote} className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shrink-0">
            <Icon name="filePlus" className="w-4 h-4" />
            <span>Novo</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        {filterTabs.map(tab => {
          const count = tab === 'Todas' ? quotes.length : quotes.filter(q => q.status === tab).length;
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
                active ? 'bg-slate-800 text-white border-slate-800' : 'bg-slate-100/80 text-slate-600 border-slate-200/80 hover:bg-white'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Tabela com Status Centralizados */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Nº</th>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-4">Data</th>
                <th className="py-3.5 px-4">Vendedor</th>
                <th className="py-3.5 px-4 text-right">Total</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colspan="7" className="py-12 text-center text-slate-400">Nenhum orçamento encontrado.</td>
                </tr>
              ) : filtered.map(q => {
                const st = STATUS_STYLES[q.status] || STATUS_STYLES['Aguardando Aprovação'];
                const tot = calcQuoteTotals(q).total;
                return (
                  <tr key={q.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-5 font-bold text-slate-800 whitespace-nowrap">
                      <button onClick={() => onViewQuote(q.id)} className="hover:text-[#9B2C2C] hover:underline">
                        {q.number}
                      </button>
                      <CompanyTag companies={companies} companyId={q.companyId} />
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-800">{q.clientName}</p>
                      {q.obra && <p className="text-xs text-slate-400">Obra: {q.obra}</p>}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">{formatDateTime(q.date)}</td>
                    <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">{q.seller || '-'}</td>
                    <td className="py-4 px-4 font-bold text-slate-800 text-right whitespace-nowrap">{formatBRL(tot)}</td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2">
                        <span className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${st.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {q.status}
                        </span>
                        <select
                          value={q.status}
                          onChange={(e) => onChangeStatus(q, e.target.value)}
                          className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-700 cursor-pointer focus:outline-none focus:border-[#9B2C2C]"
                        >
                          {ALL_STATUSES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => onViewQuote(q.id)} title="Visualizar / Imprimir" className="p-2 rounded-lg text-slate-500 hover:text-[#9B2C2C] hover:bg-red-50">
                          <Icon name="printer" className="w-4 h-4" />
                        </button>
                        <button onClick={() => onEditQuote(q)} title="Editar" className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                          <Icon name="pencil" className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDeleteQuote(q.id)} title="Excluir" className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                          <Icon name="trash" className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 9. MODAL DE AGENDAMENTO AO APROVAR ORÇAMENTO
// =========================================================================
function ApprovalScheduleModal({ quote, onClose, onConfirm }) {
  const [date, setDate] = useState('2026-11-25');
  const [time, setTime] = useState('08:00');

  const submit = (e) => {
    e.preventDefault();
    onConfirm(quote, date, time);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-900">Aprovar Orçamento e Agendar</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-slate-600">
          Informe a data e o horário previstos para envio automático da proposta <strong>{quote.number}</strong> ({quote.clientName}) para a <strong>Agenda & Serviços</strong>:
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Data *</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Horário *</label>
            <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold">
            Confirmar Aprovação
          </button>
        </div>
      </form>
    </div>
  );
}

// =========================================================================
// 10. VISUALIZAÇÃO / IMPRESSÃO DA PROPOSTA COMERCIAL
// =========================================================================
function QuotePrintView({ quote, companies, onBack, onEdit, onChangeStatus }) {
  if (!quote) return null;
  const comp = companies.find(c => c.id === quote.companyId) || companies[0];
  const totals = calcQuoteTotals(quote);

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl">
          <Icon name="arrowLeft" className="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={quote.status}
            onChange={(e) => onChangeStatus(quote, e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
          >
            {ALL_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
          </select>

          <button onClick={() => onEdit(quote)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-semibold">
            <Icon name="pencil" className="w-4 h-4" />
            <span>Editar</span>
          </button>

          <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold">
            <Icon name="printer" className="w-4 h-4" />
            <span>Imprimir / Salvar PDF</span>
          </button>
        </div>
      </div>

      <div id="print-area" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-[11px] font-extrabold tracking-wider">
          <div className="flex items-center gap-5">
            {companies.map(c => (
              <span key={c.id} className={c.id === comp.id ? 'text-[#9B2C2C] underline decoration-2 underline-offset-4' : 'text-slate-400'}>
                {c.shortName}
              </span>
            ))}
          </div>
          <span className="text-slate-500 uppercase">Proposta Comercial</span>
        </div>

        <div className="bg-[#9B2C2C] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-red-200 uppercase">Grupo Serconfer</p>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">{comp.name}</h2>
            <p className="text-xs text-red-100 mt-1">Serralheria & Metalurgia</p>
          </div>
          <div className="sm:text-right text-xs text-red-100 space-y-0.5">
            <p className="font-bold text-white">CNPJ: {comp.cnpj}</p>
            <p>Tel: {comp.phone}</p>
            <p className="max-w-xs sm:ml-auto">{comp.address}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">Proposta nº {quote.number}</h3>
            {quote.obra && <p className="text-sm font-bold text-[#9B2C2C] uppercase mt-0.5">OBRA: {quote.obra}</p>}
          </div>
          <div className="text-right text-xs text-slate-500 space-y-0.5">
            <p><strong className="text-slate-700">Emissão:</strong> {formatDateOnly(quote.date)}</p>
            <p><strong className="text-slate-700">Validade:</strong> {quote.validity}</p>
            <p><strong className="text-slate-700">Status:</strong> {quote.status}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-1">
            <p className="text-[10px] font-bold uppercase text-slate-400">Cliente</p>
            <p className="text-sm font-bold text-slate-900">{quote.clientName}</p>
            {quote.clientCnpj && <p><strong>CNPJ/CPF:</strong> {quote.clientCnpj}</p>}
            {quote.clientAddress && <p><strong>Endereço:</strong> {quote.clientAddress}</p>}
            {quote.contactName && <p><strong>Contato:</strong> {quote.contactName}</p>}
          </div>
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-1">
            <p className="text-[10px] font-bold uppercase text-slate-400">Emissão</p>
            <p><strong>Vendedor:</strong> {quote.seller || '-'}</p>
            <p><strong>Prazo de Entrega:</strong> {quote.deliveryDeadline}</p>
            <p><strong>Pagamento:</strong> {quote.paymentCondition}</p>
            {quote.contactPhone && <p><strong>Telefone:</strong> {quote.contactPhone}</p>}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 italic">"{quote.introText}"</p>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                <th className="py-2.5 px-3">Descrição / Especificações</th>
                <th className="py-2.5 px-3">Medida</th>
                <th className="py-2.5 px-3 text-center">Qtd</th>
                <th className="py-2.5 px-3 text-right">Vl. Unit.</th>
                <th className="py-2.5 px-3 text-right">M. Obra</th>
                <th className="py-2.5 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {(quote.items || []).map((it, idx) => {
                const rowTot = ((Number(it.qty) || 0) * (Number(it.unitPrice) || 0)) + (Number(it.laborPrice) || 0);
                return (
                  <tr key={it.id || idx}>
                    <td className="py-3 px-3 font-semibold text-slate-800">{it.description}</td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{it.dimensions}</td>
                    <td className="py-3 px-3 text-center font-semibold whitespace-nowrap">{it.qty} {it.unit || 'PÇ'}</td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">{formatBRL(it.unitPrice)}</td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">{formatBRL(it.laborPrice)}</td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">{formatBRL(rowTot)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-end space-y-1.5">
          <div className="w-full sm:w-80 flex justify-between text-xs text-slate-600 px-3">
            <span>Subtotal Materiais:</span>
            <span className="font-semibold">{formatBRL(totals.material)}</span>
          </div>
          <div className="w-full sm:w-80 flex justify-between text-xs text-slate-600 px-3">
            <span>Subtotal Mão de Obra:</span>
            <span className="font-semibold">{formatBRL(totals.labor)}</span>
          </div>
          <div className="w-full sm:w-80 bg-[#9B2C2C] text-white rounded-xl px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-bold">Total</span>
            <span className="text-lg font-extrabold">{formatBRL(totals.total)}</span>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 text-xs space-y-1">
          <p className="font-bold text-[#9B2C2C] uppercase">Especificações Gerais</p>
          <p className="whitespace-pre-line text-slate-700 font-medium">{quote.generalSpecs}</p>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold uppercase border-b border-slate-200">
                <th className="py-2 px-3 w-12">Item</th>
                <th className="py-2 px-3">Descrição — Especificação Completa</th>
                <th className="py-2 px-3 text-center w-24">Contratada</th>
                <th className="py-2 px-3 text-center w-24">Contratante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {(quote.responsibilities || DEFAULT_RESPONSIBILITIES).map(r => (
                <tr key={r.code}>
                  <td className="py-1.5 px-3 text-slate-500">{r.code}</td>
                  <td className="py-1.5 px-3 text-slate-800">{r.description}</td>
                  <td className="py-1.5 px-3 text-center font-bold">{r.contratada ? 'X' : ''}</td>
                  <td className="py-1.5 px-3 text-center font-bold">{r.contratante ? 'X' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-xs text-slate-600 space-y-2">
          <p className="font-bold uppercase text-slate-800 underline">Considerações Finais</p>
          <p>{quote.finalNotes}</p>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 11. AGENDA & SERVIÇOS (EM LINHAS E COLUNAS)
// =========================================================================
function AgendaView({ events, quotes, onSaveEvent, onUpdateEventStatus, onDeleteEvent }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: '', date: '2026-11-22', time: '08:00', type: 'Instalação', title: '', client: '', quoteNumber: '', status: 'Agendado' });

  const openNew = () => {
    setForm({ id: 'ev-' + Date.now(), date: '2026-11-22', time: '08:00', type: 'Instalação', title: '', client: '', quoteNumber: '', status: 'Agendado' });
    setModalOpen(true);
  };

  const sorted = [...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Agenda & Serviços</h1>
          <p className="text-sm text-slate-500 mt-0.5">Cronograma de entregas, instalações, medições e manutenções.</p>
        </div>
        <button onClick={openNew} className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2">
          <Icon name="plus" className="w-4 h-4" />
          <span>Novo evento</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Data / Hora</th>
                <th className="py-3.5 px-4">Tipo</th>
                <th className="py-3.5 px-4">Descrição do Serviço</th>
                <th className="py-3.5 px-4">Cliente / Obra</th>
                <th className="py-3.5 px-4">Orçamento</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.length === 0 ? (
                <tr><td colspan="7" className="py-10 text-center text-slate-400">Nenhum evento agendado.</td></tr>
              ) : sorted.map(ev => (
                <tr key={ev.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-5 font-semibold text-slate-800 whitespace-nowrap">{formatDateOnly(ev.date)} • {ev.time}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">{ev.type}</span>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{ev.title}</td>
                  <td className="py-3.5 px-4 text-slate-600">{ev.client}</td>
                  <td className="py-3.5 px-4 font-bold text-[#9B2C2C] whitespace-nowrap">{ev.quoteNumber || '-'}</td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <select
                      value={ev.status}
                      onChange={(e) => onUpdateEventStatus(ev.id, e.target.value)}
                      className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1 font-semibold text-slate-700 cursor-pointer"
                    >
                      <option value="Agendado">Agendado</option>
                      <option value="Em Andamento">Em Andamento</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button onClick={() => onDeleteEvent(ev.id)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={(e) => { e.preventDefault(); onSaveEvent(form); setModalOpen(false); }} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Novo Evento na Agenda</h3>
              <button type="button" onClick={() => setModalOpen(false)}><Icon name="x" className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Data *</label>
                <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Horário *</label>
                <input type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tipo</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white">
                <option value="Instalação">Instalação</option>
                <option value="Entrega">Entrega</option>
                <option value="Medição">Medição</option>
                <option value="Manutenção">Manutenção</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Descrição *</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cliente *</label>
              <input type="text" required value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 12. CLIENTES
// =========================================================================
function ClientsView({ clients, onSaveClient, onDeleteClient }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: '', name: '', cnpj: '', contact: '', phone: '', email: '', address: '' });

  const openModal = (cli = null) => {
    setForm(cli || { id: 'cli-' + Date.now(), name: '', cnpj: '', contact: '', phone: '', email: '', address: '' });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clientes</h1>
          <p className="text-sm text-slate-500 mt-0.5">Cadastro de clientes para preenchimento rápido nos orçamentos.</p>
        </div>
        <button onClick={() => openModal()} className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2">
          <Icon name="plus" className="w-4 h-4" />
          <span>Novo Cliente</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Cliente / Razão Social</th>
                <th className="py-3.5 px-4">CNPJ / CPF</th>
                <th className="py-3.5 px-4">Contato</th>
                <th className="py-3.5 px-4">Telefone</th>
                <th className="py-3.5 px-4">Endereço</th>
                <th className="py-3.5 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-5 font-bold text-slate-800">{c.name}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">{c.cnpj || '-'}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">{c.contact || '-'}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">{c.phone || '-'}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate">{c.address || '-'}</td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button onClick={() => openModal(c)} className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                      <Icon name="pencil" className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDeleteClient(c.id)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={(e) => { e.preventDefault(); onSaveClient(form); setModalOpen(false); }} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Cadastro de Cliente</h3>
              <button type="button" onClick={() => setModalOpen(false)}><Icon name="x" className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nome / Razão Social *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">CNPJ / CPF</label>
                <input type="text" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Contato</label>
                <input type="text" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone</label>
                <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Endereço</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 13. PRODUTOS (SEM CATEGORIA E COM TAMANHO DE LETRA IGUAL AOS CLIENTES)
// =========================================================================
function ProductsView({ products, onSaveProduct, onDeleteProduct }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: '', name: '', description: '', dimensions: '2,00 x 2,50 m', unit: 'PÇ', unitPrice: 0, laborPrice: 0 });

  const openModal = (prod = null) => {
    setForm(prod || { id: 'prod-' + Date.now(), name: '', description: '', dimensions: '2,00 x 2,50 m', unit: 'PÇ', unitPrice: 0, laborPrice: 0 });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Produtos</h1>
          <p className="text-sm text-slate-500 mt-0.5">Produtos e serviços cadastrados para inserção nos orçamentos.</p>
        </div>
        <button onClick={() => openModal()} className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2">
          <Icon name="plus" className="w-4 h-4" />
          <span>Novo Produto</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Nome do Produto</th>
                <th className="py-3.5 px-4">Dimensão Base</th>
                <th className="py-3.5 px-4 text-right">Valor Unitário</th>
                <th className="py-3.5 px-4 text-right">Mão de Obra</th>
                <th className="py-3.5 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-5 font-bold text-slate-800">{p.name}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">{p.dimensions || '-'}</td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-slate-700 text-right">{formatBRL(p.unitPrice)}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 text-right">{formatBRL(p.laborPrice)}</td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button onClick={() => openModal(p)} className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                      <Icon name="pencil" className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDeleteProduct(p.id)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={(e) => {
            e.preventDefault();
            onSaveProduct({
              ...form,
              unitPrice: parseFloat(String(form.unitPrice).replace(',', '.')) || 0,
              laborPrice: parseFloat(String(form.laborPrice).replace(',', '.')) || 0
            });
            setModalOpen(false);
          }} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Cadastro de Produto</h3>
              <button type="button" onClick={() => setModalOpen(false)}><Icon name="x" className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nome do Produto *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Dimensão</label>
                <input type="text" value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Vl. Unitário (R$)</label>
                <input type="text" inputMode="decimal" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Mão de Obra (R$)</label>
                <input type="text" inputMode="decimal" value={form.laborPrice} onChange={(e) => setForm({ ...form, laborPrice: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Descrição Técnica Completa *</label>
              <textarea rows="3" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 14. CONFIGURAÇÕES (COMISSÕES, EMPRESAS + MODAL, FIREBASE REALTIME — ADM)
// =========================================================================
function SettingsView({ currentUser, companies, commissions, onUpdateCompanies, onUpdateCommissions }) {
  const isAdm = !!(currentUser && currentUser.isAdmin);
  const [localCommissions, setLocalCommissions] = useState(commissions);
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [compForm, setCompForm] = useState({ id: '', shortName: '', name: '', cnpj: '', address: '', phone: '' });

  useEffect(() => { setLocalCommissions(commissions); }, [commissions]);

  const openCompanyModal = (comp = null) => {
    setCompForm(comp || { id: 'comp-' + Date.now(), shortName: '', name: '', cnpj: '', address: '', phone: '(71) 99966-7518' });
    setCompanyModalOpen(true);
  };

  const saveCompany = (e) => {
    e.preventDefault();
    const exists = companies.some(c => c.id === compForm.id);
    const next = exists ? companies.map(c => c.id === compForm.id ? compForm : c) : [...companies, compForm];
    onUpdateCompanies(next);
    setCompanyModalOpen(false);
  };

  const deleteCompany = (id) => {
    if (companies.length <= 1) {
      alert('É necessário manter pelo menos uma empresa cadastrada.');
      return;
    }
    onUpdateCompanies(companies.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Configurações</h1>
        <p className="text-sm text-slate-500 mt-0.5">Gerenciamento de comissões, empresas do grupo e da sua senha.</p>
      </div>

      {!isAdm && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 text-sm font-medium">
          Acesso somente leitura. Entre com o usuário <strong>adm</strong> para editar comissões ou empresas.
        </div>
      )}

      {/* 1. COMISSÕES (EDITÁVEL APENAS PELO ADM) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Percentual de Comissões</h2>
            <p className="text-xs text-slate-500">Define a porcentagem exibida no painel de comissões do Dashboard.</p>
          </div>
          {isAdm && (
            <button
              onClick={() => onUpdateCommissions(localCommissions.map(c => ({ ...c, rate: parseFloat(c.rate) || 0 })))}
              className="px-4 py-2 rounded-xl bg-[#9B2C2C] hover:bg-[#822020] text-white text-xs font-semibold"
            >
              Salvar Comissões
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {localCommissions.map((com, idx) => (
            <div key={com.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
              <span className="font-bold text-slate-800 text-sm">{com.seller}</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  disabled={!isAdm}
                  value={com.rate}
                  onChange={(e) => {
                    const next = [...localCommissions];
                    next[idx] = { ...next[idx], rate: e.target.value };
                    setLocalCommissions(next);
                  }}
                  className="w-24 px-3 py-1.5 border border-slate-300 rounded-xl text-sm font-bold text-right disabled:bg-slate-100"
                />
                <span className="text-sm font-bold text-slate-500">%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. EMPRESAS DO GRUPO (BOTÃO ADICIONAR ABRE MODAL) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Empresas do Grupo</h2>
            <p className="text-xs text-slate-500">Empresas do grupo usadas nos orçamentos.</p>
          </div>
          {isAdm && (
            <button
              onClick={() => openCompanyModal()}
              className="px-4 py-2 rounded-xl bg-[#9B2C2C] hover:bg-[#822020] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Icon name="plus" className="w-4 h-4" />
              <span>Adicionar outra empresa</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map(c => (
            <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-[#9B2C2C] text-sm">{c.name}</span>
                {isAdm && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => openCompanyModal(c)} className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                      <Icon name="pencil" className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteCompany(c.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                      <Icon name="trash" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-slate-700 font-semibold">CNPJ: {c.cnpj}</p>
              <p className="text-slate-500">{c.address}</p>
            </div>
          ))}
        </div>
      </div>

      <DatabaseCard />

      <UsersCard currentUser={currentUser} />

      <ChangePasswordCard />

      {/* Modal de Cadastro/Edição de Empresa */}
      {companyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={saveCompany} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Dados da Empresa</h3>
              <button type="button" onClick={() => setCompanyModalOpen(false)}><Icon name="x" className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Sigla / Nome Curto *</label>
              <input type="text" required value={compForm.shortName} onChange={(e) => setCompForm({ ...compForm, shortName: e.target.value })} placeholder="Ex: SERCONFER" className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Razão Social *</label>
              <input type="text" required value={compForm.name} onChange={(e) => setCompForm({ ...compForm, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">CNPJ *</label>
              <input type="text" required value={compForm.cnpj} onChange={(e) => setCompForm({ ...compForm, cnpj: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Endereço</label>
              <input type="text" value={compForm.address} onChange={(e) => setCompForm({ ...compForm, address: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setCompanyModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold">Salvar Empresa</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


export default App;
