/**
 * Built-in product catalog (stored in CODE, not in the database).
 *
 * Why: ~175 products used to mean ~175 database documents. Keeping them here
 * costs zero database space and no extra queries. Only the CHANGES an admin
 * makes (edit / hide / remove) are stored in the database — see
 * models/CatalogOverride.ts and lib/accessory-catalog.ts.
 *
 * No stock / quantity is tracked for these products.
 *
 * To add a product permanently, add a row to the right section below:
 *   [item number, 'name', price]
 * The item number must be unique (it becomes the product id: `cat-<number>`).
 * Never reuse or renumber an existing row, or admin edits saved for it will
 * attach to the wrong product.
 */

export type CatalogSection =
  | 'batteries'
  | 'chargers'
  | 'cables'
  | 'keyboards'
  | 'monitors'
  | 'bags'

export type CatalogRow = readonly [code: number, name: string, price: number]

const BATTERIES: CatalogRow[] = [
  [523, 'battery hp 15', 700],
  [392, 'battery dell 3340', 500],
  [453, 'battery dell 3510', 800],
  [126, 'battery dell 3521', 650],
  [128, 'battery dell 5010', 550],
  [134, 'battery dell 5520', 1500],
  [528, 'battery dell 5530', 1400],
  [451, 'battery dell 5550', 650],
  [142, 'battery dell 5558', 800],
  [450, 'battery dell 5567', 750],
  [376, 'battery dell 5580', 750],
  [527, 'battery dell 7480', 750],
  [454, 'battery dell 7520', 1300],
  [524, 'battery dell 7530', 1300],
  [343, 'battery dell e5440', 700],
  [318, 'battery dell e5570', 750],
  [141, 'battery dell e6400', 550],
  [125, 'battery dell e6420', 700],
  [452, 'battery dell m6600', 750],
  [274, 'battery hp 840 g1', 650],
  [375, 'battery hp jc04', 550],
  [374, 'battery hp 450 g1', 550],
  [359, 'battery hp 450 g3.ri04', 550],
  [130, 'battery hp 4530s', 500],
  [446, 'battery hp 455 g4', 700],
  [525, 'battery hp 455 g6', 700],
  [140, 'battery hp 645 g1', 550],
  [127, 'battery hp 6460p', 600],
  [122, 'battery hp 650 g2', 800],
  [447, 'battery hp 650 g4', 800],
  [123, 'battery hp 745 g3', 650],
  [90, 'battery hp 8440p', 251],
  [448, 'battery hp 850 g5', 700],
  [131, 'battery hp 8540p', 300],
  [132, 'battery hp 8560w', 850],
  [449, 'battery hp dv 1000', 600],
  [133, 'battery hp g62', 550],
  [272, 'battery hp hs04', 550],
  [271, 'battery hp la04', 550],
  [270, 'battery hp oa04', 550],
  [352, 'battery hp vi04', 550],
  [129, 'battery hp zbook g2', 650],
  [381, 'battery hp zbook g3', 750],
  [743, 'battery hp zbook g3 17', 1200],
  [526, 'battery hp zbook g3 st', 1400],
  [456, 'battery lenovo 100', 750],
  [460, 'battery lenovo 310', 800],
  [461, 'battery lenovo 320', 850],
  [459, 'battery lenovo 5 15-itl new', 1000],
  [723, 'battery lenovo 520', 1000],
  [458, 'battery lenovo e480', 750],
  [135, 'battery lenovo g400s', 337],
  [529, 'battery lenovo g50-70', 650],
  [744, 'battery lenovo g580', 600],
  [457, 'battery lenovo p50', 850],
  [349, 'battery lenovo z51-70', 750],
  [455, 'battery toshiba c55', 650],
  [121, 'battery toshiba c660', 550],
  [124, 'battery toshiba c850', 550],
  [815, 'battery zbook g3 used', 500],
  [816, 'battery zbook g5 ST used', 600],
  [625, 'convert dell battery 5570', 150],
]

