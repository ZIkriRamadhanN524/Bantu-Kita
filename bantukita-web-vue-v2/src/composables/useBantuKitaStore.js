import { ref, computed, watch } from "vue";

const STORAGE_KEYS = {
  ACCOUNTS: "bantukita_accounts_v2",
  SESSION: "bantukita_session_v2",
  WALLETS: "bantukita_wallets_v2",
  WORKERS: "bantukita_workers_v2",
  ORDERS: "bantukita_orders_v2",
  CHATS: "bantukita_chats_v2",
  NOTIFS: "bantukita_notifs_v2",
  ACCOUNT_DATA: "bantukita_account_data_v3",
};

// Enkripsi Vigenere Cipher sesuai Hal. 14 RPL FINAL_2.pdf (Kunci E=4, F=5, G=6, H=7, mod 81)
const VIGENERE_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789=@#_$&-+()/*':;!?.,~`";

export function encryptVigenere(plainText) {
  const keys = [4, 5, 6, 7];
  return String(plainText)
    .split("")
    .map((ch, idx) => {
      const p = VIGENERE_ALPHABET.indexOf(ch);
      if (p === -1) return ch;
      const k = keys[idx % keys.length];
      const c = (p + k) % VIGENERE_ALPHABET.length;
      return VIGENERE_ALPHABET[c];
    })
    .join("");
}

const initialAccounts = [
  {
    id: "USR-01",
    role: "pengguna", // 'pengguna' | 'penyedia' | 'admin'
    name: "Verlita Ananta Purnama",
    email: "verlitaanpur@gmail.com",
    password: "123456",
    encryptedPassword: encryptVigenere("123456"),
    birthDate: "20 Maret 2001",
    gender: "Perempuan",
    phone: "085236848499",
    address:
      "Jl. Kaharuddin Nst No.47, Simpang Tiga, Kec. Bukit Raya, Kota Pekanbaru, Riau",
  },
  {
    id: "USR-02",
    role: "pengguna",
    name: "Raditya Rahim",
    email: "raditya@gmail.com",
    password: "123456",
    encryptedPassword: encryptVigenere("123456"),
    birthDate: "12 Agustus 2002",
    gender: "Laki-laki",
    phone: "081277665544",
    address: "Jl. HR Soebrantas Panam, Kota Pekanbaru, Riau",
  },
  {
    id: "PRV-01",
    role: "penyedia",
    workerId: "WRK-01",
    name: "Paijo Silalahi",
    email: "paijo@bantukita.id",
    password: "123456",
    encryptedPassword: encryptVigenere("123456"),
    birthDate: "10 Mei 1995",
    gender: "Laki-laki",
    phone: "082199887766",
    address: "Jl. Arifin Ahmad No.18, Pekanbaru",
  },
  {
    id: "PRV-02",
    role: "penyedia",
    workerId: "WRK-02",
    name: "Rina Harahap",
    email: "rina@bantukita.id",
    password: "123456",
    encryptedPassword: encryptVigenere("123456"),
    birthDate: "04 November 1997",
    gender: "Perempuan",
    phone: "081365432198",
    address: "Bengkel Eka Prima — Jl. Jend Sudirman No.203, Pekanbaru",
  },
  {
    id: "PRV-03",
    role: "penyedia",
    workerId: "WRK-03",
    name: "dr. Michael Holland",
    email: "michael@bantukita.id",
    password: "123456",
    encryptedPassword: encryptVigenere("123456"),
    birthDate: "19 Februari 1989",
    gender: "Laki-laki",
    phone: "08117500991",
    address: "Klinik Sehat Mandiri — Jl. Diponegoro, Pekanbaru",
  },
  {
    id: "PRV-04",
    role: "penyedia",
    workerId: "WRK-04",
    name: "Rahim Firmansyah",
    email: "rahim@bantukita.id",
    password: "123456",
    encryptedPassword: encryptVigenere("123456"),
    birthDate: "25 Juli 1996",
    gender: "Laki-laki",
    phone: "085371234567",
    address: "Jl. Tuanku Tambusai (Nangka), Pekanbaru",
  },
  {
    id: "ADM-01",
    role: "admin",
    name: "Admin BantuKita",
    email: "admin@bantukita.id",
    password: "admin123",
    encryptedPassword: encryptVigenere("admin123"),
    birthDate: "01 Januari 1994",
    gender: "Laki-laki",
    phone: "08001234567",
    address: "Kantor Pusat BantuKita — Pekanbaru, Riau",
  },
];

