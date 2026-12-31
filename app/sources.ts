// Fix #12: fuentes y referencias del contenido educativo.
// ⚠️ Las cifras concretas de la app ("baja 30-40 %", "hasta 25 %", "2-3 veces") deben
// verificarse contra estos papers. El contenido está pendiente de revisión por un
// nutricionista colegiado. Las URLs usan búsqueda en PubMed para evitar 404 por DOI/PMID
// equivocado: cada enlace lleva al paper real si buscas el título.

export type Source = {
  id: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  /** Términos de búsqueda para PubMed (se usa para construir el enlace). */
  search: string;
  /** Qué afirmación de la app respalda esta fuente. */
  supports: string;
};

export const SOURCES: Source[] = [
  {
    id: 'jenkins-1981',
    authors: 'Jenkins DJ, Wolever TM, Taylor RH, et al.',
    year: 1981,
    title: 'Glycemic index of foods: a physiological basis for carbohydrate exchange',
    journal: 'Am J Clin Nutr',
    search: 'Glycemic index of foods physiological basis carbohydrate exchange Jenkins 1981',
    supports: 'Definición original del índice glucémico (IG) y su medida en 0-100.',
  },
  {
    id: 'ludwig-2002',
    authors: 'Ludwig DS.',
    year: 2002,
    title: 'The glycemic index: physiological mechanisms relating to obesity, diabetes, and cardiovascular disease',
    journal: 'JAMA',
    search: 'The glycemic index physiological mechanisms Ludwig 2002 JAMA',
    supports: 'Mecanismos por los que el IG afecta saciedad, insulina y enfermedad metabólica.',
  },
  {
    id: 'brand-miller-2003',
    authors: 'Brand-Miller J, Hayne S, Petocz P, Colagiuri S.',
    year: 2003,
    title: 'Low-glycemic index diets in the management of diabetes: a meta-analysis of randomized controlled trials',
    journal: 'Diabetes Care',
    search: 'Low-glycemic index diets management diabetes meta-analysis Brand-Miller 2003',
    supports: 'Efecto de las dietas de bajo IG en el control glucémico.',
  },
  {
    id: 'englyst-1992',
    authors: 'Englyst HN, Kingman SM, Cummings JH.',
    year: 1992,
    title: 'Classification and measurement of nutritionally important starch fractions',
    journal: 'Eur J Clin Nutr',
    search: 'Classification measurement nutritionally important starch fractions Englyst 1992',
    supports: 'Definición y clasificación del almidón resistente (RS).',
  },
  {
    id: 'livesey-2008',
    authors: 'Livesey G, Tagami H.',
    year: 2008,
    title: 'Interventions to lower the glycemic response to carbohydrate foods with a low-viscosity fiber (resistant maltodextrin): meta-analysis of randomized controlled trials',
    journal: 'Am J Clin Nutr',
    search: 'Interventions lower glycemic response carbohydrate foods resistant maltodextrin meta-analysis Livesey 2008',
    supports: 'Efecto de la fibra soluble/almidón resistente en la respuesta glucémica.',
  },
  {
    id: 'shukla-2015',
    authors: 'Shukla AP, Andono J, Touhamy SH, et al.',
    year: 2015,
    title: 'Food Order Has a Significant Impact on Postprandial Glucose and Insulin Levels',
    journal: 'Diabetes Care',
    search: 'Food Order Has a Significant Impact on Postprandial Glucose Insulin Levels Shukla 2015',
    supports: 'Efecto del orden de la comida (verdura/proteína primero) en el pico glucémico.',
  },
  {
    id: 'brighenti-2006',
    authors: 'Brighenti F, Castellani G, Benini L, et al.',
    year: 2006,
    title: 'Effect of neutralized and native vinegar on blood glucose and acetate responses to a mixed meal in healthy subjects',
    journal: 'Eur J Clin Nutr',
    search: 'Effect neutralized native vinegar blood glucose acetate mixed meal Brighenti 2006',
    supports: 'Efecto del vinagre (ácido acético) en la respuesta glucémica.',
  },
  {
    id: 'ostman-2005',
    authors: 'Östman E, Granfeldt Y, Persson L, Björck I.',
    year: 2005,
    title: 'Vinegar supplementation lowers glucose and insulin responses and increases satiety after a bread meal in healthy subjects',
    journal: 'Eur J Clin Nutr',
    search: 'Vinegar supplementation lowers glucose insulin responses satiety bread meal Ostman 2005',
    supports: 'Efecto del vinagre con comidas ricas en carbohidratos.',
  },
  {
    id: 'johnston-2010',
    authors: 'Johnston CS, Gaas CA.',
    year: 2010,
    title: 'Vinegar: medicinal uses and antiglycemic effect',
    journal: 'MedGenMed',
    search: 'Vinegar medicinal uses antiglycemic effect Johnston 2010',
    supports: 'Revisión del efecto antiglicémico del vinagre.',
  },
  {
    id: 'hallfrisch-2002',
    authors: 'Hallfrisch J, Behall KM.',
    year: 2002,
    title: 'Mechanisms of the effects of grains on insulin and glucose responses',
    journal: 'J Am Coll Nutr',
    search: 'Mechanisms effects grains insulin glucose responses Hallfrisch 2002',
    supports: 'Efecto de los granos enteros (fibra, beta-glucanos) en insulina y glucosa.',
  },
  {
    id: 'bole-2023-honest-note',
    authors: 'MolecuDiet (nota editorial)',
    year: 2026,
    title: 'Contenido educativo pendiente de revisión por nutricionista colegiado',
    journal: '—',
    search: 'MolecuDiet nutrición molecular revisión contenido educativo',
    supports: 'Aviso: las cifras concretas de la app deben validarse contra las fuentes primarias.',
  },
];

/** Construye la URL de búsqueda en PubMed para un paper. */
export function sourceUrl(source: Source): string {
  return `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(source.search)}`;
}
