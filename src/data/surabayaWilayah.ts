export interface SurabayaKelurahan {
  name: string;
  postalCode: string;
}

export interface SurabayaKecamatan {
  name: string;
  kelurahan: SurabayaKelurahan[];
}

/**
 * Data resmi 31 Kecamatan, 154 Kelurahan, dan Kode Pos Kota Surabaya.
 * Digunakan sebagai sumber pencarian otomatis (offline-first & instan) dengan opsi sinkronisasi API wilayah.
 */
export const SURABAYA_WILAYAH: SurabayaKecamatan[] = [
  {
    name: 'Asemrowo',
    kelurahan: [
      { name: 'Asemrowo', postalCode: '60182' },
      { name: 'Genting Kalianak', postalCode: '60183' },
      { name: 'Tambak Sarioso', postalCode: '60184' },
    ],
  },
  {
    name: 'Benowo',
    kelurahan: [
      { name: 'Kandangan', postalCode: '60199' },
      { name: 'Romokalisari', postalCode: '60192' },
      { name: 'Sememi', postalCode: '60198' },
      { name: 'Tambak Osowilangun', postalCode: '60191' },
    ],
  },
  {
    name: 'Bubutan',
    kelurahan: [
      { name: 'Alun-Alun Contong', postalCode: '60174' },
      { name: 'Bubutan', postalCode: '60174' },
      { name: 'Gundih', postalCode: '60172' },
      { name: 'Jepara', postalCode: '60171' },
      { name: 'Tembok Dukuh', postalCode: '60173' },
    ],
  },
  {
    name: 'Bulak',
    kelurahan: [
      { name: 'Bulak', postalCode: '60124' },
      { name: 'Kedung Cowek', postalCode: '60125' },
      { name: 'Kenjeran', postalCode: '60123' },
      { name: 'Sukolilo Baru', postalCode: '60122' },
    ],
  },
  {
    name: 'Dukuh Pakis',
    kelurahan: [
      { name: 'Dukuh Kupang', postalCode: '60225' },
      { name: 'Dukuh Pakis', postalCode: '60225' },
      { name: 'Gunung Sari', postalCode: '60224' },
      { name: 'Pradah Kalikendal', postalCode: '60226' },
    ],
  },
  {
    name: 'Gayungan',
    kelurahan: [
      { name: 'Dukuh Menanggal', postalCode: '60234' },
      { name: 'Gayungan', postalCode: '60235' },
      { name: 'Ketintang', postalCode: '60231' },
      { name: 'Menanggal', postalCode: '60234' },
    ],
  },
  {
    name: 'Genteng',
    kelurahan: [
      { name: 'Embong Kaliasin', postalCode: '60271' },
      { name: 'Genteng', postalCode: '60275' },
      { name: 'Kapasari', postalCode: '60273' },
      { name: 'Ketabang', postalCode: '60272' },
      { name: 'Peneleh', postalCode: '60274' },
    ],
  },
  {
    name: 'Gubeng',
    kelurahan: [
      { name: 'Airlangga', postalCode: '60286' },
      { name: 'Baratajaya', postalCode: '60284' },
      { name: 'Gubeng', postalCode: '60281' },
      { name: 'Kertajaya', postalCode: '60282' },
      { name: 'Mojo', postalCode: '60285' },
      { name: 'Pucang Sewu', postalCode: '60283' },
    ],
  },
  {
    name: 'Gunung Anyar',
    kelurahan: [
      { name: 'Gunung Anyar', postalCode: '60294' },
      { name: 'Gunung Anyar Tambak', postalCode: '60294' },
      { name: 'Rungkut Menanggal', postalCode: '60293' },
      { name: 'Rungkut Tengah', postalCode: '60293' },
    ],
  },
  {
    name: 'Jambangan',
    kelurahan: [
      { name: 'Jambangan', postalCode: '60232' },
      { name: 'Karah', postalCode: '60232' },
      { name: 'Kebonsari', postalCode: '60233' },
      { name: 'Pagesangan', postalCode: '60233' },
    ],
  },
  {
    name: 'Karang Pilang',
    kelurahan: [
      { name: 'Karang Pilang', postalCode: '60221' },
      { name: 'Kebraon', postalCode: '60222' },
      { name: 'Kedurus', postalCode: '60223' },
      { name: 'Waru Gunung', postalCode: '60221' },
    ],
  },
  {
    name: 'Kenjeran',
    kelurahan: [
      { name: 'Bulak Banteng', postalCode: '60127' },
      { name: 'Sidotopo Wetan', postalCode: '60128' },
      { name: 'Tambak Wedi', postalCode: '60126' },
      { name: 'Tanah Kali Kedinding', postalCode: '60129' },
    ],
  },
  {
    name: 'Krembangan',
    kelurahan: [
      { name: 'Dupak', postalCode: '60179' },
      { name: 'Kemayoran', postalCode: '60176' },
      { name: 'Krembangan Selatan', postalCode: '60175' },
      { name: 'Morokrembangan', postalCode: '60178' },
      { name: 'Perak Barat', postalCode: '60177' },
    ],
  },
  {
    name: 'Lakarsantri',
    kelurahan: [
      { name: 'Bangkingan', postalCode: '60214' },
      { name: 'Jeruk', postalCode: '60212' },
      { name: 'Lakarsantri', postalCode: '60211' },
      { name: 'Lidah Kulon', postalCode: '60213' },
      { name: 'Lidah Wetan', postalCode: '60213' },
      { name: 'Sumur Welut', postalCode: '60215' },
    ],
  },
  {
    name: 'Mulyorejo',
    kelurahan: [
      { name: 'Dukuh Sutorejo', postalCode: '60113' },
      { name: 'Kalijudan', postalCode: '60114' },
      { name: 'Kalisari', postalCode: '60112' },
      { name: 'Kejawan Putih Tambak', postalCode: '60112' },
      { name: 'Manyar Sabrangan', postalCode: '60116' },
      { name: 'Mulyorejo', postalCode: '60115' },
    ],
  },
  {
    name: 'Pabean Cantian',
    kelurahan: [
      { name: 'Bongkaran', postalCode: '60161' },
      { name: 'Krembangan Utara', postalCode: '60163' },
      { name: 'Nyamplungan', postalCode: '60162' },
      { name: 'Perak Timur', postalCode: '60164' },
      { name: 'Perak Utara', postalCode: '60165' },
    ],
  },
  {
    name: 'Pakal',
    kelurahan: [
      { name: 'Babat Jerawat', postalCode: '60197' },
      { name: 'Benowo', postalCode: '60195' },
      { name: 'Pakal', postalCode: '60196' },
      { name: 'Sumberejo', postalCode: '60194' },
    ],
  },
  {
    name: 'Rungkut',
    kelurahan: [
      { name: 'Kali Rungkut', postalCode: '60293' },
      { name: 'Kedung Baruk', postalCode: '60298' },
      { name: 'Medokan Ayu', postalCode: '60295' },
      { name: 'Penjaringan Sari', postalCode: '60297' },
      { name: 'Rungkut Kidul', postalCode: '60293' },
      { name: 'Wonorejo', postalCode: '60296' },
    ],
  },
  {
    name: 'Sambikerep',
    kelurahan: [
      { name: 'Beringin', postalCode: '60218' },
      { name: 'Lontar', postalCode: '60216' },
      { name: 'Made', postalCode: '60219' },
      { name: 'Sambikerep', postalCode: '60217' },
    ],
  },
  {
    name: 'Sawahan',
    kelurahan: [
      { name: 'Banyu Urip', postalCode: '60254' },
      { name: 'Kupang Krajan', postalCode: '60253' },
      { name: 'Pakis', postalCode: '60256' },
      { name: 'Patemon', postalCode: '60252' },
      { name: 'Putat Jaya', postalCode: '60255' },
      { name: 'Sawahan', postalCode: '60251' },
    ],
  },
  {
    name: 'Semampir',
    kelurahan: [
      { name: 'Ampel', postalCode: '60151' },
      { name: 'Pegirian', postalCode: '60153' },
      { name: 'Sidotopo', postalCode: '60152' },
      { name: 'Ujung', postalCode: '60155' },
      { name: 'Wonokusumo', postalCode: '60154' },
    ],
  },
  {
    name: 'Simokerto',
    kelurahan: [
      { name: 'Kapasan', postalCode: '60141' },
      { name: 'Sidodadi', postalCode: '60145' },
      { name: 'Simokerto', postalCode: '60143' },
      { name: 'Simolawang', postalCode: '60144' },
      { name: 'Tambakrejo', postalCode: '60142' },
    ],
  },
  {
    name: 'Sukolilo',
    kelurahan: [
      { name: 'Gebang Putih', postalCode: '60117' },
      { name: 'Keputih', postalCode: '60111' },
      { name: 'Klampis Ngasem', postalCode: '60117' },
      { name: 'Medokan Semampir', postalCode: '60119' },
      { name: 'Menur Pumpungan', postalCode: '60118' },
      { name: 'Nginden Jangkungan', postalCode: '60118' },
      { name: 'Semolowaru', postalCode: '60119' },
    ],
  },
  {
    name: 'Sukomanunggal',
    kelurahan: [
      { name: 'Putat Gede', postalCode: '60189' },
      { name: 'Simomulyo', postalCode: '60181' },
      { name: 'Simomulyo Baru', postalCode: '60181' },
      { name: 'Sono Kwijenan', postalCode: '60189' },
      { name: 'Sukomanunggal', postalCode: '60188' },
      { name: 'Tanjungsari', postalCode: '60187' },
    ],
  },
  {
    name: 'Tambaksari',
    kelurahan: [
      { name: 'Dukuh Setro', postalCode: '60134' },
      { name: 'Gading', postalCode: '60134' },
      { name: 'Kapas Madya Baru', postalCode: '60137' },
      { name: 'Pacar Keling', postalCode: '60131' },
      { name: 'Pacar Kembang', postalCode: '60132' },
      { name: 'Ploso', postalCode: '60133' },
      { name: 'Rangkah', postalCode: '60135' },
      { name: 'Tambaksari', postalCode: '60136' },
    ],
  },
  {
    name: 'Tandes',
    kelurahan: [
      { name: 'Balongsari', postalCode: '60186' },
      { name: 'Banjar Sugihan', postalCode: '60185' },
      { name: 'Karang Poh', postalCode: '60186' },
      { name: 'Manukan Kulon', postalCode: '60185' },
      { name: 'Manukan Wetan', postalCode: '60185' },
      { name: 'Tandes', postalCode: '60187' },
    ],
  },
  {
    name: 'Tegalsari',
    kelurahan: [
      { name: 'Dr. Soetomo', postalCode: '60264' },
      { name: 'Kedungdoro', postalCode: '60261' },
      { name: 'Keputran', postalCode: '60265' },
      { name: 'Tegalsari', postalCode: '60262' },
      { name: 'Wonorejo', postalCode: '60263' },
    ],
  },
  {
    name: 'Tenggilis Mejoyo',
    kelurahan: [
      { name: 'Kendangsari', postalCode: '60292' },
      { name: 'Kutisari', postalCode: '60291' },
      { name: 'Panjang Jiwo', postalCode: '60299' },
      { name: 'Tenggilis Mejoyo', postalCode: '60292' },
    ],
  },
  {
    name: 'Wiyung',
    kelurahan: [
      { name: 'Babatan', postalCode: '60227' },
      { name: 'Balas Klumprik', postalCode: '60222' },
      { name: 'Jajar Tunggal', postalCode: '60229' },
      { name: 'Wiyung', postalCode: '60228' },
    ],
  },
  {
    name: 'Wonocolo',
    kelurahan: [
      { name: 'Bendul Merisi', postalCode: '60239' },
      { name: 'Jemur Wonosari', postalCode: '60237' },
      { name: 'Margorejo', postalCode: '60238' },
      { name: 'Sidosermo', postalCode: '60239' },
      { name: 'Siwalankerto', postalCode: '60236' },
    ],
  },
  {
    name: 'Wonokromo',
    kelurahan: [
      { name: 'Darmo', postalCode: '60241' },
      { name: 'Jagir', postalCode: '60244' },
      { name: 'Ngagel', postalCode: '60246' },
      { name: 'Ngagelrejo', postalCode: '60245' },
      { name: 'Sawunggaling', postalCode: '60242' },
      { name: 'Wonokromo', postalCode: '60243' },
    ],
  },
];

export function findPostalCodeSurabaya(kecamatan: string, kelurahan: string): string {
  const kec = SURABAYA_WILAYAH.find(
    (k) => k.name.toLowerCase() === kecamatan.trim().toLowerCase()
  );
  if (!kec) return '';
  const kel = kec.kelurahan.find(
    (item) => item.name.toLowerCase() === kelurahan.trim().toLowerCase()
  );
  return kel?.postalCode ?? '';
}
