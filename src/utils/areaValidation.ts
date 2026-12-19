export const OUTSIDE_AREA_ERROR_MESSAGE =
  'Maaf, untuk saat ini PickupMe Laundry hanya melayani area Malang Kota.';

export const MALANG_KOTA_DISTRICTS = [
  'Klojen',
  'Blimbing',
  'Lowokwaru',
  'Sukun',
  'Kedungkandang',
] as const;

export type MalangKotaDistrict = (typeof MALANG_KOTA_DISTRICTS)[number];

export const OUTSIDE_AREA_OPTION = 'Luar Malang Kota' as const;

export type SelectedServiceDistrict = MalangKotaDistrict | typeof OUTSIDE_AREA_OPTION | '';

export interface AreaValidationResult {
  valid: boolean;
  code?: 'OUTSIDE_AREA' | 'MISSING_DISTRICT';
  message: string;
}

const OUTSIDE_AREA_KEYWORDS = [
  'kota batu',
  'batu',
  'junrejo',
  'bumiaji',
  'selecta',
  'songgoriti',
  'kabupaten malang',
  'kab. malang',
  'kab malang',
  'kepanjen',
  'singosari',
  'lawang',
  'karangploso',
  'dau',
  'pakis',
  'pakisaji',
  'tumpang',
  'gondanglegi',
  'turen',
  'dampit',
  'pujon',
  'ngantang',
  'kasembon',
  'bululawang',
  'tajinan',
  'wagir',
  'wonosari',
  'sumberpucung',
  'kromengan',
  'pagak',
  'bantur',
  'gedangan',
  'sumbermanjing',
  'tirtoyudo',
  'ampelgading',
  'jabung',
  'poncokusumo',
  'wajak',
  'kalipare',
  'donomulyo',
  'pagelaran',
  'surabaya',
  'sidoarjo',
  'pasuruan',
  'blitar',
  'kediri',
  'lumajang',
  'probolinggo',
  'jakarta',
  'bandung',
  'yogyakarta',
];

const MALANG_KOTA_SUB_AREAS = [
  'klojen',
  'blimbing',
  'lowokwaru',
  'sukun',
  'kedungkandang',
  'sawojajar',
  'dinoyo',
  'sumbersari',
  'ketawanggede',
  'tlogomas',
  'merjosari',
  'mojolangu',
  'tulusrejo',
  'jatimulyo',
  'tunjungsekar',
  'tasikmadu',
  'tunggulwulung',
  'arjosari',
  'balearjosari',
  'purwodadi',
  'polowijen',
  'pandanwangi',
  'purwantoro',
  'bunulrejo',
  'kesatrian',
  'polehan',
  'jodipan',
  'oro-oro dowo',
  'rampal celaket',
  'samaan',
  'penanggungan',
  'gadingkasri',
  'bareng',
  'kasin',
  'sukoharjo',
  'kauman',
  'kiduldalem',
  'bandungrejosari',
  'ciptomulyo',
  'gadang',
  'kebonsari',
  'bakalankrajan',
  'mulyorejo',
  'bandulan',
  'karangbesuki',
  'pisangcandi',
  'tanjungrejo',
  'arjowinangun',
  'bumiayu',
  'buring',
  'cemoro kandang',
  'kotalama',
  'lesanpuro',
  'madyopuro',
  'mergosono',
  'tlogowaru',
  'wonokoyo',
  'malang kota',
  'kota malang',
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeKeyword(normalizedText: string, keyword: string): boolean {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(keyword)}([^a-z0-9]|$)`, 'i');
  return pattern.test(normalizedText);
}

/**
 * Checks if a single address string mentions an area outside Malang Kota.
 * Note: handles street names like "Jl. Batu Amaril" in Malang Kota only if explicit outside-city markers
 * aren't present? Wait: "batu" alone in "Jl. Batu Bara, Blimbing" could collide with Kota Batu!
 * Let's check for "kota batu", "batu," or standalone "batu" when not preceded by "jl." / "jalan" / "gang".
 */
export function hasOutsideMalangKotaKeyword(address: string): boolean {
  const normalized = address.toLowerCase().trim();
  if (!normalized) return false;

  // Check unambiguous outside keywords first
  for (const keyword of OUTSIDE_AREA_KEYWORDS) {
    if (keyword === 'batu') {
      // Match "kota batu", "di batu", ", batu", or address equal to "batu" — avoid false positive on "Jl. Batubara" or "Jl. Batu"
      const isBatuCity =
        /\bkota\s+batu\b/i.test(normalized) ||
        /^batu$/i.test(normalized) ||
        /,\s*batu(\s|$)/i.test(normalized) ||
        /\barea\s+batu\b/i.test(normalized) ||
        /\bdi\s+batu\b/i.test(normalized);
      if (isBatuCity) return true;
      continue;
    }

    if (containsWholeKeyword(normalized, keyword)) {
      return true;
    }
  }

  return false;
}

export function isValidMalangKotaDistrict(district: string): district is MalangKotaDistrict {
  return (MALANG_KOTA_DISTRICTS as readonly string[]).includes(district);
}

export function hasRecognizedMalangKotaSubArea(address: string): boolean {
  const normalized = address.toLowerCase().trim();
  if (!normalized) return false;
  return MALANG_KOTA_SUB_AREAS.some((area) => containsWholeKeyword(normalized, area));
}

export function validateMalangKotaArea(params: {
  selectedDistrict: SelectedServiceDistrict;
  pickupAddress: string;
  deliveryAddress: string;
}): AreaValidationResult {
  const { selectedDistrict, pickupAddress, deliveryAddress } = params;

  if (selectedDistrict === OUTSIDE_AREA_OPTION) {
    return {
      valid: false,
      code: 'OUTSIDE_AREA',
      message: OUTSIDE_AREA_ERROR_MESSAGE,
    };
  }

  if (hasOutsideMalangKotaKeyword(pickupAddress) || hasOutsideMalangKotaKeyword(deliveryAddress)) {
    return {
      valid: false,
      code: 'OUTSIDE_AREA',
      message: OUTSIDE_AREA_ERROR_MESSAGE,
    };
  }

  if (!isValidMalangKotaDistrict(selectedDistrict)) {
    return {
      valid: false,
      code: 'MISSING_DISTRICT',
      message: 'Pilih kecamatan wilayah Malang Kota terlebih dahulu.',
    };
  }

  return {
    valid: true,
    message: '',
  };
}
