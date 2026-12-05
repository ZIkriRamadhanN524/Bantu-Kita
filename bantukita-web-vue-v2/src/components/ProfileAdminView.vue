<script setup>
import { ref, computed } from "vue";
import {
  useBantuKitaStore,
  encryptVigenere,
} from "../composables/useBantuKitaStore";

const {
  currentUser,
  accounts,
  wallets,
  topUpWallet,
  workers,
  orders,
  formatRp,
  showToast,
  logoutUser,
  resetDemoData,
} = useBantuKitaStore();

const isAdmin = computed(() => currentUser.value?.role === "admin");
const adminSubTab = ref("verifikasi"); // 'verifikasi' | 'mitra' | 'akun'
const samplePassword = ref("BantuKita2026!");

const newMitra = ref({
  name: "",
  category: "Tukang Kebun",
  gender: "Laki-laki",
  bio: "",
  serviceName: "",
  price: 50000,
});

const encryptedPasswordPreview = computed(() =>
  encryptVigenere(samplePassword.value),
);

const totalAppRevenue = computed(() => {
  return orders.value
    .filter((o) => o.paymentStatus === "Lunas")
    .reduce((sum, o) => sum + (o.appFee || 2000), 0);
});

function verifyPayment(ord, approved) {
  if (approved) {
    ord.paymentStatus = "Lunas";
    ord.workStage = "Pesanan Diterima Mitra";
    ord.estimateText =
      "Pembayaran manual diverifikasi Admin • Mitra sedang bersiap.";
    showToast(`Pembayaran ${ord.id} berhasil diverifikasi LUNAS!`);
  } else {
    ord.paymentStatus = "Ditolak";
    ord.status = "Dibatalkan";
    ord.workStage = "Dibatalkan";
    showToast(`Pembayaran ${ord.id} ditolak.`);
  }
}

function toggleVerifyWorker(w) {
  w.verified = !w.verified;
  showToast(
    w.verified
      ? `Mitra ${w.name} resmi diverifikasi!`
      : `Status verifikasi ${w.name} dicabut.`,
  );
}

function addMitra() {
  if (!newMitra.value.name.trim() || !newMitra.value.serviceName.trim()) {
    showToast("Nama mitra dan layanan utama wajib diisi!");
    return;
  }
  workers.value.unshift({
    id: "WRK-" + String(Date.now()).slice(-4),
    name: newMitra.value.name.trim(),
    category: newMitra.value.category,
    gender: newMitra.value.gender,
    distanceKm: 2.0,
    rating: 5.0,
    verified: true,
    isAvailable: true,
    avatar: "👷",
    travelFee: 15000,
    estimate: "25 menit",
    bio:
      newMitra.value.bio.trim() ||
      "Mitra penyedia jasa profesional terverifikasi BantuKita.",
    services: [
      {
        id: "S-" + Date.now(),
        name: newMitra.value.serviceName.trim(),
        price: Number(newMitra.value.price),
        unit: "layanan",
        isAreaBased: false,
        rating: 5.0,
      },
    ],
    reviews: [],
  });
  newMitra.value.name = "";
  newMitra.value.bio = "";
  newMitra.value.serviceName = "";
  showToast("Mitra penyedia jasa baru berhasil ditambahkan!");
}

function topUpWallets() {
  const results = ["DANA", "GoPay", "OVO"].map((method) =>
    topUpWallet(method, 100000),
  );
  if (!results.every(Boolean)) {
    showToast("Sebagian atau seluruh top-up simulasi tidak dapat diproses.");
    return;
  }
  showToast("Top-up simulasi +Rp100.000 ke DANA, GoPay & OVO berhasil!");
}
</script>

