
import { DatabaseFood } from '../types';

/**
 * CALORIX - NUTRI-INTELLIGENCE MATRIX
 * 
 * ESTRATÉGIA DE CRESCIMENTO E MANUTENÇÃO:
 * 1. Crowdsourcing Curado: Usuários sugerem novos itens; passam por quarentena até 50 validações.
 * 2. Integração GTIN: Sincronização com APIs de varejo para rótulos industriais.
 * 3. Ajuste Geo-Regional: Priorização de termos regionais (ex: Macaxeira vs Aipim) via GPS.
 * 4. Ciclo Científico: Atualização compulsória anual baseada nas novas versões TACO/TBCA.
 * 
 * BOAS PRÁTICAS:
 * - Prioridade absoluta para TACO em alimentos in natura brasileiros.
 * - Proibição de cadastro sem estado de preparo (Cru vs Cozido).
 * - Margem de segurança de 3g de lipídios em itens "Grelhados" para prever óleo residual.
 */

export const brazilianFoodDatabase: DatabaseFood[] = [
  {
    id: 'BR-001',
    namePopular: 'Arroz Branco Cozido',
    nameScientific: 'Oryza sativa L.',
    category: 'Cereais e derivados',
    prepMethod: 'cozido',
    source: 'TACO',
    kcal100g: 128,
    carb100g: 28.1,
    prot100g: 2.5,
    fat100g: 0.2,
    fiber100g: 1.6,
    sodium100g: 1,
    householdMeasures: [
      { unit: 'colher_sopa', grams: 25, label: '1 colher de sopa (25g)' },
      { unit: 'escumadeira', grams: 120, label: '1 escumadeira cheia (120g)' },
      { unit: 'copo_americano', grams: 150, label: '1 copo americano (150g)' }
    ],
    visualTags: ['branco', 'grãos', 'alongado', 'fosco', 'solto'],
    synonyms: ['Arrozinho', 'Arroz de todo dia', 'Arroz comum']
  },
  {
    id: 'BR-052',
    namePopular: 'Feijão Carioca Cozido',
    nameScientific: 'Phaseolus vulgaris L.',
    category: 'Leguminosas e derivados',
    prepMethod: 'cozido',
    source: 'TBCA',
    kcal100g: 76,
    carb100g: 13.6,
    prot100g: 4.8,
    fat100g: 0.5,
    fiber100g: 8.5,
    sodium100g: 2,
    householdMeasures: [
      { unit: 'concha_media', grams: 86, label: '1 concha média (86g)' },
      { unit: 'colher_sopa', grams: 20, label: '1 colher de sopa (20g)' }
    ],
    visualTags: ['bege', 'marrom', 'líquido', 'grãos', 'oval', 'caldo'],
    synonyms: ['Feijãozinho', 'Feijão comum']
  },
  {
    id: 'BR-104',
    namePopular: 'Peito de Frango Grelhado',
    nameScientific: 'Gallus gallus',
    category: 'Carnes e derivados',
    prepMethod: 'grelhado',
    source: 'TACO',
    kcal100g: 159,
    carb100g: 0,
    prot100g: 32.0,
    fat100g: 2.5,
    fiber100g: 0,
    sodium100g: 50,
    householdMeasures: [
      { unit: 'file_medio', grams: 100, label: '1 filé médio (100g)' },
      { unit: 'unidade_pequena', grams: 50, label: '1 filé pequeno (50g)' }
    ],
    visualTags: ['branco', 'fibroso', 'marcas de grelha', 'sólido', 'opaco'],
    synonyms: ['Franguinho', 'Filé de frango', 'Peito de frango']
  },
  {
    id: 'BR-200',
    namePopular: 'Banana Prata',
    nameScientific: 'Musa sapientum',
    category: 'Frutas e derivados',
    prepMethod: 'cru',
    source: 'TACO',
    kcal100g: 89,
    carb100g: 22.8,
    prot100g: 1.3,
    fat100g: 0.3,
    fiber100g: 2.0,
    sodium100g: 0,
    householdMeasures: [
      { unit: 'unidade_media', grams: 70, label: '1 unidade média (70g)' },
      { unit: 'unidade_grande', grams: 100, label: '1 unidade grande (100g)' }
    ],
    visualTags: ['amarelo', 'curvado', 'sólido', 'casca'],
    synonyms: ['Banana', 'Prata']
  },
  {
    id: 'BR-310',
    namePopular: 'Ovo de Galinha Cozido',
    nameScientific: 'Gallus gallus',
    category: 'Ovos e derivados',
    prepMethod: 'cozido',
    source: 'TACO',
    kcal100g: 143,
    carb100g: 0.6,
    prot100g: 13.0,
    fat100g: 9.5,
    fiber100g: 0,
    sodium100g: 124,
    householdMeasures: [
      { unit: 'unidade', grams: 50, label: '1 unidade média (50g)' }
    ],
    visualTags: ['branco', 'amarelo', 'oval', 'sólido'],
    synonyms: ['Ovo cozido', 'Ovinho']
  },
  {
    id: 'BR-405',
    namePopular: 'Tapioca Goma',
    nameScientific: 'Manihot esculenta Crantz',
    category: 'Tubérculos e derivados',
    prepMethod: 'cru',
    source: 'TBCA',
    kcal100g: 245,
    carb100g: 60.5,
    prot100g: 0.3,
    fat100g: 0.1,
    fiber100g: 0.5,
    sodium100g: 2,
    householdMeasures: [
      { unit: 'colher_sopa', grams: 20, label: '1 colher de sopa (20g)' },
      { unit: 'unidade_pronta', grams: 100, label: '1 beiju médio (100g)' }
    ],
    visualTags: ['branco', 'pó', 'granulado'],
    synonyms: ['Goma de mandioca', 'Polvilho']
  }
];
