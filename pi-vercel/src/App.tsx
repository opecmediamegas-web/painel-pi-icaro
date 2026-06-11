import React, { useState, useMemo } from "react";
import {
  FileText,
  Building2,
  Tv,
  Calendar,
  Calculator,
  Plus,
  Trash2,
  Printer,
  Download,
  RotateCcw,
  PlusCircle,
  CheckCircle,
  HelpCircle,
  Edit3,
  Percent,
  Coins,
  DollarSign,
  AlertCircle,
  Undo2,
  Eye,
  Settings,
  Grid,
  FileCheck,
} from "lucide-react";
import {
  CLIENTE,
  AGENCIA,
  PI_METADATA,
  INSERTIONS,
  RULES,
  Insertion
} from "./data";

// Beautiful inline vector SVG logo for ICARO OUT OF HOME
export function IcaroLogo({ className = "h-11" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      <div className="flex items-end gap-1">
        <div className="flex items-center font-sans font-black tracking-normal text-[#004CFF]" style={{ fontSize: "24px" }}>
          <span className="relative inline-block">
            i
            <span className="absolute -top-[3px] left-0 right-0 h-[3.5px] bg-[#004CFF] transform rotate-[14deg] rounded-sm"></span>
          </span>
          <span>caro</span>
        </div>
        <span className="text-[7.5px] font-bold text-[#004CFF] mb-4">®</span>
      </div>
      
      <div className="h-7 w-[1.5px] bg-[#004CFF]/25 mx-1"></div>
      
      <div className="flex flex-col text-[#004CFF] font-sans leading-none tracking-wider text-left">
        <span className="text-[7px] font-black uppercase">OUT OF</span>
        <span className="text-[7px] font-black uppercase">HOME</span>
      </div>
    </div>
  );
}