const initialWallets = {
  DANA: 250000,
  GoPay: 185000,
  OVO: 320000,
};

const initialWorkers = [
  {
    id: "WRK-01",
    name: "Paijo Silalahi",
    category: "Tukang Kebun",
    gender: "Laki-laki",
    distanceKm: 1.8,
    rating: 4.7,
    verified: true,
    isAvailable: true,
    avatar: "👨‍🌾",
    travelFee: 15000,
    estimate: "25 menit",
    bio: "Spesialis perawatan taman rumah, potong rumput, dekorasi taman, membersihkan kebun, dan pemupukan.",
    services: [
      {
        id: "S-101",
        name: "Potong Rumput",
        price: 3000,
        unit: "M²",
        isAreaBased: true,
        rating: 4.7,
      },
      {
        id: "S-102",
        name: "Dekorasi Taman",
        price: 8000,
        unit: "M²",
        isAreaBased: true,
        rating: 4.8,
      },
      {
        id: "S-103",
        name: "Membersihkan Kebun",
        price: 4000,
        unit: "M²",
        isAreaBased: true,
        rating: 4.5,
      },
      {
        id: "S-104",
        name: "Menanam Tanaman",
        price: 5000,
        unit: "M²",
        isAreaBased: true,
        rating: 4.6,
      },
      {
        id: "S-105",
        name: "Memupuk Tanaman",
        price: 2500,
        unit: "M²",
        isAreaBased: true,
        rating: 4.7,
      },
    ],
    reviews: [
      {
        user: "Raditya",
        stars: 4,
        date: "1 Jan",
        comment:
          'Sekian lama risih karna rumput ditaman panjang" akhirnya bersih, mantap pokonya jasanya.',
      },
      {
        user: "Muklis",
        stars: 4,
        date: "20 Jan",
        comment: "Mantap, the best lah pokoknya jasanya.",
      },
    ],
  },
  {
    id: "WRK-02",
    name: "Rina Harahap",
    category: "Mekanik",
    gender: "Perempuan",
    distanceKm: 2.4,
    rating: 4.7,
    verified: true,
    isAvailable: true,
    avatar: "👩‍🔧",
    travelFee: 13000,
    estimate: "30 menit",
    bio: "Terima panggilan jasa yang berhubungan dengan mesin seperti tambal ban motor atau mobil, ganti oli, dan ganti ban.",
    services: [
      {
        id: "S-201",
        name: "Tambal Ban Mobil",
        price: 55000,
        unit: "kali",
        isAreaBased: false,
        rating: 4.7,
      },
      {
        id: "S-202",
        name: "Ganti Ban Mobil",
        price: 95000,
        unit: "kali",
        isAreaBased: false,
        rating: 4.7,
      },
      {
        id: "S-203",
        name: "Ganti Ban Motor",
        price: 45000,
        unit: "kali",
        isAreaBased: false,
        rating: 4.8,
      },
      {
        id: "S-204",
        name: "Ganti Oli Motor",
        price: 50000,
        unit: "kali",
        isAreaBased: false,
        rating: 4.7,
      },
    ],
    reviews: [
      {
        user: "Ahmad Zaki",
        stars: 5,
        date: "27 Jan",
        comment:
          "Mekanik sampai di lokasi tujuan tepat waktu (Bengkel Eka Prima).",
      },
    ],
  },
  {
    id: "WRK-03",
    name: "dr. Michael Holland",
    category: "Kesehatan",
    gender: "Laki-laki",
    distanceKm: 3.1,
    rating: 4.8,
    verified: true,
    isAvailable: true,
    avatar: "👨‍⚕️",
    travelFee: 20000,
    estimate: "20 menit",
    bio: "Terima panggilan jasa kesehatan seperti cek tensi, periksa luka kecelakaan, dan cek kesehatan umum di rumah.",
    services: [
      {
        id: "S-301",
        name: "Cek Tensi",
        price: 45000,
        unit: "sesi",
        isAreaBased: false,
        rating: 4.8,
      },
      {
        id: "S-302",
        name: "Periksa Luka & Perawatan",
        price: 85000,
        unit: "sesi",
        isAreaBased: false,
        rating: 4.9,
      },
      {
        id: "S-303",
        name: "Cek Kesehatan Umum",
        price: 120000,
        unit: "sesi",
        isAreaBased: false,
        rating: 4.8,
      },
    ],
    reviews: [
      {
        user: "Deta Zahara",
        stars: 5,
        date: "15 Jan",
        comment: "Pelayanan dokter sangat ramah, informatif, dan tepat waktu.",
      },
    ],
  },
  {
    id: "WRK-04",
    name: "Rahim Firmansyah",
    category: "Elektronik",
    gender: "Laki-laki",
    distanceKm: 2.9,
    rating: 4.8,
    verified: true,
    isAvailable: true,
    avatar: "👨‍💻",
    travelFee: 15000,
    estimate: "10 menit",
    bio: "Dapat memperbaiki barang elektronik seperti kulkas, mesin cuci, AC, dan kipas angin langsung di rumah Anda.",
    services: [
      {
        id: "S-401",
        name: "Perbaiki Kulkas",
        price: 150000,
        unit: "unit",
        isAreaBased: false,
        rating: 4.8,
      },
      {
        id: "S-402",
        name: "Servis Mesin Cuci",
        price: 110000,
        unit: "unit",
        isAreaBased: false,
        rating: 4.7,
      },
      {
        id: "S-403",
        name: "Cuci & Isi Freon AC",
        price: 95000,
        unit: "unit",
        isAreaBased: false,
        rating: 4.8,
      },
    ],
    reviews: [],
  },
];

