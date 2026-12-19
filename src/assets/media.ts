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

export interface MediaAsset {
  webp: string;
  jpg: string;
  alt: string;
}

export const mediaAssets = {
  clayWashingMachine: {
    webp: clayWashingWebp,
    jpg: clayWashingJpg,
    alt: 'Ilustrasi 3D mesin cuci soft clay biru pastel dengan jam pengingat 24 jam PickupMe Laundry',
  },
  clayDetergentBasket: {
    webp: clayDetergentWebp,
    jpg: clayDetergentJpg,
    alt: 'Ilustrasi 3D botol deterjen biru dan keranjang pakaian bersih berwarna lembut PickupMe Laundry',
  },
  clayFoldedDelivery: {
    webp: clayDeliveryWebp,
    jpg: clayDeliveryJpg,
    alt: 'Ilustrasi 3D tumpukan pakaian bersih terlipat rapi dan tas laundry lavender PickupMe Laundry',
  },
  facilityMachines: {
    webp: facilityMachinesWebp,
    jpg: facilityMachinesJpg,
    alt: 'Suasana ruang pencucian higienis modern dan rapi milik PickupMe Laundry di Malang Kota',
  },
  courierTeam: {
    webp: courierTeamWebp,
    jpg: courierTeamJpg,
    alt: 'Kurir antar-jemput PickupMe Laundry melayani pelanggan di kawasan perumahan Malang Kota',
  },
} satisfies Record<string, MediaAsset>;