const CHARGERS: CatalogRow[] = [
  [462, 'charge dell type c', 600],
  [368, 'charge hp type c', 600],
  [463, 'charge lenovo green', 250],
  [96, 'charge acer', 250],
  [291, 'charge dell 130 new or', 650],
  [215, 'charge dell 130 or', 350],
  [145, 'charge dell 180 or', 450],
  [507, 'charge dell 240 or', 600],
  [508, 'charge dell 65 or', 250],
  [177, 'ش charge dell 65 or', 250],
  [93, 'charge dell 90', 250],
  [509, 'charge dell 90 or', 250],
  [506, 'ش charge dell 90 or', 300],
  [95, 'charge dell new', 250],
  [511, 'charge dell type c 130 or', 750],
  [510, 'charge dell type c 65 or', 550],
  [517, 'charge hp 120 envy or', 450],
  [514, 'charge hp 120 or', 350],
  [139, 'charge hp 135 or', 400],
  [518, 'charge hp 200 envy or', 850],
  [513, 'charge hp 230 or', 500],
  [512, 'charge hp 45 envy or', 250],
  [516, 'charge hp 65 or', 250],
  [92, 'charge hp 90', 225],
  [515, 'charge hp 90 envy or', 350],
  [337, 'charge hp 90 or', 250],
  [94, 'charge hp envy', 225],
  [100, 'charge lenovo ORIGNAL', 150],
  [99, 'charge lenovo usb', 250],
  [98, 'charge samsung', 250],
  [192, 'charge targus dell @ car', 168],
  [97, 'charge toshiba', 250],
]

const CABLES: CatalogRow[] = [
  [652, 'cable acer', 75],
  [644, 'cable acer 65', 75],
  [649, 'cable dell - hp 90', 75],
  [650, 'cable dell 130', 150],
  [643, 'cable dell new 65', 75],
  [651, 'cable hp 200', 150],
  [642, 'cable hp envy 65', 75],
  [646, 'cable lenovo ideapad 65', 75],
  [648, 'cable lenovo usb 135', 200],
  [647, 'cable lenovo usb 65', 75],
  [653, 'cable sony', 75],
  [645, 'cable toshiba 65', 75],
]

const KEYBOARDS: CatalogRow[] = [
  [186, 'kb 255 g3', 750],
  [181, 'kb 4530s', 168],
  [180, 'kb c660', 350],
  [179, 'kb c850', 350],
  [183, 'kb n5010', 350],
  [311, 'kb n5050', 150],
  [184, 'kb n5110', 151],
  [481, 'kb 430 , 640 g3', 500],
  [480, 'kb 640 g1', 500],
  [477, 'kb 745 g2', 550],
  [476, 'kb 745 g3', 800],
  [478, 'kb 745 g5', 600],
  [479, 'kb 840 g5', 750],
  [224, 'kb crash mm', 51],
  [553, 'kb dell 3521', 350],
  [482, 'kb dell 4010', 300],
  [485, 'kb dell 5010', 400],
  [486, 'kb dell 5110', 350],
  [353, 'kb dell 5558', 150],
  [554, 'kb dell 5567', 500],
  [489, 'kb dell 6520', 750],
  [268, 'kb g6 2000 used', 100],
  [487, 'kb hp 15-n \\ 15-r', 500],
  [182, 'kb hp 4530s', 350],
  [491, 'kb hp 4540s', 500],
  [191, 'kb hp 640 g2', 450],
  [490, 'kb hp g6 1000', 300],
  [483, 'kb hp g62', 300],
  [185, 'kb hp zbook g2', 650],
  [488, 'kb lenovo p50 orignal', 1000],
  [312, 'kb sony', 300],
  [484, 'kb to c850', 300],
]

const MONITORS: CatalogRow[] = [
  [235, 'lcd 15.4', 452],
  [193, 'led 14 slim 30p', 1300],
  [281, 'led 14 slim 30p used', 800],
  [136, 'led 14 slim 40p', 1000],
  [258, 'led 14 slim 40p used', 970],
  [234, 'led 14.0', 700],
  [107, 'led 15,6 slim 30P', 1350],
  [280, 'led 15,6 slim 30p used', 900],
  [108, 'led 15,6 slim 40p', 1300],
  [106, 'led 15,6 used', 550],
  [105, 'led 15.6', 800],
  [285, 'led slim 15.6 30p ips (FHD)', 2500],
  [269, 'led slim 15.6 40p ips (FHD)', 3000],
  [464, 'led slim 30p ips (FHD) used', 2000],
]