const initialOrders = [
  {
    id: "BK-202601",
    customerId: "USR-01",
    customerName: "Verlita Ananta Purnama",
    workerId: "WRK-04",
    workerName: "Rahim Firmansyah",
    category: "Elektronik",
    serviceName: "Perbaiki Kulkas",
    areaSize: 1,
    travelFee: 15000,
    serviceFee: 150000,
    appFee: 2000,
    totalCost: 167000,
    note: "Kulkas bagian bawah tidak dingin",
    originInfo: "Workshop Elektronik Jl. Tuanku Tambusai Pekanbaru (2.9 km)",
    address:
      "Jl. Kaharuddin Nst No.47, Simpang Tiga, Kec. Bukit Raya, Kota Pekanbaru, Riau",
    paymentMethod: "Virtual Account",
    bankDetail: "Bank BCA VA (8830 0852 3684 8499)",
    transactionRef: "PG-VA-9928174",
    transferProof: "Terverifikasi Otomatis via Payment Gateway",
    receiptImage: "",
    paymentStatus: "Lunas",
    workStage: "Menuju Lokasi",
    status: "Dalam Proses",
    estimateText: "Estimasi: 10 Menit • Mitra sedang menuju ke lokasi Anda...",
    date: "03 Des 2026, 17:23",
    userRating: 0,
    userReview: "",
  },
  {
    id: "BK-202602",
    customerId: "USR-01",
    customerName: "Verlita Ananta Purnama",
    workerId: "WRK-02",
    workerName: "Rina Harahap",
    category: "Mekanik",
    serviceName: "Tambal ban mobil",
    areaSize: 1,
    travelFee: 13000,
    serviceFee: 55000,
    appFee: 2000,
    totalCost: 70000,
    note: "Ban depan kiri bocor",
    originInfo: "Bengkel Eka Prima — Jl. Jend Sudirman No.203 (5.2 km)",
    address:
      "Jl. Kaharuddin Nst No.47, Simpang Tiga, Kec. Bukit Raya, Kota Pekanbaru, Riau",
    paymentMethod: "Virtual Account",
    bankDetail: "Bank BCA VA (8830 0852 3684 8499)",
    transactionRef: "PG-VA-8817263",
    transferProof: "Terverifikasi Otomatis via Payment Gateway",
    receiptImage: "",
    paymentStatus: "Lunas",
    workStage: "Selesai",
    status: "Riwayat",
    estimateText:
      "Mekanik sampai di lokasi tujuan tepat waktu (Durasi: 35 menit)",
    date: "27 Jan 2026, 13:50",
    userRating: 5,
    userReview: "Mekanik sampai tepat waktu dan pengerjaan sangat rapi!",
  },
];