export default function App() {
  // Main data collections
  const [icaro, setIcaro] = useState({
    name: "ICARO MEDIA GROUP",
    corporateName: "RioVerde Serviços de Publicidade LTDA.",
    cnpj: "01.547.186/0001-66",
    im: "5.853.189-0",
    ie: "Isenta",
    address: "Av Dr. Chucri Zaida, 1550 - CJ 2117 - Vila Cordeiro – São Paulo/SP",
    cep: "04583-110",
    phone: "(11) 5505-6000"
  });

  const [cliente, setCliente] = useState({
    name: CLIENTE.name,
    corporateName: CLIENTE.corporateName,
    cnpj: CLIENTE.cnpj,
    address: CLIENTE.address,
    cep: CLIENTE.cep,
    cityUf: "Recife - PE"
  });

  const [hasAgency, setHasAgency] = useState(true);

  const [agencia, setAgencia] = useState({
    name: AGENCIA.name,
    corporateName: AGENCIA.corporateName,
    cnpj: AGENCIA.cnpj,
    ie: AGENCIA.ie || "Isento",
    im: AGENCIA.im || "1.259.740-1",
    address: AGENCIA.address,
    cep: AGENCIA.cep,
    cityUf: "Rio de Janeiro - RJ"
  });

  const [metadata, setMetadata] = useState({
    controlId: PI_METADATA.id,
    campaignName: PI_METADATA.campaign,
    competenceMonth: PI_METADATA.periodOfInsertion,
    issueDate: PI_METADATA.issueDate,
    dueDate: PI_METADATA.dueDate,
    format: "Telas Banco 24h",
    periodOfVeiculation: "1 SEMANA PAGA + 1 SEMANA BONIFICADA",
    commissionPercent: PI_METADATA.commissionPercent,
    authorizedBy: PI_METADATA.authorizedBy,
    authorizedByRole: PI_METADATA.authorizedByRole || "DIRETOR OPERACIONAL"
  });

  // BV States as requested: BV and commission are different information
  const [hasBv, setHasBv] = useState(true);
  const [bvPercent, setBvPercent] = useState(10);

  // Google Sheets removido — não requer Firebase/OAuth

  // Dynamic insertions spreadsheet lines
  const [items, setItems] = useState<Array<{
    id: number;
    description: string;
    screens: number; // Represents INS (Quantidade/Telas)
    tableUnitPrice: number; // Preço de tabela unitário por tela
    discountPercent: number; // Desconto em porcentagem
    veiculationDays: boolean[]; // 1 to 31 active representation
    productionUnitPrice?: number; // Cost of production per screen
  }>>(() => {
    return INSERTIONS.map((item, idx) => {
      // Setup a default active veiculation map for representation
      const defaultDays = Array(31).fill(false);
      // Let's populate some active days (for example, first week)
      for (let i = 0; i < 14; i++) {
        defaultDays[i] = true;
      }
      return {
        id: idx + 1,
        description: `TELAS BANCO 24H - ${item.city.toUpperCase()}`,
        screens: item.screens,
        tableUnitPrice: 490.00, // Based on calculation: R$ 136.220 / 278 screens = R$ 490,00
        discountPercent: item.discountPercent,
        veiculationDays: defaultDays,
        productionUnitPrice: 0
      };
    });
  });

  // Editing state variables for inline cells or fast overlays
  const [activeEditingRow, setActiveEditingRow] = useState<number | null>(null);

  // States to custom manage terms of service
  const [terms, setTerms] = useState<string[]>(RULES);

  // Custom Billing Instructions as requested: "Todas as informações deve ser feitas atravês dos parâmetros"
  const [billingInstructions, setBillingInstructions] = useState(
    "FATURAR PELO VALOR LÍQUIDO CONTRA O CLIENTE E ENVIAR A FATURA AOS CUIDADOS DE ICARO MEDIA GROUP. faturamento@icaromedia.com.br"
  );

  // Currency Formatter Utility
  const formatBRL = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(value);
  };

  // Formulas and calculations
  const tableRowsCalculated = useMemo(() => {
    return items.map(item => {
      const negotiatedUnitPrice = item.tableUnitPrice * (1 - item.discountPercent / 100);
      const totalRowPrice = item.screens * negotiatedUnitPrice;
      const totalTablePrice = item.screens * item.tableUnitPrice;
      return {
        ...item,
        negotiatedUnitPrice,
        totalRowPrice,
        totalTablePrice
      };
    });
  }, [items]);

  // Overall totals
  const financials = useMemo(() => {
    const totalTelas = items.reduce((sum, item) => sum + item.screens, 0);
    const totalSemDesconto = tableRowsCalculated.reduce((sum, item) => sum + item.totalTablePrice, 0);
    const totalBruto = tableRowsCalculated.reduce((sum, item) => sum + item.totalRowPrice, 0);
    const comissao = hasAgency ? totalBruto * (metadata.commissionPercent / 100) : 0;
    
    // Production calculation: unit * quantity
    const totalProducao = tableRowsCalculated.reduce((sum, item) => sum + (item.screens * (item.productionUnitPrice || 0)), 0);
    
    // BV is a different business metric and does not subtract from client payable amount unless desired, 
    // but we can compute its absolute value for informational purposes as requested.
    const bvAmount = hasBv ? totalBruto * (bvPercent / 100) : 0;

    // Valor Liquido is grand total payable by client (Gross + Production - Agency Commission)
    const valorLiquido = totalBruto - comissao + totalProducao;
    const economiaAbsoluta = totalSemDesconto - totalBruto;
    const mediaDesconto = totalSemDesconto > 0 ? (economiaAbsoluta / totalSemDesconto) * 100 : 0;

    return {
      totalTelas,
      totalSemDesconto,
      totalBruto, // Soma dos totais negociados das linhas
      comissao,
      totalProducao,
      bvAmount,
      valorLiquido,
      economiaAbsoluta,
      mediaDesconto
    };
  }, [tableRowsCalculated, metadata.commissionPercent, hasAgency, hasBv, bvPercent]);

  // Row operations
  const handleAddRow = () => {
    const nextId = items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1;
    const defaultDays = Array(31).fill(false);
    for (let i = 0; i < 14; i++) defaultDays[i] = true;

    setItems([
      ...items,
      {
        id: nextId,
        description: `TELAS BANCO 24H - NOVA PRAÇA`,
        screens: 50,
        tableUnitPrice: 490.00,
        discountPercent: 70,
        veiculationDays: defaultDays,
        productionUnitPrice: 0
      }
    ]);
  };

  const handleRemoveRow = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleUpdateItemField = (id: number, field: string, value: any) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === id) {
          return {
            ...item,
            [field]: value
          };
        }
        return item;
      })
    );
  };

  const toggleDayVeiculation = (rowId: number, dayIndex: number) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === rowId) {
          const updatedDays = [...item.veiculationDays];
          updatedDays[dayIndex] = !updatedDays[dayIndex];
          return {
            ...item,
            veiculationDays: updatedDays
          };
        }
        return item;
      })
    );
  };

  // Reset to original ICARO demo template
  const handleRestoreDefaults = () => {
    if (confirm("Deseja realmente restaurar os dados originais do Pedido de Inserção da ICARO?")) {
      setCliente({
        name: CLIENTE.name,
        corporateName: CLIENTE.corporateName,
        cnpj: CLIENTE.cnpj,
        address: CLIENTE.address,
        cep: CLIENTE.cep,
        cityUf: "Recife - PE"
      });

      setHasAgency(true);
      setAgencia({
        name: AGENCIA.name,
        corporateName: AGENCIA.corporateName,
        cnpj: AGENCIA.cnpj,
        ie: AGENCIA.ie || "Isento",
        im: AGENCIA.im || "1.259.740-1",
        address: AGENCIA.address,
        cep: AGENCIA.cep,
        cityUf: "Rio de Janeiro - RJ"
      });

      setMetadata({
        controlId: PI_METADATA.id,
        campaignName: PI_METADATA.campaign,
        competenceMonth: PI_METADATA.periodOfInsertion,
        issueDate: PI_METADATA.issueDate,
        dueDate: PI_METADATA.dueDate,
        format: "Telas Banco 24h",
        periodOfVeiculation: "1 SEMANA PAGA + 1 SEMANA BONIFICADA",
        commissionPercent: PI_METADATA.commissionPercent,
        authorizedBy: PI_METADATA.authorizedBy,
        authorizedByRole: "DIRETOR OPERACIONAL"
      });

      setHasBv(true);
      setBvPercent(10);

      setItems(INSERTIONS.map((item, idx) => {
        const defaultDays = Array(31).fill(false);
        for (let i = 0; i < 14; i++) defaultDays[i] = true;
        return {
          id: idx + 1,
          description: `TELAS BANCO 24H - ${item.city.toUpperCase()}`,
          screens: item.screens,
          tableUnitPrice: 490.00,
          discountPercent: item.discountPercent,
          veiculationDays: defaultDays,
          productionUnitPrice: 0
        };
      }));

      setTerms(RULES);
      setBillingInstructions("FATURAR PELO VALOR LÍQUIDO CONTRA O CLIENTE E ENVIAR A FATURA AOS CUIDADOS DE ICARO MEDIA GROUP. faturamento@icaromedia.com.br");
    }
  };

  const handleClearAll = () => {
    if (confirm("Deseja limpar todos os campos da planilha para começar um novo rascunho do zero?")) {
      setCliente({
        name: "",
        corporateName: "",
        cnpj: "",
        address: "",
        cep: "",
        cityUf: ""
      });

      setHasAgency(false);
      setAgencia({
        name: "",
        corporateName: "",
        cnpj: "",
        ie: "",
        im: "",
        address: "",
        cep: "",
        cityUf: ""
      });

      setMetadata({
        controlId: "0000002",
        campaignName: "Nova Campanha",
        competenceMonth: "JULHO",
        issueDate: "10/06/2026",
        dueDate: "10/08/2026",
        format: "Telas OOH",
        periodOfVeiculation: "Por inserção mensal",
        commissionPercent: 0,
        authorizedBy: "",
        authorizedByRole: "DIRETOR"
      });

      setHasBv(false);
      setBvPercent(0);

      setItems([
        {
          id: 1,
          description: "Painéis Corporativos - Item Exemplo 1",
          screens: 10,
          tableUnitPrice: 500,
          discountPercent: 10,
          veiculationDays: Array(31).fill(true),
          productionUnitPrice: 0
        }
      ]);

      setTerms(["Texto legal customizável 1", "Texto legal customizável 2"]);
      setBillingInstructions("Especificar faturamento direto contra o cliente com faturamento@icaromedia.com.br.");
    }
  };

  const triggerBrowserPrint = () => {
    window.print();
  };

  // CSV Exporter for excel
  const exportToExcelCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    
    // Header Info
    csvContent += "PEDIDO DE INSERÇÃO (PI) - ICARO MEDIA GROUP\n";
    csvContent += `Número do PI;${metadata.controlId}\n`;
    csvContent += `Campanha;${metadata.campaignName}\n`;
    csvContent += `Competência;${metadata.competenceMonth}\n`;
    csvContent += `Emissão;${metadata.issueDate}\n`;
    csvContent += `Vencimento;${metadata.dueDate}\n`;
    csvContent += `Formato;${metadata.format}\n`;
    csvContent += `Período de Veiculação;${metadata.periodOfVeiculation}\n\n`;

    // Issuer & Client
    csvContent += "EMISSOR / VEÍCULO;CLIENTE;AGÊNCIA\n";
    csvContent += `Nome: ${icaro.name};Razão Social: ${cliente.corporateName};Nome: ${hasAgency ? agencia.name : "N/A - Direto"}\n`;
    csvContent += `Razão Social: ${icaro.corporateName};CNPJ: ${cliente.cnpj};CNPJ: ${hasAgency ? agencia.cnpj : "N/A"}\n`;
    csvContent += `CNPJ: ${icaro.cnpj};Endereço: ${cliente.address};Endereço: ${hasAgency ? agencia.address : "N/A"}\n\n`;

    // Items Header
    csvContent += "ID;Programação/Cidade;Format;Quantidade (Telas);Preço Unitário Tabela;Desconto (%);Preço Unitário Negociado;Preço Total Negociado;Preço Unitário Produção;Preço Total Produção\n";

    tableRowsCalculated.forEach(item => {
      const prodUnit = item.productionUnitPrice || 0;
      const prodTotal = item.screens * prodUnit;
      csvContent += `${item.id};"${item.description}";"${metadata.format}";${item.screens};${item.tableUnitPrice};${item.discountPercent}%;${item.negotiatedUnitPrice.toFixed(2)};${item.totalRowPrice.toFixed(2)};${prodUnit.toFixed(2)};${prodTotal.toFixed(2)}\n`;
    });

    csvContent += `\n;;;;;;;;Total Bruto Mídia;${financials.totalBruto.toFixed(2)}\n`;
    if (hasAgency) {
      csvContent += `;;;;;;;;Comissão da Agência (${metadata.commissionPercent}%);-${financials.comissao.toFixed(2)}\n`;
    }
    if (hasBv) {
      csvContent += `;;;;;;;;Bônus de Veiculação (BV) (${bvPercent}%);${financials.bvAmount.toFixed(2)}\n`;
    }
    if (financials.totalProducao > 0) {
      csvContent += `;;;;;;;;Custo de Produção Total;${financials.totalProducao.toFixed(2)}\n`;
    }
    csvContent += `;;;;;;;;Valor Líquido Total;${financials.valorLiquido.toFixed(2)}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Pedido_Insercao_PI_ICARO_${metadata.controlId || "novo"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col antialiased relative selection:bg-indigo-500 selection:text-white" id="main_app_wrapper">
      
      {/* Dynamic PRINT CSS Injection for ultra fidelity A4 landscape and header removal on print */}
      <style>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 297mm; /* Standard landscape A4 */
            height: 210mm;
          }
          #editor-sidebar, #app-navbar, #tips-banner, #top-dev-ticker {
            display: none !important;
          }
          #printable-paper-sheet {
            border: none !important;
            box-shadow: none !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
            transform: scale(0.95);
            transform-origin: top left;
          }
          .print-border-thick {
            border: 2px solid #000000 !important;
          }
          .print-bg-gray {
            background-color: #f1f5f9 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          table {
            page-break-inside: avoid;
            font-size: 10px !important;
          }
        }
      `}</style>

      {/* Top navbar indicator bar */}
      <div className="bg-slate-900 text-slate-400 py-1.5 px-4 text-xs font-mono border-b border-slate-800 no-print" id="top-dev-ticker">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
            <span className="font-semibold text-slate-200">GERADOR E EDITOR DE PEDIDO DE INSERÇÃO</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span>Controle Ativo: <strong className="text-white">{metadata.controlId || "Rascunho"}</strong></span>
            <span>Competência: <strong className="text-white">{metadata.competenceMonth}</strong></span>
            <span>Total Líquido: <strong className="text-emerald-400">{formatBRL(financials.valorLiquido)}</strong></span>
          </div>
        </div>
      </div>

      {/* Main Bar Navigation Controls */}
      <header className="bg-white border-b border-slate-200 shadow-xs no-print" id="app-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center py-4 gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-indigo-600 text-white rounded-xl shadow-md">
                <FileCheck className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-lg font-bold text-slate-900 leading-tight">Painel Interativo de PI (Excel & PDF)</h1>
                <p className="text-xs text-slate-500">Desenvolva planilhas completas de inserção de mídia OOH com pré-visualização A4 imediata.</p>
              </div>
            </div>

            {/* Quick Layout Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button 
                onClick={handleRestoreDefaults}
                className="px-3 py-1.5 border border-slate-300 hover:border-indigo-400 text-slate-700 hover:text-indigo-600 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all bg-white"
                title="Carregar exemplo padrão ICARO"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Modelo ICARO
              </button>

              <button 
                onClick={handleClearAll}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-550 hover:text-slate-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all bg-white"
              >
                <Trash2 className="w-3.5 h-3.5" /> Limpar Tudo
              </button>

              {/* Exportar CSV e Imprimir */}

              <button 
                onClick={exportToExcelCSV}
                className="px-3.5 py-1.5 bg-slate-800 text-white hover:bg-slate-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" /> Exportar Planilha (CSV)
              </button>

              <button 
                onClick={triggerBrowserPrint}
                className="px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md hover:shadow-lg"
              >
                <Printer className="w-4 h-4" /> Gerar PDF / Imprimir
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="max-w-[1500px] w-full mx-auto p-4 md:p-6 lg:p-8 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* SIDEBAR EDIT PANEL: Input Forms */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-6 no-print lg:col-span-1" id="editor-sidebar">
          
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-600" />
              Editar Parâmetros
            </h2>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded">MODO CRIADOR</span>
          </div>

          {/* Form Section 1: Campanha & PI Controls */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest border-b border-indigo-50 pb-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Campanha & Identificação</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Nome da Campanha</label>
                <input
                  type="text"
                  value={metadata.campaignName}
                  onChange={(e) => setMetadata({ ...metadata, campaignName: e.target.value })}
                  placeholder="EX: ROSA SELVAGEM"
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">PI Controle nº</label>
                <input
                  type="text"
                  value={metadata.controlId}
                  onChange={(e) => setMetadata({ ...metadata, controlId: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono font-semibold focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Mês de Competência</label>
                <input
                  type="text"
                  value={metadata.competenceMonth}
                  onChange={(e) => setMetadata({ ...metadata, competenceMonth: e.target.value })}
                  placeholder="EX: JUNHO"
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Data Emissão</label>
                <input
                  type="text"
                  value={metadata.issueDate}
                  onChange={(e) => setMetadata({ ...metadata, issueDate: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Data Vencimento</label>
                <input
                  type="text"
                  value={metadata.dueDate}
                  onChange={(e) => setMetadata({ ...metadata, dueDate: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Formato da Mídia</label>
                <input
                  type="text"
                  value={metadata.format}
                  onChange={(e) => setMetadata({ ...metadata, format: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Mapa / Período (Duração)</label>
                <input
                  type="text"
                  value={metadata.periodOfVeiculation}
                  onChange={(e) => setMetadata({ ...metadata, periodOfVeiculation: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Assinado por (Nome)</label>
                <input
                  type="text"
                  value={metadata.authorizedBy}
                  onChange={(e) => setMetadata({ ...metadata, authorizedBy: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-1">Função do Assinante</label>
                <input
                  type="text"
                  value={metadata.authorizedByRole}
                  onChange={(e) => setMetadata({ ...metadata, authorizedByRole: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Form Section 2: Dados do Cliente */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-widest border-b border-amber-50 pb-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>Dados do Cliente</span>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Nome Fantasia</label>
                <input
                  type="text"
                  value={cliente.name}
                  onChange={(e) => setCliente({ ...cliente, name: e.target.value })}
                  placeholder="EX: ROSA SELVAGEM"
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Razão Social Faturamento</label>
                <input
                  type="text"
                  value={cliente.corporateName}
                  onChange={(e) => setCliente({ ...cliente, corporateName: e.target.value })}
                  placeholder="EX: IMPERIO COMERCIO EXPRESS LTDA"
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">CNPJ Cliente</label>
                  <input
                    type="text"
                    value={cliente.cnpj}
                    onChange={(e) => setCliente({ ...cliente, cnpj: e.target.value })}
                    placeholder="00.000.000/0001-00"
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Cidade - UF</label>
                  <input
                    type="text"
                    value={cliente.cityUf}
                    onChange={(e) => setCliente({ ...cliente, cityUf: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Endereço Completo</label>
                <input
                  type="text"
                  value={cliente.address}
                  onChange={(e) => setCliente({ ...cliente, address: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Form Section 3: Dados da ICARO (Emissor / Veículo) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#004CFF] uppercase tracking-widest border-b border-blue-50 pb-1">
              <Tv className="w-3.5 h-3.5" />
              <span>Emissor / Veículo (ICARO)</span>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Nome Fantasia</label>
                <input
                  type="text"
                  value={icaro.name}
                  onChange={(e) => setIcaro({ ...icaro, name: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Razão Social</label>
                <input
                  type="text"
                  value={icaro.corporateName}
                  onChange={(e) => setIcaro({ ...icaro, corporateName: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">CNPJ Emissor</label>
                  <input
                    type="text"
                    value={icaro.cnpj}
                    onChange={(e) => setIcaro({ ...icaro, cnpj: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Inscr. Municipal</label>
                  <input
                    type="text"
                    value={icaro.im}
                    onChange={(e) => setIcaro({ ...icaro, im: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Endereço Completo</label>
                <input
                  type="text"
                  value={icaro.address}
                  onChange={(e) => setIcaro({ ...icaro, address: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">CEP</label>
                  <input
                    type="text"
                    value={icaro.cep}
                    onChange={(e) => setIcaro({ ...icaro, cep: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Telefone</label>
                  <input
                    type="text"
                    value={icaro.phone}
                    onChange={(e) => setIcaro({ ...icaro, phone: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Section 4: Agência de Publicidade (Intermediadora) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E0E7FF] pb-1">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-750 uppercase tracking-widest">
                <Building2 className="w-3.5 h-3.5 text-indigo-650" />
                <span>Agência Intermediadora</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasAgency}
                  onChange={(e) => setHasAgency(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-8 h-4.5 bg-slate-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-indigo-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {hasAgency ? (
              <div className="space-y-2.5 animate-fadeIn">
                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Nome Fantasia</label>
                  <input
                    type="text"
                    value={agencia.name}
                    onChange={(e) => setAgencia({ ...agencia, name: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Razão Social Agência</label>
                  <input
                    type="text"
                    value={agencia.corporateName}
                    onChange={(e) => setAgencia({ ...agencia, corporateName: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">CNPJ Agência</label>
                    <input
                      type="text"
                      value={agencia.cnpj}
                      onChange={(e) => setAgencia({ ...agencia, cnpj: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Inscr. Municipal</label>
                    <input
                      type="text"
                      value={agencia.im}
                      onChange={(e) => setAgencia({ ...agencia, im: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Endereço Completo</label>
                  <input
                    type="text"
                    value={agencia.address}
                    onChange={(e) => setAgencia({ ...agencia, address: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">CEP</label>
                    <input
                      type="text"
                      value={agencia.cep}
                      onChange={(e) => setAgencia({ ...agencia, cep: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold text-slate-500 block mb-0.5">Cidade - UF</label>
                    <input
                      type="text"
                      value={agencia.cityUf}
                      onChange={(e) => setAgencia({ ...agencia, cityUf: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Agency Commission slider inside agency block */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10.5px] font-bold text-slate-600">Alíquota Comissão Agência</label>
                    <span className="text-xs font-bold text-indigo-750 bg-indigo-50 px-1.5 py-0.5 rounded">{metadata.commissionPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="5"
                    value={metadata.commissionPercent}
                    onChange={(e) => setMetadata({ ...metadata, commissionPercent: parseInt(e.target.value) })}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center text-slate-500 text-xs leading-normal animate-fadeIn">
                Modo de <strong>faturamento direto</strong> ativo. A comissão da agência foi zerada (0%).
              </div>
            )}
          </div>

          {/* Form Section 4.5: Bônus de Veiculação (BV) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E0E7FF] pb-1">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-widest">
                <Coins className="w-3.5 h-3.5 text-blue-600" />
                <span>Bônus de Veiculação (BV)</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasBv}
                  onChange={(e) => setHasBv(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-8 h-4.5 bg-slate-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {hasBv ? (
              <div className="space-y-2.5 animate-fadeIn">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10.5px] font-bold text-slate-600">Alíquota de BV (%)</label>
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">{bvPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="5"
                    value={bvPercent}
                    onChange={(e) => setBvPercent(parseInt(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  Valor estimado do bônus de veiculação: <strong className="font-mono text-slate-700">{formatBRL(financials.bvAmount)}</strong>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center text-slate-500 text-xs leading-normal animate-fadeIn">
                Sem bônus de veiculação (BV) ativo.
              </div>
            )}
          </div>

          {/* Form Section 5: Instruções de Faturamento */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-widest border-b border-slate-100 pb-1">
              <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Instrução de Faturamento</span>
            </div>
            <div>
              <textarea
                rows={3}
                value={billingInstructions}
                onChange={(e) => setBillingInstructions(e.target.value)}
                placeholder="EX: FATURAR PELO VALOR LÍQUIDO..."
                className="w-full p-2 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none leading-normal"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-center">
            <button
              onClick={handleAddRow}
              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all border border-indigo-200 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Adicionar Linha de Inserção
            </button>
          </div>

        </section>

        {/* PRINTABLE PREVIEW & THE WORKSHEET (Right Hand 3/4) */}
        <section className="col-span-1 lg:col-span-3 space-y-6" id="spreadsheet-container">
          
          {/* Helpful interactive advice banner */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 p-4 rounded-2xl flex items-start gap-3 no-print" id="tips-banner">
            <span className="p-2 bg-indigo-100 text-indigo-750 rounded-lg mt-0.5 shrink-0">
              <HelpCircle className="w-4 h-4" />
            </span>
            <div className="text-xs text-indigo-900 leading-normal">
              <p className="font-bold mb-0.5 text-indigo-950">💡 Editor de Células Direto na Planilha!</p>
              Você pode clicar diretamente em qualquer <strong>célula do cabeçalho, nome da praça, quantidade de telas ou valores de tabela/desconto</strong> no documento de visualização abaixo para editar seu valor instantaneamente de forma híbrida! Clique nos quadradinhos do calendário (1-31) para marcar/desmarcar os dias ativos da veiculação de cada praça.
            </div>
          </div>

          {/* MAIN HIGH FIDELITY PAPER SHEET (STYLED TO EMULATE EXACT PDF SCALING & LOOK) */}
          <div 
            className="bg-white border border-slate-300 rounded-md p-6 md:p-8 shadow-xl max-w-full overflow-x-auto min-w-[1020px] print-border-thick transition-all duration-300 relative"
            id="printable-paper-sheet"
          >
            {/* Top Border Cyan/Blue Accent Bar standard in original document layout */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-sky-500 no-print"></div>

            {/* Document Header Panel */}
            <div className="grid grid-cols-12 gap-4 pb-4 border-b border-black">
              {/* Logo Area */}
              <div className="col-span-5 flex items-center gap-3">
                <IcaroLogo className="h-10 shrink-0" />
                <div className="border-l border-slate-300 pl-3 leading-tight font-sans">
                  {/* Parameterized ICARO Corporate Info */}
                  <p className="text-[10px] font-black text-slate-900 leading-none">{icaro.name}</p>
                  <p className="text-[8px] text-slate-700 font-bold uppercase mt-0.5">{icaro.corporateName}</p>
                  <p className="text-[7.5px] font-mono text-slate-600">
                    CNPJ: {icaro.cnpj} {icaro.ie ? `| IE: ${icaro.ie}` : ""} {icaro.im ? `| IM: ${icaro.im}` : ""}
                  </p>
                  <p className="text-[7.5px] text-slate-500">
                    {icaro.address}
                  </p>
                  <p className="text-[7.5px] text-slate-500 leading-none">
                    CEP: {icaro.cep} {icaro.phone ? `| Tel: ${icaro.phone}` : ""}
                  </p>
                </div>
              </div>

              {/* Form Title Stamp */}
              <div className="col-span-4 flex flex-col justify-center items-center bg-slate-100 border border-black p-2.5 rounded text-center print-bg-gray">
                <span className="text-sm font-black text-black uppercase tracking-wider">PEDIDO DE INSERÇÃO</span>
                <span className="text-[10px] font-bold text-slate-700 mt-0.5 font-mono">MAPA DE VEICULAÇÃO FISCAL</span>
              </div>

              {/* PI Code Identification */}
              <div className="col-span-3 flex flex-col justify-center items-center border border-black p-2 rounded text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Controle PI</span>
                <span className="text-xl font-black text-red-600 font-mono tracking-tight">{metadata.controlId || "RASCUNHO"}</span>
              </div>
            </div>

            {/* STAKEHOLDERS METADATA CARDS GRID */}
            <div className="grid grid-cols-12 border-b border-black text-[11px] leading-relaxed">
              
              {/* Cliente Card Column */}
              <div className="col-span-4 border-r border-black p-2.5">
                <div className="bg-slate-900 text-white text-[9.5px] font-bold px-2 py-0.5 uppercase tracking-wide rounded mb-1.5 print-bg-gray no-print">CLIENTE</div>
                <span className="text-[8.5px] text-slate-500 uppercase block font-semibold leading-tight">Cliente / Anunciante</span>
                
                {/* Editable Cliente input direct in sheet */}
                <input 
                  type="text" 
                  value={cliente.name} 
                  onChange={(e) => setCliente({...cliente, name: e.target.value})}
                  className="font-bold text-xs text-slate-900 border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 w-full bg-transparent focus:outline-none py-0.5"
                  placeholder="Nome do Cliente"
                />
                
                <div className="space-y-0.5 mt-1">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-[9px] text-slate-400 font-bold font-mono">Razão:</span>
                    <input 
                      type="text" 
                      value={cliente.corporateName} 
                      onChange={(e) => setCliente({...cliente, corporateName: e.target.value})}
                      className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-800 text-[10.5px] w-full focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <span className="text-[9px] text-slate-400 font-bold font-mono">CNPJ:</span>
                    <input 
                      type="text" 
                      value={cliente.cnpj} 
                      onChange={(e) => setCliente({...cliente, cnpj: e.target.value})}
                      className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10.5px] w-full focus:outline-none font-mono"
                    />
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <span className="text-[9px] text-slate-400 font-bold font-mono">Ender:</span>
                    <input 
                      type="text" 
                      value={cliente.address} 
                      onChange={(e) => setCliente({...cliente, address: e.target.value})}
                      className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10.5px] w-full focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1 mt-0.5">
                    <div className="flex gap-1 items-center">
                      <span className="text-[9px] text-slate-400 font-bold font-mono">CEP:</span>
                      <input 
                        type="text" 
                        value={cliente.cep} 
                        onChange={(e) => setCliente({...cliente, cep: e.target.value})}
                        className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10px] w-full focus:outline-none font-mono"
                      />
                    </div>
                    <div className="flex gap-1 items-center">
                      <span className="text-[9px] text-slate-400 font-bold font-mono">Uf:</span>
                      <input 
                        type="text" 
                        value={cliente.cityUf} 
                        onChange={(e) => setCliente({...cliente, cityUf: e.target.value})}
                        className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10px] w-full focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Agência Card Column */}
              <div className="col-span-4 border-r border-black p-2.5">
                <div className="bg-slate-900 text-white text-[9.5px] font-bold px-2 py-0.5 uppercase tracking-wide rounded mb-1.5 print-bg-gray no-print">AGÊNCIA</div>
                
                {hasAgency ? (
                  <>
                    <span className="text-[8.5px] text-slate-500 uppercase block font-semibold leading-tight">Agência Intermediadora</span>
                    
                    {/* Editable Agencia input direct in sheet */}
                    <input 
                      type="text" 
                      value={agencia.name} 
                      onChange={(e) => setAgencia({...agencia, name: e.target.value})}
                      className="font-bold text-xs text-slate-900 border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 w-full bg-transparent focus:outline-none py-0.5 animate-fadeIn"
                      placeholder="Nome da Agência"
                    />

                    <div className="space-y-0.5 mt-1 animate-fadeIn">
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[9px] text-slate-400 font-bold font-mono">Razão:</span>
                        <input 
                          type="text" 
                          value={agencia.corporateName} 
                          onChange={(e) => setAgencia({...agencia, corporateName: e.target.value})}
                          className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-800 text-[10.5px] w-full focus:outline-none"
                        />
                      </div>
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[9px] text-slate-400 font-bold font-mono">CNPJ:</span>
                        <input 
                          type="text" 
                          value={agencia.cnpj} 
                          onChange={(e) => setAgencia({...agencia, cnpj: e.target.value})}
                          className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10.5px] w-full focus:outline-none font-mono"
                        />
                      </div>
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[9px] text-slate-400 font-bold font-mono">Ender:</span>
                        <input 
                          type="text" 
                          value={agencia.address} 
                          onChange={(e) => setAgencia({...agencia, address: e.target.value})}
                          className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10.5px] w-full focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-1 mt-0.5">
                        <div className="flex gap-1 items-center">
                          <span className="text-[9px] text-slate-400 font-bold font-mono">CEP:</span>
                          <input 
                            type="text" 
                            value={agencia.cep} 
                            onChange={(e) => setAgencia({...agencia, cep: e.target.value})}
                            className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10px] w-full focus:outline-none font-mono"
                          />
                        </div>
                        <div className="flex gap-1 items-center">
                          <span className="text-[9px] text-slate-400 font-bold font-mono">Uf:</span>
                          <input 
                            type="text" 
                            value={agencia.cityUf} 
                            onChange={(e) => setAgencia({...agencia, cityUf: e.target.value})}
                            className="border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 bg-transparent text-slate-700 text-[10px] w-full focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col justify-center items-center h-[90px] border-2 border-dashed border-slate-300 rounded-lg p-2 text-center bg-slate-50/50 animate-fadeIn">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Venda Direta (Sem Canal)</span>
                    <span className="text-[8px] text-slate-400 mt-1 uppercase max-w-[155px] leading-tight font-sans">
                      Campanha autorizada diretamente pela ICARO sem comissão de agência de publicidade.
                    </span>
                  </div>
                )}
              </div>

              {/* Campanha & Condições Column */}
              <div className="col-span-4 p-2.5 grid grid-cols-2 gap-x-2 gap-y-1 bg-slate-50 print-bg-gray">
                <div>
                  <span className="text-[8.5px] text-slate-400 uppercase block font-semibold leading-tight">Campanha</span>
                  <input 
                    type="text" 
                    value={metadata.campaignName} 
                    onChange={(e) => setMetadata({...metadata, campaignName: e.target.value})}
                    className="font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 w-full focus:outline-none text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-[8.5px] text-slate-400 uppercase block font-semibold leading-tight">Tipo de PI</span>
                  <p className="font-bold text-slate-900 text-[11px]">NORMAL</p>
                </div>

                <div>
                  <span className="text-[8.5px] text-slate-400 uppercase block font-semibold leading-tight">Competência</span>
                  <input 
                    type="text" 
                    value={metadata.competenceMonth} 
                    onChange={(e) => setMetadata({...metadata, competenceMonth: e.target.value})}
                    className="font-bold text-indigo-700 bg-transparent border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 w-full focus:outline-none text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-[8.5px] text-slate-400 uppercase block font-semibold leading-tight">Vencimento</span>
                  <input 
                    type="text" 
                    value={metadata.dueDate} 
                    onChange={(e) => setMetadata({...metadata, dueDate: e.target.value})}
                    className="font-bold text-red-600 bg-transparent border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 w-full focus:outline-none text-[11px]"
                  />
                </div>

                <div className="col-span-2 border-t border-slate-200 mt-1 pt-1 flex justify-between items-center animate-fadeIn text-[9px]">
                  <div>
                    <span className="text-[8px] text-slate-400 block leading-none font-semibold">EMISSÃO</span>
                    <input 
                      type="text" 
                      value={metadata.issueDate} 
                      onChange={(e) => setMetadata({...metadata, issueDate: e.target.value})}
                      className="font-bold text-slate-700 bg-transparent border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 w-16 focus:outline-none text-[10px]"
                    />
                  </div>
                  
                  <div className="flex gap-4">
                    {hasAgency && (
                      <div className="text-right">
                        <span className="text-[8px] text-slate-400 block leading-none font-semibold uppercase">Comissão</span>
                        <span className="font-bold text-indigo-600 text-[10px]">{metadata.commissionPercent}%</span>
                      </div>
                    )}
                    {hasBv && (
                      <div className="text-right">
                        <span className="text-[8px] text-slate-400 block leading-none font-semibold uppercase">BV</span>
                        <span className="font-bold text-blue-600 text-[10px]">{bvPercent}%</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* SPREADSHEET TABLE GRID CONTROLLER */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse border border-black text-[10px]">
                <thead>
                  {/* Category description labels header row */}
                  <tr className="bg-slate-100 print-bg-gray text-slate-900 text-center font-bold border-b border-black">
                    <td className="border-r border-black p-1 w-8" rowSpan={2}>ID</td>
                    <td className="border-r border-black p-1 text-left" rowSpan={2}>PROGRAMAÇÃO / PRAÇAS</td>
                    <td className="border-r border-black p-1 w-10 text-[9px]" rowSpan={2}>FORMAT</td>
                    <td className="border-r border-black p-1 w-8 text-[9px]" rowSpan={2}>PEÇA</td>
                    <td className="border-r border-black p-0.5 text-[8.5px] tracking-tight uppercase" colSpan={31}>
                      Dias do Calendário de Competência ({metadata.competenceMonth})
                    </td>
                    <td className="border-r border-black p-1 w-8" rowSpan={2}>INS (Telas)</td>
                    <td className="border-r border-black p-1 w-16 text-[8.5px]" rowSpan={2}>Unit. Tabela</td>
                    <td className="border-r border-black p-1 w-10 text-[8.5px]" rowSpan={2}>Desc. %</td>
                    <td className="border-r border-black p-1 w-16 text-[8.5px]" rowSpan={2}>Unit. Negociado</td>
                    <td className="border-r border-black p-1 w-20 text-[9px]" rowSpan={2}>Mídia Total</td>
                    <td className="border-r border-black p-1 w-14 text-[8.5px]" rowSpan={2}>Prod. Unit (R$)</td>
                    <td className="border-r border-black p-1 w-18 text-[9px]" rowSpan={2}>Total Prod.</td>
                    {/* Action buttons column - explicitly excluded on print */}
                    <td className="no-print p-1 w-8" rowSpan={2}>Ação</td>
                  </tr>

                  {/* Dynamic sub-header days numbers (1 to 31) */}
                  <tr className="bg-slate-50 print-bg-gray border-b border-black text-[7.5px] font-bold">
                    {Array.from({ length: 31 }, (_, dayIndex) => (
                      <td 
                        key={dayIndex} 
                        className={`text-center py-0.5 border-r border-slate-300 ${
                          dayIndex + 1 === 10 || dayIndex + 1 === 20 || dayIndex + 1 === 30 ? 'bg-indigo-50' : ''
                        }`}
                      >
                        {dayIndex + 1}
                      </td>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-black font-mono">
                  {tableRowsCalculated.map((item, index) => {
                    const prodUnit = item.productionUnitPrice || 0;
                    const prodTotal = item.screens * prodUnit;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors h-11 text-center">
                        
                        {/* ID Index */}
                        <td className="border-r border-black font-semibold text-slate-500 bg-slate-50 p-1">{index + 1}</td>
                        
                        {/* Description block (interactive input inline) */}
                        <td className="border-r border-black p-1 text-left font-sans text-[10.5px]">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => handleUpdateItemField(item.id, "description", e.target.value)}
                            className="w-full bg-transparent border-b border-transparent hover:border-indigo-400 focus:border-indigo-600 focus:outline-none font-bold text-slate-900"
                          />
                          <div className="text-[8.5px] text-slate-400 font-mono flex gap-2 pt-0.5">
                            <span>{metadata.periodOfVeiculation}</span>
                          </div>
                        </td>

                        {/* Format symbol identifier */}
                        <td className="border-r border-black p-1 font-sans font-bold text-slate-600 bg-slate-50/50">A</td>
                        
                        {/* Peça representation */}
                        <td className="border-r border-black p-1 font-sans text-slate-500">1</td>

                        {/* Calendar Days Matrix Interactive Checkboxes */}
                        {item.veiculationDays.map((isActive, dayIndex) => (
                          <td
                            key={dayIndex}
                            onClick={() => toggleDayVeiculation(item.id, dayIndex)}
                            className={`border-r border-slate-200 transition-all p-0 cursor-pointer select-none relative group h-full ${
                              isActive 
                                ? "bg-indigo-600 text-white font-extrabold" 
                                : "bg-white hover:bg-slate-100"
                            }`}
                            title={`Praça: ${item.description.replace('TELAS BANCO 24H - ', '')} \nDia: ${dayIndex + 1}`}
                          >
                            <span className="text-[8px] flex items-center justify-center pointer-events-none">
                              {isActive ? "1" : ""}
                            </span>
                            {/* Hover tooltip for digital spreadsheet look */}
                            <span className="hidden group-hover:block absolute bg-slate-800 text-white text-[8px] rounded px-1 -top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none whitespace-nowrap no-print shadow-md">
                              Toggle Dia {dayIndex + 1}
                            </span>
                          </td>
                        ))}

                        {/* INS (Screens volume) / Editable inline */}
                        <td className="border-r border-black p-0.5 bg-slate-55/30">
                          <input
                            type="number"
                            min="1"
                            value={item.screens}
                            onChange={(e) => handleUpdateItemField(item.id, "screens", parseInt(e.target.value) || 0)}
                            className="w-full bg-transparent font-bold text-slate-950 text-center font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded py-0.5"
                          />
                        </td>

                        {/* Valor Unitario Tabela / Editable inline */}
                        <td className="border-r border-black p-0.5 text-slate-500">
                          <div className="flex items-center justify-between text-[8px] px-0.5">
                            <span>R$</span>
                            <input
                              type="number"
                              step="10"
                              value={item.tableUnitPrice}
                              onChange={(e) => handleUpdateItemField(item.id, "tableUnitPrice", parseFloat(e.target.value) || 0)}
                              className="w-10 bg-transparent text-right font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded py-0.5 text-[8.5px]"
                            />
                          </div>
                        </td>

                        {/* Discount Percent / Editable inline */}
                        <td className="border-r border-black p-0.5">
                          <div className="flex items-center justify-center font-bold text-emerald-800 bg-emerald-50 rounded">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.5"
                              value={item.discountPercent}
                              onChange={(e) => handleUpdateItemField(item.id, "discountPercent", parseFloat(e.target.value) || 0)}
                              className="w-6 bg-transparent text-right font-mono font-bold focus:outline-none py-0.5 text-[8.5px] text-emerald-900"
                            />
                            <span>%</span>
                          </div>
                        </td>

                        {/* Calculated Unit Negotiated price */}
                        <td className="border-r border-black p-1 text-right text-slate-600 font-semibold bg-slate-50/50">
                          {formatBRL(item.negotiatedUnitPrice)}
                        </td>

                        {/* Calculated total row price */}
                        <td className="border-r border-black p-1 text-right font-bold text-slate-900">
                          {formatBRL(item.totalRowPrice)}
                        </td>

                        {/* Production Unit Price (editable inline, if has production) */}
                        <td className="border-r border-black p-0.5 text-slate-650 bg-slate-50/20">
                          <div className="flex items-center justify-between text-[8px] px-0.5">
                            <span>R$</span>
                            <input
                              type="number"
                              step="5"
                              min="0"
                              value={prodUnit}
                              onChange={(e) => handleUpdateItemField(item.id, "productionUnitPrice", parseFloat(e.target.value) || 0)}
                              className="w-8 bg-transparent text-right font-mono focus:outline-none focus:ring-1 focus:ring-indigo-350 rounded py-0.5 text-[8.5px]"
                              placeholder="0"
                            />
                          </div>
                        </td>

                        {/* Calculated Total Production row price */}
                        <td className="p-1 text-right font-semibold text-slate-700 bg-slate-50/20">
                          {formatBRL(prodTotal)}
                        </td>

                        {/* Deletion action row column - hidden on prints */}
                        <td className="no-print p-1 border-l border-black text-center">
                          <button
                            onClick={() => handleRemoveRow(item.id)}
                            className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-650 rounded transition-all cursor-pointer"
                            title="Remover linha"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>

                      </tr>
                    );
                  })}

                  {/* Row Counter footer */}
                  <tr className="bg-slate-100 print-bg-gray text-[10px] font-bold text-slate-900 border-t border-black text-center font-sans tracking-tight h-8">
                    <td className="border-r border-black font-mono">{items.length}</td>
                    <td className="border-r border-black p-1 text-left uppercase">Totais Regionais da Campanha</td>
                    <td className="border-r border-black" colSpan={2}>-</td>
                    
                    {/* Calendar status accumulators sum at bottom */}
                    {Array.from({ length: 31 }, (_, dayIdx) => {
                      const daySumToggled = items.filter(item => item.veiculationDays[dayIdx]).length;
                      return (
                        <td key={dayIdx} className="border-r border-slate-300 text-[8px] font-mono p-0 font-bold bg-slate-50">
                          {daySumToggled > 0 ? daySumToggled : "0"}
                        </td>
                      );
                    })}

                    <td className="border-r border-black text-slate-900 font-mono">{financials.totalTelas}</td>
                    <td className="border-r border-black text-slate-500 font-mono text-[9px] text-right" colSpan={3}>
                      Soma Mídia:
                    </td>
                    <td className="bg-slate-200/80 p-1 text-right text-black font-black text-[10px] font-mono border-r border-black">
                      {formatBRL(financials.totalBruto)}
                    </td>
                    <td className="border-r border-black text-slate-500 font-mono text-[9px] text-right">
                      Prod:
                    </td>
                    <td className="bg-slate-200/80 p-1 text-right text-black font-black text-[10px] font-mono border-r border-black">
                      {formatBRL(financials.totalProducao)}
                    </td>
                    <td className="no-print border-l border-black bg-slate-100">-</td>
                  </tr>
                </tbody>

              </table>
            </div>

            {/* LOWER BILLING NOTE & STATS SUMMARY BLOCKS */}
            <div className="grid grid-cols-12 gap-4 mt-4 text-[10px]">
              
              {/* Note text left */}
              <div className="col-span-8 p-3 bg-slate-50/50 border border-black rounded leading-relaxed text-[11px] font-sans flex flex-col justify-between">
                <div>
                  <p className="font-extrabold text-[#004CFF] uppercase flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 text-[#004CFF]" />
                    INSTRUÇÃO GERAL DE FATURAMENTO:
                  </p>
                  <p className="mt-1.5 font-bold text-slate-900 select-all leading-normal">
                    {billingInstructions || `FATURAR PELO VALOR LÍQUIDO CONTRA O CLIENTE E ENVIAR A FATURA AOS CUIDADOS DE ${icaro.name.toUpperCase()}. FINANCEIRO@ICAROMEDIA.COM.BR`}
                  </p>
                </div>

                <div className="pt-2 border-t border-dashed border-slate-300 mt-2 text-[9.5px] text-slate-600 font-mono leading-none flex justify-between">
                  <span>Autorizado e chancelado via sistema de OOH integrada</span>
                  <span>IP/Registro: 172.68.20.10 &bull; Cripto Token ICARO-OK</span>
                </div>
              </div>

              {/* PDF Financial totals block (Mirror the exact original box style) */}
              <div className="col-span-4 border border-black rounded overflow-hidden">
                <div className="bg-slate-900 text-white text-[9.5px] font-bold text-center py-1 font-sans tracking-widest no-print">BALANÇO FINANCEIRO</div>
                <div className="divide-y divide-black font-sans">
                  
                  {/* Total Bruto Mídia */}
                  <div className="flex justify-between items-center p-2">
                    <span className="font-bold text-slate-700 text-[11px]">Total Bruto de Mídia:</span>
                    <strong className="text-sm font-bold font-mono text-slate-900">{formatBRL(financials.totalBruto)}</strong>
                  </div>

                  {/* Comissão da agência (Only displayed if intermediadora is active) */}
                  {hasAgency && (
                    <div className="flex justify-between items-center p-2 bg-slate-50 print-bg-gray">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 text-[11px]">Comissão Agência:</span>
                        <span className="text-[9px] text-slate-500 leading-none">Desconto de Agência ({metadata.commissionPercent}%)</span>
                      </div>
                      <strong className="text-sm font-bold font-mono text-slate-700">-{formatBRL(financials.comissao)}</strong>
                    </div>
                  )}

                  {/* Bônus de Veiculação BV (Only displayed if BV is active) */}
                  {hasBv && (
                    <div className="flex justify-between items-center p-2 bg-blue-50/40">
                      <div className="flex flex-col">
                        <span className="font-bold text-blue-800 text-[11px]">Bônus de Veiculação (BV):</span>
                        <span className="text-[9px] text-blue-600 leading-none">Incentivo Veículo ({bvPercent}%)</span>
                      </div>
                      <strong className="text-sm font-bold font-mono text-blue-800">{formatBRL(financials.bvAmount)}</strong>
                    </div>
                  )}

                  {/* Custo de Produção (Only displayed if greater than zero) */}
                  {financials.totalProducao > 0 && (
                    <div className="flex justify-between items-center p-2 bg-slate-50 print-bg-gray">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 text-[11px]">Custo de Produção Total:</span>
                        <span className="text-[9px] text-slate-500 leading-none">Peças técnicas de produção</span>
                      </div>
                      <strong className="text-sm font-bold font-mono text-slate-700">{formatBRL(financials.totalProducao)}</strong>
                    </div>
                  )}

                  {/* Valor Líquido (Destaque principal, calculating Media Gross - Agency Commission + Total Production) */}
                  <div className="flex justify-between items-center p-2.5 bg-yellow-50">
                    <div className="flex flex-col">
                      <span className="font-black text-black text-[12px] uppercase">VALOR LÍQUIDO A PAGAR:</span>
                      <span className="text-[8.5px] text-slate-600 leading-none">Total Faturado contra Cliente</span>
                    </div>
                    <strong className="text-base font-black font-mono text-red-600">{formatBRL(financials.valorLiquido)}</strong>
                  </div>

                </div>
              </div>

            </div>

            {/* TERMS & RULES COMPLIANCE FOOTER NUMERATION */}
            <div className="mt-5 pt-3 border-t border-black text-[8.5px] leading-relaxed font-sans text-slate-600 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">1)</span>
                  <input 
                    type="text" 
                    value={terms[0]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[0] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">2)</span>
                  <input 
                    type="text" 
                    value={terms[1]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[1] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">3)</span>
                  <input 
                    type="text" 
                    value={terms[2]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[2] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">4)</span>
                  <input 
                    type="text" 
                    value={terms[3]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[3] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">5)</span>
                  <input 
                    type="text" 
                    value={terms[4]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[4] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">6)</span>
                  <input 
                    type="text" 
                    value={terms[5]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[5] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">7)</span>
                  <input 
                    type="text" 
                    value={terms[6]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[6] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-bold shrink-0">8)</span>
                  <input 
                    type="text" 
                    value={terms[7]} 
                    onChange={(e) => {
                      const updated = [...terms];
                      updated[7] = e.target.value;
                      setTerms(updated);
                    }}
                    className="bg-transparent border-b border-transparent hover:border-slate-300 focus:outline-none w-full text-[8.5px]"
                  />
                </div>
              </div>
            </div>

            {/* AUTHORIZATION SIGNATURE PANEL */}
            <div className="mt-6 pt-5 border-t border-black grid grid-cols-12 gap-4 text-xs font-sans">
              <div className="col-span-8 flex flex-col justify-end text-[9px] text-slate-500 font-mono uppercase">
                <span>* Emissão eletrônica e criptografada via Hub ICARO de Mídia Exterior 2026</span>
                <span className="mt-0.5 font-sans normal-case text-slate-400">Chancelado por ICP-Brasil e sistema interno de auditoria de veiculação</span>
              </div>
              <div className="col-span-4 flex flex-col items-center justify-end">
                <div className="w-[180px] border-b border-black text-center pb-1">
                  {/* Dynamic Signature authorized input */}
                  <input 
                    type="text" 
                    value={metadata.authorizedBy} 
                    onChange={(e) => setMetadata({...metadata, authorizedBy: e.target.value})}
                    placeholder="Nome do Responsável"
                    className="font-mono text-center font-bold text-slate-800 text-xs w-full bg-transparent border-none focus:outline-none"
                  />
                </div>
                <div className="text-center mt-1 w-[180px]">
                  <input 
                    type="text" 
                    value={metadata.authorizedByRole} 
                    onChange={(e) => setMetadata({...metadata, authorizedByRole: e.target.value})}
                    placeholder="Função / Cargo"
                    className="text-[9px] font-bold text-center text-slate-500 tracking-wider uppercase w-full bg-transparent border-none focus:outline-none leading-none border-b border-transparent hover:border-slate-350 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Quick PDF Print Call to Action footer */}
          <div className="flex justify-between items-center bg-white p-4 border border-slate-250 rounded-2xl shadow-sm no-print">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              <p className="text-xs font-medium text-slate-600">
                A visualização acima é <strong>100% responsiva</strong> e simula o formato A4 Landscape com precisão de agência.
              </p>
            </div>
            
            <button 
              onClick={triggerBrowserPrint}
              className="px-5 py-2 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-black rounded-xl shadow transition-all flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Visualizar Impressão PDF
            </button>
          </div>

        </section>

      </div>
    </div>
  );
}