const BAGS: CatalogRow[] = [
  [297, 'bag hp org laptop', 150],
  [292, 'bag laptop 1006', 150],
  [91, 'bag laptop 101', 171],
  [338, 'bag laptop 104', 150],
  [288, 'bag laptop 1120', 250],
  [293, 'bag laptop active توب بوكس', 350],
  [266, 'bag laptop BLACK', 200],
  [138, 'bag laptop bubg', 398],
  [273, 'bag laptop hp , DELL ضهر H', 300],
  [110, 'bag laptop hp,dell ضهر L', 150],
  [296, 'bag laptop hp,dell كتف', 150],
  [190, 'bag laptop sam كتف', 250],
  [255, 'bag laptop smile 100', 250],
  [295, 'bag laptop smile 1018', 300],
  [521, 'bag laptop smile 2001', 250],
  [324, 'bag laptop smile 526', 150],
  [294, 'bag laptop smile 529', 130],
  [366, 'bag laptop t29', 350],
  [137, 'bag laptop كتف كتان', 150],
  [308, 'bag باك دبدوب', 225],
  [465, 'حافظة smile 3D', 150],
  [334, 'حافظة smile H', 200],
  [287, 'حافظة smile L', 150],
]

/** Label shown as a filter pill inside each category page. */
function labelFor(section: CatalogSection, name: string): string {
  const n = name.toLowerCase()
  if (section === 'monitors') {
    if (n.includes('ips')) return 'FHD IPS'
    if (n.includes('14')) return '14 بوصة'
    return '15.6 بوصة'
  }
  if (section === 'bags') return name.includes('حافظة') ? 'حافظات' : 'شنط'
  if (n.includes('type c')) return 'Type-C'
  const brands: [string, string][] = [
    ['dell', 'Dell'],
    ['hp', 'HP'],
    ['lenovo', 'Lenovo'],
    ['toshiba', 'Toshiba'],
    ['acer', 'Acer'],
    ['samsung', 'Samsung'],
    ['sony', 'Sony'],
    ['targus', 'Targus'],
    ['zbook', 'HP'],
    ['kb 255', 'HP'],
    ['kb 430', 'HP'],
    ['kb 640', 'HP'],
    ['kb 745', 'HP'],
    ['kb 840', 'HP'],
    ['kb 4530s', 'HP'],
    ['kb n', 'Dell'],
    ['kb c660', 'Toshiba'],
    ['kb c850', 'Toshiba'],
    ['kb to c850', 'Toshiba'],
  ]
  for (const [needle, label] of brands) if (n.includes(needle)) return label
  return 'أخرى'
}

export type CatalogItem = {
  id: string
  code: number
  name: string
  price: number
  homeSection: CatalogSection
  category: string
}

function build(section: CatalogSection, rows: CatalogRow[]): CatalogItem[] {
  return rows.map(([code, name, price]) => ({
    id: `cat-${code}`,
    code,
    name,
    price,
    homeSection: section,
    category: labelFor(section, name),
  }))
}

export const ACCESSORY_CATALOG: readonly CatalogItem[] = [
  ...build('batteries', BATTERIES),
  ...build('chargers', CHARGERS),
  ...build('cables', CABLES),
  ...build('keyboards', KEYBOARDS),
  ...build('monitors', MONITORS),
  ...build('bags', BAGS),
]

export const CATALOG_BY_ID: ReadonlyMap<string, CatalogItem> = new Map(
  ACCESSORY_CATALOG.map(item => [item.id, item])
)

// Fail loudly at startup if two rows share an item number.
if (CATALOG_BY_ID.size !== ACCESSORY_CATALOG.length) {
  throw new Error('accessory-catalog: duplicate item number found')
}