const initialChats = [
  {
    workerId: "WRK-02",
    workerName: "Rina Harahap",
    customerName: "Verlita Ananta Purnama",
    category: "Mekanik",
    avatar: "👩‍🔧",
    lastDay: "Selasa",
    unread: 0,
    messages: [
      {
        sender: "worker",
        text: "Permisi kak saya sudah didepan",
        time: "13:45",
      },
    ],
  },
  {
    workerId: "WRK-04",
    workerName: "Rahim Firmansyah",
    customerName: "Verlita Ananta Purnama",
    category: "Elektronik",
    avatar: "👨‍💻",
    lastDay: "Kamis",
    unread: 1,
    messages: [
      {
        sender: "worker",
        text: "Peralatan servis kulkas sudah siap kak, segera meluncur.",
        time: "17:15",
      },
    ],
  },
];

const initialNotifs = [
  {
    id: "N-1",
    title: "BantuKita Sekarang",
    body: "Teknisi Rahim Firmansyah sedang menuju ke lokasi Anda.",
    time: "Baru saja",
    read: false,
  },
  {
    id: "N-2",
    title: "Pembayaran Terverifikasi",
    body: "Transaksi PG-VA-9928174 sebesar Rp167.000 telah lunas.",
    time: "Hari Ini",
    read: false,
  },
];

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

const demoCustomerId = "USR-01";
const roomId = (customerId, workerId) => JSON.stringify([customerId, workerId]);
const emptyWallets = Object.freeze({ DANA: 0, GoPay: 0, OVO: 0 });

function migrateAccountData(knownAccounts, legacyOrders, legacyChats, legacyNotifs, seedWallets) {
  const customerExists = (id) => {
    const matches = knownAccounts.filter((account) => account.id === id);
    return matches.length === 1 && matches[0].role === "pengguna";
  };
  const migrated = { wallets: {}, orders: [], chats: [], notifs: [] };
  if (seedWallets && customerExists(demoCustomerId)) {
    migrated.wallets[demoCustomerId] = { ...initialWallets };
  }
  migrated.orders = legacyOrders.filter((order) => customerExists(order?.customerId) &&
    !(order.customerId === demoCustomerId && order.customerName === "Pengguna BantuKita"));

  // Legacy rooms were shared by worker; only unchanged demo conversations have known ownership.
  for (const chat of legacyChats) {
    const seed = initialChats.find((entry) => entry.workerId === chat?.workerId);
    if (!seed || !customerExists(demoCustomerId) || chat.customerName !== seed.customerName ||
        JSON.stringify(chat.messages) !== JSON.stringify(seed.messages)) continue;
    migrated.chats.push({
      ...seed,
      messages: seed.messages.map((message) => ({ ...message })),
      id: roomId(demoCustomerId, seed.workerId),
      customerId: demoCustomerId,
      customerUnread: seed.unread,
      providerUnread: 0,
    });
  }
  for (const notification of legacyNotifs) {
    const seed = initialNotifs.find((entry) => entry.id === notification?.id);
    if (seed && customerExists(demoCustomerId) &&
        seed.title === notification.title && seed.body === notification.body) {
      migrated.notifs.push({ ...seed, accountId: demoCustomerId });
    }
  }
  return migrated;
}

function listOrEmpty(value) {
  return Array.isArray(value) ? value : [];
}

// Singleton Reactive State
const activeTab = ref("home");
const toastMessage = ref("");
const searchQuery = ref("");
const selectedCategory = ref("Semua");
const selectedWorkerId = ref("");

