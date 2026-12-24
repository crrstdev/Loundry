import clayWashingWebp from './images/clay_washing_machine_1797672674602.webp';
import clayWashingJpg from './images/clay_washing_machine_1797672674602.jpg';
import clayDetergentWebp from './images/clay_detergent_basket_1797672675299.webp';
import clayDetergentJpg from './images/clay_detergent_basket_1797672675299.jpg';
import clayDeliveryWebp from './images/clay_folded_delivery_1797672676681.webp';
import clayDeliveryJpg from './images/clay_folded_delivery_1797672676681.jpg';
import facilityMachinesWebp from './images/laundry_facility_machines_1797590618438.webp';
import facilityMachinesJpg from './images/laundry_facility_machines_1797590618438.jpg';
import courierTeamWebp from './images/courier_pickup_team_1797590618936.webp';
import courierTeamJpg from './images/courier_pickup_team_1797590618936.jpg';
import heroFoldedWebp from './images/hero_folded_laundry_1797590617631.webp';
import heroFoldedJpg from './images/hero_folded_laundry_1797590617631.jpg';
import freshBeddingWebp from './images/fresh_bedding_linen_1797590618409.webp';
import freshBeddingJpg from './images/fresh_bedding_linen_1797590618409.jpg';
import hangingGarmentWebp from './images/hanging_garment_care_1797590618510.webp';
import hangingGarmentJpg from './images/hanging_garment_care_1797590618510.jpg';
import pickupBagWebp from './images/pickup_laundry_bag_1797590618933.webp';
import pickupBagJpg from './images/pickup_laundry_bag_1797590618933.jpg';

export interface MediaAsset {
  webp: string;
  jpg: string;
  alt: string;
  width?: number;
  height?: number;
}

export const mediaAssets = {
  clayWashingMachine: {
    webp: clayWashingWebp,
    jpg: clayWashingJpg,
    width: 1024,
    height: 1024,
    alt: 'Ilustrasi 3D mesin cuci soft clay biru pastel dengan jam pengingat 24 jam PickupMe Laundry',
  },
  clayDetergentBasket: {
    webp: clayDetergentWebp,
    jpg: clayDetergentJpg,
    width: 1024,
    height: 1024,
    alt: 'Ilustrasi 3D botol deterjen biru dan keranjang pakaian bersih berwarna lembut PickupMe Laundry',
  },
  clayFoldedDelivery: {
    webp: clayDeliveryWebp,
    jpg: clayDeliveryJpg,
    width: 1200,
    height: 896,
    alt: 'Ilustrasi 3D tumpukan pakaian bersih terlipat rapi dan tas laundry lavender PickupMe Laundry',
  },
  facilityMachines: {
    webp: facilityMachinesWebp,
    jpg: facilityMachinesJpg,
    width: 1376,
    height: 768,
    alt: 'Suasana ruang pencucian higienis modern dan rapi milik PickupMe Laundry di Malang Kota',
  },
  courierTeam: {
    webp: courierTeamWebp,
    jpg: courierTeamJpg,
    width: 1200,
    height: 896,
    alt: 'Kurir antar-jemput PickupMe Laundry melayani pelanggan di kawasan perumahan Malang Kota',
  },
  heroFoldedLaundry: {
    webp: heroFoldedWebp,
    jpg: heroFoldedJpg,
    width: 1200,
    height: 896,
    alt: 'Tumpukan pakaian bersih terlipat rapi hasil layanan laundry PickupMe Laundry Malang Kota',
  },
  freshBeddingLinen: {
    webp: freshBeddingWebp,
    jpg: freshBeddingJpg,
    width: 1200,
    height: 896,
    alt: 'Sprei dan bed cover putih bersih serta segar setelah pencucian PickupMe Laundry',
  },
  hangingGarmentCare: {
    webp: hangingGarmentWebp,
    jpg: hangingGarmentJpg,
    width: 896,
    height: 1200,
    alt: 'Pakaian bersih dan rapi tergantung setelah disetrika uap di PickupMe Laundry',
  },
  pickupLaundryBag: {
    webp: pickupBagWebp,
    jpg: pickupBagJpg,
    width: 896,
    height: 1200,
    alt: 'Tas laundry siap dijemput kurir PickupMe Laundry di Malang Kota',
  },
} satisfies Record<string, MediaAsset>;

export type MediaAssetKey = keyof typeof mediaAssets;