<template>
  <div class="bk-container" v-if="currentUser">
    <div class="section-header">
      <h2>
        {{
          isAdmin
            ? "🛡️ Dashboard Administrator BantuKita"
            : "👤 Akun & Profil Saya"
        }}
      </h2>
      <button class="btn-bk-danger" @click="logoutUser">
        🚪 Keluar (Logout)
      </button>
    </div>

    <!-- ==================== PANEL KHUSUS ADMIN ==================== -->
    <div v-if="isAdmin">
      <div class="stats-four-grid">
        <div class="bk-card">
          <small class="tw:text-[color:var(--bk-muted)]"
            >Total Pengguna Terdaftar</small
          >
          <strong class="tw:block tw:text-[length:20px] tw:mt-[4px]"
            >{{ accounts.length }} Akun</strong
          >
        </div>
        <div class="bk-card">
          <small class="tw:text-[color:var(--bk-muted)]"
            >Total Mitra Jasa</small
          >
          <strong
            class="tw:block tw:text-[length:20px] tw:text-[color:var(--bk-green)] tw:mt-[4px]"
          >
            {{ workers.length }} Mitra
          </strong>
        </div>
        <div class="bk-card">
          <small class="tw:text-[color:var(--bk-muted)]">Total Transaksi</small>
          <strong class="tw:block tw:text-[length:20px] tw:mt-[4px]"
            >{{ orders.length }} Pesanan</strong
          >
        </div>
        <div class="bk-card">
          <small class="tw:text-[color:var(--bk-muted)]"
            >Komisi Layanan Aplikasi</small
          >
          <strong
            class="tw:block tw:text-[length:20px] tw:text-[color:var(--bk-green)] tw:mt-[4px]"
          >
            {{ formatRp(totalAppRevenue) }}
          </strong>
        </div>
      </div>

      <div class="tw:flex tw:flex-wrap tw:gap-[10px] tw:mb-[18px]">
        <button
          :class="['pill-tab', { active: adminSubTab === 'verifikasi' }]"
          @click="adminSubTab = 'verifikasi'"
        >
          💳 Verifikasi Pembayaran ({{ orders.length }})
        </button>
        <button
          :class="['pill-tab', { active: adminSubTab === 'mitra' }]"
          @click="adminSubTab = 'mitra'"
        >
          👷 Verifikasi & Kelola Mitra ({{ workers.length }})
        </button>
        <button
          :class="['pill-tab', { active: adminSubTab === 'akun' }]"
          @click="adminSubTab = 'akun'"
        >
          🔐 Database Akun & Vigenère Cipher ({{ accounts.length }})
        </button>
      </div>

      <!-- SUB-TAB 1: VERIFIKASI PEMBAYARAN -->
      <div v-if="adminSubTab === 'verifikasi'" class="workers-web-grid">
        <div v-for="ord in orders" :key="ord.id" class="bk-card">
          <div class="tw:flex tw:justify-between tw:mb-[6px]">
            <strong>{{ ord.id }} • {{ ord.customerName }}</strong>
            <span
              :class="[
                'bk-chip',
                ord.paymentStatus === 'Menunggu Verifikasi' ? 'warn' : '',
              ]"
            >
              {{ ord.paymentStatus }}
            </span>
          </div>
          <p class="tw:text-[length:13px] tw:mb-[4px]">
            {{ ord.serviceName }} ({{ ord.workerName }}) —
            <strong>{{ formatRp(ord.totalCost) }}</strong>
          </p>
          <small class="tw:block tw:text-[color:var(--bk-muted)]">
            Metode: {{ ord.paymentMethod }} ({{ ord.bankDetail }})
          </small>
          <small class="tw:block tw:text-[color:var(--bk-muted)] tw:mb-[8px]">
            Bukti / Ref: {{ ord.transferProof }}
          </small>

          <img
            v-if="ord.receiptImage"
            :src="ord.receiptImage"
            alt="Bukti Transfer"
            class="tw:max-h-[120px] tw:mb-[10px] tw:[border:1px_solid_var(--bk-border)]"
          />

          <div class="tw:flex tw:gap-[8px]">
            <button
              v-if="ord.paymentStatus === 'Menunggu Verifikasi'"
              class="btn-bk sm"
              @click="verifyPayment(ord, true)"
            >
              ✓ Terima Lunas
            </button>
            <button
              v-if="ord.paymentStatus === 'Menunggu Verifikasi'"
              class="btn-bk-danger"
              @click="verifyPayment(ord, false)"
            >
              ✕ Tolak
            </button>
          </div>
        </div>
      </div>

      <!-- SUB-TAB 2: VERIFIKASI & KELOLA MITRA -->
      <div v-else-if="adminSubTab === 'mitra'" class="two-col-web">
        <div class="bk-card">
          <h3 class="tw:mb-[12px]">＋ Tambah Penyedia Jasa Baru</h3>
          <div class="tw:flex tw:flex-col tw:gap-[10px]">
            <input
              v-model="newMitra.name"
              type="text"
              class="bk-input"
              placeholder="Nama Penyedia Jasa"
            />
            <select v-model="newMitra.category" class="bk-input">
              <option>Mekanik</option>
              <option>Kesehatan</option>
              <option>Elektronik</option>
              <option>A.R.T</option>
              <option>Tukang Kebun</option>
              <option>BabySitter</option>
              <option>Suster</option>
              <option>Barber</option>
              <option>Perabot</option>
            </select>
            <input
              v-model="newMitra.serviceName"
              type="text"
              class="bk-input"
              placeholder="Nama Sub-Layanan Utama"
            />
            <input
              v-model="newMitra.price"
              type="number"
              class="bk-input"
              placeholder="Tarif Jasa (Rp)"
            />
            <input
              v-model="newMitra.bio"
              type="text"
              class="bk-input"
              placeholder="Deskripsi Keahlian Singkat"
            />
            <button class="btn-bk full" @click="addMitra">
              Simpan Penyedia Jasa
            </button>
          </div>
        </div>

        <div class="tw:flex tw:flex-col tw:gap-[10px]">
          <div
            v-for="w in workers"
            :key="w.id"
            class="bk-card tw:flex tw:justify-between tw:items-center tw:gap-[10px]"
          >
            <div>
              <strong>{{ w.avatar }} {{ w.name }}</strong>
              <small class="tw:block tw:text-[color:var(--bk-green)]">
                {{ w.category }} •
                {{ w.verified ? "✅ Terverifikasi" : "⏳ Belum Diverifikasi" }}
              </small>
            </div>
            <div class="tw:flex tw:gap-[6px]">
              <button class="btn-bk-outline" @click="toggleVerifyWorker(w)">
                {{ w.verified ? "Cabut Verifikasi" : "✓ Verifikasi" }}
              </button>
              <button
                class="btn-bk-danger"
                @click="workers = workers.filter((x) => x.id !== w.id)"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- SUB-TAB 3: DATABASE AKUN & VIGENERE CIPHER -->
      <div v-else class="workers-web-grid">
        <div v-for="acc in accounts" :key="acc.id" class="bk-card">
          <div class="tw:flex tw:justify-between tw:mb-[4px]">
            <strong>{{ acc.name }}</strong>
            <span class="bk-chip">{{ acc.role.toUpperCase() }}</span>
          </div>
          <small class="tw:block tw:text-[color:var(--bk-muted)]"
            >Email: {{ acc.email }} • HP: {{ acc.phone }}</small
          >
          <div
            class="tw:mt-[8px] tw:[padding:8px_10px] tw:[background:#f1f5f9] tw:rounded-[10px] tw:text-[length:12px]"
          >
            Vigenère Cipher Password: <code>{{ acc.encryptedPassword }}</code>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== PROFIL PENGGUNA / PENYEDIA JASA ==================== -->
    <div v-else class="two-col-web">
      <div class="bk-card">
        <div class="tw:flex tw:items-center tw:gap-[14px] tw:mb-[16px]">
          <div class="worker-avatar-lg tw:rounded-[50%] tw:mb-[0]">
            {{ currentUser.role === "penyedia" ? "👷" : "👩" }}
          </div>
          <div>
            <h3>{{ currentUser.name }}</h3>
            <small class="tw:text-[color:var(--bk-muted)]">{{
              currentUser.email
            }}</small>
            <div class="tw:mt-[4px]">
              <span class="bk-chip"
                >Peran: {{ currentUser.role.toUpperCase() }}</span
              >
            </div>
          </div>
        </div>

        <div class="tw:flex tw:flex-col tw:gap-[10px]">
          <div>
            <label class="field-label">Nama Lengkap</label>
            <input v-model="currentUser.name" type="text" class="bk-input" />
          </div>
          <div class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[10px]">
            <div>
              <label class="field-label">Tanggal Lahir</label>
              <input
                v-model="currentUser.birthDate"
                type="text"
                class="bk-input"
              />
            </div>
            <div>
              <label class="field-label">Jenis Kelamin</label>
              <select v-model="currentUser.gender" class="bk-input">
                <option>Perempuan</option>
                <option>Laki-laki</option>
              </select>
            </div>
          </div>
          <div>
            <label class="field-label">No. Handphone</label>
            <input v-model="currentUser.phone" type="text" class="bk-input" />
          </div>
          <div>
            <label class="field-label">Alamat Utama</label>
            <textarea
              v-model="currentUser.address"
              rows="2"
              class="bk-input"
            ></textarea>
          </div>
          <button
            class="btn-bk full"
            @click="showToast('Perubahan profil tersimpan di localStorage!')"
          >
            Simpan Perubahan Profil
          </button>
        </div>
      </div>

      <div class="tw:flex tw:flex-col tw:gap-[16px]">
        <div v-if="currentUser.role === 'pengguna'" class="bk-card">
          <div class="section-header">
            <h4>Saldo E-Wallet Terhubung</h4>
            <button class="btn-bk-outline" @click="topUpWallets">
              + Top-Up Simulasi
            </button>
          </div>
          <div class="tw:grid tw:grid-cols-[repeat(3,1fr)] tw:gap-[10px]">
            <div
              class="tw:[background:var(--bk-mint-soft)] tw:[padding:12px] tw:rounded-[12px]"
            >
              <small>DANA</small>
              <strong class="tw:block tw:text-[color:var(--bk-green)]">{{
                formatRp(wallets.DANA)
              }}</strong>
            </div>
            <div
              class="tw:[background:var(--bk-mint-soft)] tw:[padding:12px] tw:rounded-[12px]"
            >
              <small>GoPay</small>
              <strong class="tw:block tw:text-[color:var(--bk-green)]">{{
                formatRp(wallets.GoPay)
              }}</strong>
            </div>
            <div
              class="tw:[background:var(--bk-mint-soft)] tw:[padding:12px] tw:rounded-[12px]"
            >
              <small>OVO</small>
              <strong class="tw:block tw:text-[color:var(--bk-green)]">{{
                formatRp(wallets.OVO)
              }}</strong>
            </div>
          </div>
        </div>

        <div class="bk-card">
          <h4 class="tw:mb-[6px]">
            🔐 Keamanan Enkripsi Kata Sandi (Vigenère Cipher)
          </h4>
          <small class="tw:block tw:text-[color:var(--bk-muted)] tw:mb-[10px]">
            Ciphertext akun Anda:
            <code>{{ currentUser.encryptedPassword }}</code>
          </small>
          <input
            v-model="samplePassword"
            type="text"
            class="bk-input"
            placeholder="Uji teks enkripsi Vigenère..."
          />
          <div
            class="tw:mt-[8px] tw:[padding:10px] tw:[background:#f1f5f9] tw:rounded-[10px] tw:text-[length:12px]"
          >
            Hasil Enkripsi: <code>{{ encryptedPasswordPreview }}</code>
          </div>
        </div>

        <button class="btn-bk-outline tw:w-full" @click="resetDemoData">
          🔄 Reset Seluruh Data LocalStorage ke Awal
        </button>
      </div>
    </div>
  </div>
</template>
