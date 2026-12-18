import heroFoldedWebp from './images/hero_folded_laundry_1797590617631.webp';
import heroFoldedJpg from './images/hero_folded_laundry_1797590617631.jpg';
import hangingGarmentWebp from './images/hanging_garment_care_1797590618510.webp';
import hangingGarmentJpg from './images/hanging_garment_care_1797590618510.jpg';
import pickupBagWebp from './images/pickup_laundry_bag_1797590618933.webp';
import pickupBagJpg from './images/pickup_laundry_bag_1797590618933.jpg';
import facilityMachinesWebp from './images/laundry_facility_machines_1797590618438.webp';
import facilityMachinesJpg from './images/laundry_facility_machines_1797590618438.jpg';
import courierTeamWebp from './images/courier_pickup_team_1797590618936.webp';
import courierTeamJpg from './images/courier_pickup_team_1797590618936.jpg';
import beddingLinenWebp from './images/fresh_bedding_linen_1797590618409.webp';
import beddingLinenJpg from './images/fresh_bedding_linen_1797590618409.jpg';

export interface MediaAsset {
  webp: string;
  jpg: string;
  alt: string;
}

export const mediaAssets = {
  heroFolded: {
    webp: heroFoldedWebp,
    jpg: heroFoldedJpg,
    alt: 'Pakaian dan handuk bersih yang terlipat rapi dari layanan PickupMe Laundry Malang Kota',
  },
  hangingGarment: {
    webp: hangingGarmentWebp,
    jpg: hangingGarmentJpg,
    alt: 'Kemeja dan jas terawat dalam pelindung pakaian gantung layanan Dry Cleaning PickupMe Laundry',
  },
  pickupBag: {
    webp: pickupBagWebp,
    jpg: pickupBagJpg,
    alt: 'Tas penjemputan laundry PickupMe Laundry siap diantar dan dijemput kurir di Malang Kota',
  },
  facilityMachines: {
    webp: facilityMachinesWebp,
    jpg: facilityMachinesJpg,
    alt: 'Area pencucian higienis dengan mesin cuci modern dan staf operasional PickupMe Laundry',
  },
  courierTeam: {
    webp: courierTeamWebp,
    jpg: courierTeamJpg,
    alt: 'Kurir antar-jemput PickupMe Laundry melayani pelanggan di area perumahan Malang Kota',
  },
  beddingLinen: {
    webp: beddingLinenWebp,
    jpg: beddingLinenJpg,
    alt: 'Sprei, selimut, dan bed cover bersih yang telah dicuci dan ditata rapi',
  },
} satisfies Record<string, MediaAsset>;