const accounts = ref(loadStorage(STORAGE_KEYS.ACCOUNTS, initialAccounts));
const currentUser = ref(loadStorage(STORAGE_KEYS.SESSION, null));
const workers = ref(loadStorage(STORAGE_KEYS.WORKERS, initialWorkers));
const accountData = ref(loadStorage(STORAGE_KEYS.ACCOUNT_DATA, null) ?? migrateAccountData(
  accounts.value,
  listOrEmpty(loadStorage(STORAGE_KEYS.ORDERS, initialOrders)),
  listOrEmpty(loadStorage(STORAGE_KEYS.CHATS, initialChats)),
  listOrEmpty(loadStorage(STORAGE_KEYS.NOTIFS, initialNotifs)),
  loadStorage(STORAGE_KEYS.WALLETS, null) === null,
));

const viewer = computed(() => {
  const id = currentUser.value?.id;
  if (!id) return null;
  const matches = accounts.value.filter((account) => account.id === id);
  return matches.length === 1 ? matches[0] : null;
});
const providerWorkerId = computed(() => {
  const account = viewer.value;
  if (account?.role !== "penyedia" || !account.workerId) return null;
  const owners = accounts.value.filter((item) => item.role === "penyedia" && item.workerId === account.workerId);
  return owners.length === 1 ? account.workerId : null;
});
const wallets = computed(() => viewer.value?.role === "pengguna" &&
  Object.hasOwn(accountData.value.wallets, viewer.value.id)
  ? accountData.value.wallets[viewer.value.id] : emptyWallets);
const orders = computed(() => {
  if (viewer.value?.role === "admin") return accountData.value.orders;
  if (viewer.value?.role === "pengguna") {
    return accountData.value.orders.filter((order) => order.customerId === viewer.value.id);
  }
  if (providerWorkerId.value) {
    return accountData.value.orders.filter((order) => order.workerId === providerWorkerId.value);
  }
  return [];
});
const chats = computed(() => accountData.value.chats.filter((room) => {
  if (viewer.value?.role === "pengguna") return room.customerId === viewer.value.id;
  return !!providerWorkerId.value && room.workerId === providerWorkerId.value;
}));
const notifs = computed(() => viewer.value
  ? accountData.value.notifs.filter((notification) => notification.accountId === viewer.value.id)
  : []);

watch(
  accounts,
  (v) => localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(v)),
  { deep: true },
);
watch(
  currentUser,
  (v) => localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(v)),
  { deep: true },
);
watch(
  workers,
  (v) => localStorage.setItem(STORAGE_KEYS.WORKERS, JSON.stringify(v)),
  { deep: true },
);
watch(
  accountData,
  (v) => localStorage.setItem(STORAGE_KEYS.ACCOUNT_DATA, JSON.stringify(v)),
  { deep: true, immediate: true },
);

