// @ts-check
const OLD_POSTS = {
  cdo_install: 'cdo-install',
  imdlib_update_real: 'imdlib-update-real',
  climate_indices_imdlib: 'climate-indices-imdlib',
};

const OLD_PUBLICATIONS = {
  article: {
    joh_2022: 'nandi2022integrated',
    h20_2020: 'nandi2020comparative',
    espr_2022: 'nandi2023heatwave',
    gc_2022: 'nandi2022imerg',
    ewra_2017: 'nandi2017distributed',
    wrm_2020: 'nandi2020spatiotemporal',
  },
  book: {
    cciwr_2021: 'nandi2021multiobjective',
    wmwg_2021: 'nandi2020macroscale',
    picsnc_2021: 'nandi2021vic',
    rfict_2018: 'swain2018arima',
  },
  misc: {
    igarss_2017: 'swain2017spi',
    i2ct_2017: 'swain2017regression',
  },
};

const OLD_TAGS = {
  climate: 'climate',
  tool: 'tool',
  softwares: 'software',
  installation: 'installation',
  cdo: 'cdo',
  hydrology: 'hydrology',
  imd: 'imd',
  github: 'github',
  pypi: 'pypi',
  conda: 'conda',
  imdlib: 'imdlib',
};
const OLD_CATEGORIES = { softwares: 'software', climate: 'climate', hydrology: 'hydrology', pypi: 'pypi' };

/** @type {Record<string, string>} */
export const redirects = {
  '/en': '/',
  '/en/about': '/',
  '/en/posts': '/blog/',
  '/en/archive': '/blog/',
  '/en/softwares': '/software/',
  '/en/softwares/imdlib': '/software/imdlib/',
  '/softwares': '/software/',
  '/softwares/imdlib': '/software/imdlib/',
  '/posts': '/blog/',
  '/en/publication': '/publications/',
  '/en/presentation': '/',
  '/en/private': '/',
  '/en/tags': '/tags/',
  '/en/categories': '/tags/',
  '/en/series': '/blog/',
  ...Object.fromEntries(Object.entries(OLD_POSTS).map(([old, slug]) => [`/en/posts/${old}`, `/blog/${slug}/`])),
  ...Object.fromEntries(
    Object.entries(OLD_PUBLICATIONS).flatMap(([type, map]) => [
      [`/en/publication/${type}`, '/publications/'],
      ...Object.entries(map).map(([folder, key]) => [`/en/publication/${type}/${folder}`, `/publications/${key}/`]),
    ]),
  ),
  ...Object.fromEntries(Object.entries(OLD_TAGS).map(([old, tag]) => [`/en/tags/${old}`, `/tags/${tag}/`])),
  ...Object.fromEntries(Object.entries(OLD_CATEGORIES).map(([old, tag]) => [`/en/categories/${old}`, `/tags/${tag}/`])),
};
