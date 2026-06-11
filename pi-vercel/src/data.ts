export interface Insertion {
  id: number;
  city: string;
  region: 'Sudeste' | 'Nordeste' | 'Norte' | 'Centro-Oeste';
  screens: number;
  tablePrice: number;
  discountPercent: number; // e.g. 70 means 70%
  negotiatedPrice: number;
  period: string;
}

export interface Enterprise {
  name: string;
  corporateName: string;
  cnpj: string;
  address: string;
  cep: string;
  ie?: string;
  im?: string;
}

export const CLIENTE: Enterprise = {
  name: "ROSA SELVAGEM",
  corporateName: "IMPERIO COMERCIO EXPRESS LTDA",
  cnpj: "45.127.983/0001-60",
  address: "ROD BR CENTO E UM, 550 - KM 70 GALPAO R.AGOSTINHO BARBALHO ANEXO N 720 - Curado - Recife - PE",
  cep: "50.790-640"
};

export const AGENCIA: Enterprise = {
  name: "AGÊNCIA DE EXEMPLO",
  corporateName: "AGÊNCIA PARCEIROS PUBLICIDADE S.A.",
  cnpj: "12.345.678/0001-90",
  ie: "Isento",
  im: "5.432.109-8",
  address: "Av. Paulista, 1000 - CJ 101 - Bela Vista - São Paulo - SP",
  cep: "01310-100",
};

export const PI_METADATA = {
  id: "0000001",
  type: "NORMAL",
  periodOfInsertion: "JUNHO",
  dueDate: "20/08/2024",
  issueDate: "04/06/2024",
  authorizedBy: "JORGE LOPES",
  authorizedByRole: "DIRETOR OPERACIONAL",
  product: "ROSA SELVAGEM",
  campaign: "ROSA SELVAGEM",
  commissionPercent: 20
};

export const INSERTIONS: Insertion[] = [
  {
    id: 1,
    city: "Rio de Janeiro",
    region: "Sudeste",
    screens: 278,
    tablePrice: 136220.00,
    discountPercent: 70.0,
    negotiatedPrice: 40866.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 2,
    city: "São Paulo",
    region: "Sudeste",
    screens: 567,
    tablePrice: 277830.00,
    discountPercent: 70.0,
    negotiatedPrice: 83349.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 3,
    city: "Belo Horizonte",
    region: "Sudeste",
    screens: 193,
    tablePrice: 94570.00,
    discountPercent: 70.0,
    negotiatedPrice: 28371.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 4,
    city: "Recife",
    region: "Nordeste",
    screens: 27,
    tablePrice: 13230.00,
    discountPercent: 70.0,
    negotiatedPrice: 3969.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 5,
    city: "João Pessoa",
    region: "Nordeste",
    screens: 31,
    tablePrice: 15190.00,
    discountPercent: 70.0,
    negotiatedPrice: 4557.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 6,
    city: "Fortaleza",
    region: "Nordeste",
    screens: 108,
    tablePrice: 52920.00,
    discountPercent: 70.0,
    negotiatedPrice: 15876.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 7,
    city: "Salvador",
    region: "Nordeste",
    screens: 118,
    tablePrice: 57820.00,
    discountPercent: 70.0,
    negotiatedPrice: 17346.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 8,
    city: "São Luis",
    region: "Nordeste",
    screens: 47,
    tablePrice: 23030.00,
    discountPercent: 70.0,
    negotiatedPrice: 6909.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 9,
    city: "Manaus",
    region: "Norte",
    screens: 46,
    tablePrice: 22540.00,
    discountPercent: 70.0,
    negotiatedPrice: 6762.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 10,
    city: "Goiânia",
    region: "Centro-Oeste",
    screens: 51,
    tablePrice: 24990.00,
    discountPercent: 70.0,
    negotiatedPrice: 7497.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 11,
    city: "Belém",
    region: "Norte",
    screens: 57,
    tablePrice: 27930.00,
    discountPercent: 70.0,
    negotiatedPrice: 8379.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 12,
    city: "Natal",
    region: "Nordeste",
    screens: 44,
    tablePrice: 21560.00,
    discountPercent: 70.0,
    negotiatedPrice: 6468.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  },
  {
    id: 13,
    city: "Maceió",
    region: "Nordeste",
    screens: 33,
    tablePrice: 16170.00,
    discountPercent: 70.0,
    negotiatedPrice: 4851.00,
    period: "1 SEMANA PAGA + 1 SEMANA BONIFICADA"
  }
];

export const RULES = [
  "Leia atentamente todos os campos deste PI e veicule apenas se todos os dados de faturamento, mídia, período e valores estiverem de acordo. Notas fiscais, faturas e boletos com informações divergentes não serão aceitos.",
  "Faturar contra o cliente, especificando na nota fiscal o número deste PI, o valor bruto, o valor líquido, o imposto municipal correspondente e o descritivo de praça de mídia executada.",
  "Notas fiscais e boletos de faturamento deverão ser encaminhados unicamente por canal digital para faturamento@icaromedia.com.br.",
  "Enviar imediatamente após o período de início de exibição os comprovantes digitais de veiculação (checking de fotos, clipagem ou relatórios) por e-mail para opec@icaromedia.com.br.",
  "O faturamento deverá estar rigorosamente de acordo com os valores líquidos acordados neste PI, caso contrário, o documento fiscal será devolvido automaticamente.",
  "Não aceitamos em nenhuma hipótese que nossos títulos e faturas corporativas sejam descontados, caucionados ou negociados junto a factorings ou intermediários financeiros.",
  "Endereço para correspondência administrativa: Av Dr. Chucri Zaidan, 1550 - CJ 2117 - Vila Cordeiro - São Paulo/SP - CEP: 04583-110.",
  "ICARO MEDIA GROUP não se responsabiliza por qualquer cobrança adicional ou veiculação executada sem a correspondente autorização expressa em sistema corporativo."
];
