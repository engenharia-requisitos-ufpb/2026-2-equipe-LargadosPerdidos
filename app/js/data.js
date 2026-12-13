/* Dados de demonstração. As datas são relativas ao dia em que o protótipo é aberto,
   para que os prazos (RF16/RF17) sempre façam sentido na demonstração. */
(function (LP) {
  const DAY = 86400000;

  function daysAgo(n, hour) {
    const d = new Date();
    d.setHours(hour == null ? 10 : hour, 15, 0, 0);
    return new Date(d.getTime() - n * DAY).toISOString();
  }

  LP.DAY = DAY;
  LP.daysAgo = daysAgo;

  LP.CATEGORIAS = [
    { id: 'eletronicos', nome: 'Eletrônicos', cor: '#DDEBFF', tinta: '#2D5FA8' },
    { id: 'documentos', nome: 'Documentos', cor: '#FFF1D6', tinta: '#9A6512' },
    { id: 'roupas', nome: 'Roupas', cor: '#F6E3F3', tinta: '#8A3A80' },
    { id: 'garrafas', nome: 'Garrafas', cor: '#DDF4F1', tinta: '#1E7A70' },
    { id: 'material', nome: 'Material escolar', cor: '#E8F7D6', tinta: '#3C7A1E' },
    { id: 'outros', nome: 'Outros', cor: '#ECEFEA', tinta: '#4F5E53' }
  ];

  LP.CAT_PALETA = [
    { cor: '#DDEBFF', tinta: '#2D5FA8' },
    { cor: '#FFF1D6', tinta: '#9A6512' },
    { cor: '#F6E3F3', tinta: '#8A3A80' },
    { cor: '#DDF4F1', tinta: '#1E7A70' },
    { cor: '#E8F7D6', tinta: '#3C7A1E' },
    { cor: '#E5E7FF', tinta: '#3B429F' },
    { cor: '#FFE4E6', tinta: '#A62C46' }
  ];

  LP.LOCAIS_GRUPOS = [
    {
      grupo: 'Subsolo',
      locais: ['SB01', 'SB02 (CA)', 'Hall Subsolo (Ping-Pong)']
    },
    {
      grupo: 'Térreo',
      locais: ['Biblioteca', 'CI T06', 'CI T07', 'Aquário', 'Hall do CI', 'CI T03 (Auditório)']
    },
    {
      grupo: '1º andar',
      locais: [
        'CI 101', 'CI 102', 'CI 103', 'CI 104',
        'CI 105', 'CI 106', 'CI 107', 'CI 108'
      ]
    },
    {
      grupo: '2º andar',
      locais: ['2º andar']
    },
    {
      grupo: '3º andar',
      locais: ['CI 304', 'CI 306', 'CI 307', 'CI 308', 'CI 310']
    },
    {
      grupo: 'Áreas comuns e outros',
      locais: ['Escada', 'Área externa', 'Outro local']
    }
  ];

  LP.LOCAIS = LP.LOCAIS_GRUPOS.reduce(function (acc, g) {
    return acc.concat(g.locais);
  }, []);

  LP.CONFIG_PADRAO = {
    prazoDias: 90,
    horario: 'Segunda a sexta, 8h às 12h e 14h às 18h',
    localRetirada: 'Secretaria do CI, 1º andar',
    criterios: [
      'Documento com foto',
      'Nome marcado no item',
      'Descreveu um detalhe único',
      'Desbloqueou o aparelho'
    ],
    destinatarios: [],
    categorias: JSON.parse(JSON.stringify(LP.CATEGORIAS)),
    ultimaVerificacao: null
  };
})(window.LP);