export function useBantuKitaStore() {
  const categories = [
    { name: "Mekanik", icon: "🔧" },
    { name: "Kesehatan", icon: "🩺" },
    { name: "Elektronik", icon: "⚡" },
    { name: "A.R.T", icon: "🧹" },
    { name: "Tukang Kebun", icon: "🌾" },
    { name: "BabySitter", icon: "👶" },
    { name: "Suster", icon: "👩‍⚕️" },
    { name: "Barber", icon: "💈" },
    { name: "Perabot", icon: "🛋️" },
  ];

  const bankAccounts = [
    {
      id: "BCA",
      name: "Bank BCA",
      vaPrefix: "8830",
      norek: "8830-4512-9901",
      holder: "PT BantuKita Indonesia",
    },
    {
      id: "MANDIRI",
      name: "Bank Mandiri",
      vaPrefix: "8902",
      norek: "1320-0098-7712-4",
      holder: "PT BantuKita Indonesia",
    },
    {
      id: "BNI",
      name: "Bank BNI",
      vaPrefix: "8808",
      norek: "0918-2736-45",
      holder: "PT BantuKita Indonesia",
    },
    {
      id: "BRI",
      name: "Bank BRI",
      vaPrefix: "8881",
      norek: "0029-0100-8821-503",
      holder: "PT BantuKita Indonesia",
    },
  ];

  const unreadField = computed(() => providerWorkerId.value ? "providerUnread" : "customerUnread");
  const unreadBadgeCount = computed(() => {
    const unreadNotif = notifs.value.filter((n) => !n.read).length;
    const unreadChat = chats.value.reduce((acc, room) => acc + (room[unreadField.value] || 0), 0);
    return unreadNotif + unreadChat;
  });

  const currentProviderWorker = computed(() => providerWorkerId.value
    ? workers.value.find((worker) => worker.id === providerWorkerId.value) ?? null
    : null);

  function topUpWallet(method, amount) {
    if (viewer.value?.role !== "pengguna" || !Object.hasOwn(emptyWallets, method) ||
        !Number.isSafeInteger(amount) || amount <= 0) return false;
    const balance = wallets.value[method];
    if (!Number.isSafeInteger(balance) || balance < 0 ||
        !Number.isSafeInteger(balance + amount)) return false;
    const id = viewer.value.id;
    accountData.value.wallets = {
      ...accountData.value.wallets,
      [id]: { ...wallets.value, [method]: balance + amount },
    };
    return true;
  }

  function showToast(msg) {
    toastMessage.value = msg;
    setTimeout(() => {
      toastMessage.value = "";
    }, 3200);
  }

  function formatRp(num) {
    return "Rp" + Number(num).toLocaleString("id-ID");
  }

  // ==================== AUTHENTICATION (LOGIN, REGISTER, LOGOUT) ====================
  function loginUser(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    const found = accounts.value.find(
      (acc) =>
        acc.email.toLowerCase() === cleanEmail && acc.password === password,
    );
    if (!found) {
      return {
        ok: false,
        message: "Email atau kata sandi salah! Silakan cek kembali.",
      };
    }
    currentUser.value = { ...found };
    activeTab.value = found.role === "pengguna" ? "home" : "dashboard";
    showToast(`Selamat datang, ${found.name} (${found.role.toUpperCase()})!`);
    return { ok: true };
  }

  function registerUser(payload) {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (accounts.value.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: "Email sudah terdaftar! Silakan login." };
    }

    let workerId = undefined;
    if (payload.role === "penyedia") {
      workerId = "WRK-" + String(Date.now()).slice(-4);
      workers.value.unshift({
        id: workerId,
        name: payload.name.trim(),
        category: payload.category || "Tukang Kebun",
        gender: payload.gender || "Laki-laki",
        distanceKm: 2.0,
        rating: 5.0,
        verified: false, // Menunggu verifikasi Admin
        isAvailable: true,
        avatar: "👷",
        travelFee: 15000,
        estimate: "25 menit",
        bio:
          payload.bio?.trim() ||
          `Penyedia jasa profesional bidang ${payload.category || "Umum"}.`,
        services: [
          {
            id: "S-" + Date.now(),
            name: payload.serviceName?.trim() || "Layanan Utama",
            price: Number(payload.servicePrice) || 50000,
            unit: "layanan",
            isAreaBased: false,
            rating: 5.0,
          },
        ],
        reviews: [],
      });
    }

    const newAccount = {
      id:
        (payload.role === "penyedia" ? "PRV-" : "USR-") +
        String(Date.now()).slice(-4),
      role: payload.role,
      workerId,
      name: payload.name.trim(),
      email: cleanEmail,
      password: payload.password,
      encryptedPassword: encryptVigenere(payload.password),
      birthDate: payload.birthDate || "01 Januari 2000",
      gender: payload.gender || "Laki-laki",
      phone: payload.phone.trim() || "081200000000",
      address: payload.address.trim() || "Kota Pekanbaru, Riau",
    };

    accounts.value.push(newAccount);
    currentUser.value = { ...newAccount };
    activeTab.value = newAccount.role === "pengguna" ? "home" : "dashboard";
    showToast(`Pendaftaran berhasil sebagai ${newAccount.role.toUpperCase()}!`);
    return { ok: true };
  }

  function logoutUser() {
    currentUser.value = null;
    activeTab.value = "home";
    selectedWorkerId.value = "";
    showToast("Anda telah keluar dari akun.");
  }

  // ==================== NAVIGATION & BOOKING ====================
  function navigateCategory(catName) {
    selectedCategory.value = catName;
    selectedWorkerId.value = "";
    activeTab.value = "workers";
  }

  function openWorkerProfile(workerId) {
    selectedWorkerId.value = workerId;
    activeTab.value = "workers";
  }

  function getBookingQuote(workerId, serviceId, requestedArea) {
    const worker = workers.value.find((item) => item.id === workerId);
    if (!worker || worker.verified !== true || worker.isAvailable !== true) {
      return { error: "Mitra belum terverifikasi atau sedang tidak tersedia." };
    }

    const service = worker.services?.find((item) => item.id === serviceId);
    if (!service) return { error: "Layanan tidak tersedia pada mitra ini." };

    const areaSize = service.isAreaBased ? requestedArea : 1;
    const appFee = 2000;
    const { price } = service;
    const { travelFee } = worker;
    const error = "Tarif atau luas layanan tidak valid.";
    if (
      !Number.isSafeInteger(areaSize) || areaSize < 1 ||
      !Number.isSafeInteger(price) || price < 1 ||
      !Number.isSafeInteger(travelFee) || travelFee < 0
    ) {
      return { error };
    }

    const serviceFee = price * areaSize;
    const totalCost = serviceFee + travelFee + appFee;
    if (!Number.isSafeInteger(totalCost)) return { error };

    return { worker, service, areaSize, serviceFee, appFee, totalCost };
  }

  function createBooking(payload = {}) {
    const customer = viewer.value;
    if (customer?.role !== "pengguna") {
      showToast("Masuk sebagai pengguna untuk membuat pesanan.");
      return false;
    }

    const {
      workerId,
      serviceId,
      areaSize: requestedArea,
      totalCost: confirmedTotal,
      note,
      paymentMethod,
      bankDetail,
      transactionRef,
      transferProof,
      receiptImage,
    } = payload;
    const quote = getBookingQuote(workerId, serviceId, requestedArea);
    if (quote.error) {
      showToast(quote.error);
      return false;
    }
    const { worker, service, areaSize, serviceFee, appFee, totalCost } = quote;
    if (confirmedTotal !== totalCost) {
      showToast("Total tagihan berubah atau tidak valid. Mulai ulang pembayaran.");
      return false;
    }

    const isWallet = ["DANA", "GoPay", "OVO"].includes(paymentMethod);
    if (!isWallet && !["Virtual Account", "QRIS Instan", "Transfer Manual"].includes(paymentMethod)) {
      showToast("Metode pembayaran tidak valid.");
      return false;
    }
    if (isWallet) {
      const balance = wallets.value[paymentMethod];
      if (!Number.isSafeInteger(balance) || balance < totalCost) {
        showToast(`Saldo ${paymentMethod} tidak mencukupi atau tidak valid.`);
        return false;
      }
      wallets.value[paymentMethod] = balance - totalCost;
    }

    const isManualBank = paymentMethod === "Transfer Manual";
    const newId = "BK-" + Math.floor(100000 + Math.random() * 900000);

    const orderItem = {
      id: newId,
      customerId: customer.id,
      customerName: customer.name || "Pengguna BantuKita",
      workerId: worker.id,
      workerName: worker.name,
      category: worker.category,
      serviceName:
        service.name + (service.isAreaBased ? ` (${areaSize} M²)` : ""),
      areaSize,
      travelFee: worker.travelFee,
      serviceFee,
      appFee,
      totalCost,
      note: note || "-",
      originInfo: `Mitra Terverifikasi BantuKita (${worker.distanceKm} km)`,
      address: currentUser.value?.address || "Kota Pekanbaru, Riau",
      paymentMethod,
      bankDetail: bankDetail || paymentMethod,
      transactionRef: transactionRef || `TRX-${Date.now()}`,
      transferProof: isManualBank
        ? transferProof
        : `Terverifikasi Otomatis (${paymentMethod})`,
      receiptImage: receiptImage || "",
      paymentStatus: isManualBank ? "Menunggu Verifikasi" : "Lunas",
      workStage: isManualBank
        ? "Menunggu Verifikasi Pembayaran"
        : "Pesanan Diterima Mitra",
      status: "Dalam Proses",
      estimateText: isManualBank
        ? "Menunggu Admin memverifikasi bukti transfer manual Anda..."
        : `Pembayaran Lunas • Estimasi mitra sampai: ${worker.estimate}`,
      date: new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      userRating: 0,
      userReview: "",
    };

    accountData.value.orders.unshift(orderItem);

    const id = roomId(customer.id, worker.id);
    if (!accountData.value.chats.some((room) => room.id === id)) {
      accountData.value.chats.unshift({
        id,
        customerId: customer.id,
        workerId: worker.id,
        workerName: worker.name,
        customerName: orderItem.customerName,
        category: worker.category,
        avatar: worker.avatar,
        lastDay: "Hari ini",
        customerUnread: 0,
        providerUnread: 0,
        messages: [
          {
            sender: "worker",
            text: `Halo kak ${orderItem.customerName}, pesanan ${orderItem.serviceName} sudah masuk!`,
            time: new Date().toTimeString().slice(0, 5),
          },
        ],
      });
    }

    accountData.value.notifs.unshift({
      accountId: customer.id,
      id: "N-" + Date.now(),
      title: `Pesanan ${newId} (${orderItem.paymentStatus})`,
      body: `${orderItem.serviceName} bersama ${worker.name} • Ref: ${orderItem.transactionRef}`,
      time: "Baru saja",
      read: false,
    });

    activeTab.value = "activity";
    showToast("Pembayaran & pemesanan berhasil diproses!");
    return true;
  }

  function submitRating(order, stars, comment) {
    if (viewer.value?.role !== "pengguna" || !orders.value.includes(order)) return;
    order.userRating = stars;
    order.userReview = comment;
    const worker = workers.value.find((w) => w.id === order.workerId);
    if (worker && comment.trim()) {
      worker.reviews.unshift({
        user: currentUser.value?.name.split(" ")[0] || "Pelanggan",
        stars,
        date: "Hari ini",
        comment: comment.trim(),
      });
    }
    showToast("Rating & ulasan berhasil disimpan!");
  }

  function markChatRead(id) {
    const room = chats.value.find((entry) => entry.id === id);
    if (room) room[unreadField.value] = 0;
  }

  function sendChat(id, text) {
    const room = chats.value.find((entry) => entry.id === id);
    if (!room || !text.trim()) return false;
    const sender = providerWorkerId.value ? "worker" : "user";
    function appendMessage(role, message) {
      room.messages.push({ sender: role, text: message, time: new Date().toTimeString().slice(0, 5) });
      room.lastDay = "Hari ini";
      const receiverUnread = role === "worker" ? "customerUnread" : "providerUnread";
      room[receiverUnread] = (room[receiverUnread] || 0) + 1;
    }
    appendMessage(sender, text.trim());
    if (sender === "user") {
      setTimeout(() => {
        if (accountData.value.chats.includes(room)) {
          appendMessage("worker", "Siap kak, pesan sudah saya terima. Segera diproses ya!");
        }
      }, 600);
    }
    return true;
  }

  function resetDemoData() {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    accounts.value = JSON.parse(JSON.stringify(initialAccounts));
    workers.value = JSON.parse(JSON.stringify(initialWorkers));
    accountData.value = migrateAccountData(accounts.value, structuredClone(initialOrders), initialChats, initialNotifs, true);
    currentUser.value = null;
    activeTab.value = "home";
    showToast("Seluruh data localStorage berhasil di-reset ke awal!");
  }

  return {
    activeTab,
    toastMessage,
    searchQuery,
    selectedCategory,
    selectedWorkerId,
    categories,
    bankAccounts,
    accounts,
    currentUser,
    currentProviderWorker,
    wallets,
    workers,
    orders,
    chats,
    notifs,
    unreadBadgeCount,
    unreadField,
    markChatRead,
    topUpWallet,
    showToast,
    formatRp,
    loginUser,
    registerUser,
    logoutUser,
    navigateCategory,
    openWorkerProfile,
    getBookingQuote,
    createBooking,
    submitRating,
    sendChat,
    resetDemoData,
  };
}
