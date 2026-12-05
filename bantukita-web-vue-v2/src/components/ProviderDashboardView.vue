<script setup>
import { ref, computed } from "vue";
import { useBantuKitaStore } from "../composables/useBantuKitaStore";

const { currentProviderWorker, orders, formatRp, showToast } =
  useBantuKitaStore();

const providerTab = ref("pesanan"); // 'pesanan' | 'layanan' | 'ulasan'
const newServiceName = ref("");
const newServicePrice = ref(50000);
const newServiceUnit = ref("layanan");

const myOrders = computed(() => {
  if (!currentProviderWorker.value) return [];
  return orders.value.filter(
    (o) => o.workerId === currentProviderWorker.value.id,
  );
});

const totalEarnings = computed(() => {
  return myOrders.value
    .filter((o) => o.paymentStatus === "Lunas" && o.status !== "Dibatalkan")
    .reduce((sum, o) => sum + (o.serviceFee + o.travelFee), 0);
});

function updateStage(ord, nextStage, estimateMsg, isFinish = false) {
  ord.workStage = nextStage;
  ord.estimateText = estimateMsg;
  if (isFinish) {
    ord.status = "Riwayat";
  }
  showToast(`Status pesanan ${ord.id} diperbarui: ${nextStage}`);
}

function addService() {
  if (!currentProviderWorker.value || !newServiceName.value.trim()) {
    showToast("Nama layanan baru wajib diisi!");
    return;
  }
  currentProviderWorker.value.services.push({
    id: "S-" + Date.now(),
    name: newServiceName.value.trim(),
    price: Number(newServicePrice.value) || 50000,
    unit: newServiceUnit.value,
    isAreaBased: newServiceUnit.value === "M²",
    rating: 5.0,
  });
  newServiceName.value = "";
  showToast("Sub-layanan baru berhasil ditambahkan!");
}
</script>

<template>
  <div class="bk-container" v-if="currentProviderWorker">
    <div class="section-header">
      <div>
        <h2>👷 Dashboard Penyedia Jasa — {{ currentProviderWorker.name }}</h2>
        <small class="tw:text-[color:var(--bk-muted)]">
          Kategori: <strong>{{ currentProviderWorker.category }}</strong> •
          <span
            :class="[
              'tw:font-bold',
              currentProviderWorker.verified
                ? 'tw:text-[color:var(--bk-green)]'
                : 'tw:text-[#b45309]',
            ]"
          >
            {{
              currentProviderWorker.verified
                ? "✅ Akun Terverifikasi Admin"
                : "⏳ Menunggu Verifikasi Admin"
            }}
          </span>
        </small>
      </div>
      <button
        class="btn-bk-outline"
        @click="
          currentProviderWorker.isAvailable =
            !currentProviderWorker.isAvailable;
          showToast(
            currentProviderWorker.isAvailable
              ? 'Status: Siap Menerima Pesanan'
              : 'Status: Sedang Istirahat',
          );
        "
      >
        {{
          currentProviderWorker.isAvailable
            ? "🟢 Status: Aktif Menerima Order"
            : "🔴 Status: Nonaktif"
        }}
      </button>
    </div>

    <!-- 4 Kartu Statistik Mitra -->
    <div class="stats-four-grid">
      <div class="bk-card">
        <small class="tw:text-[color:var(--bk-muted)]"
          >Total Pendapatan Jasa</small
        >
        <strong
          class="tw:block tw:text-[length:20px] tw:text-[color:var(--bk-green)] tw:mt-[4px]"
        >
          {{ formatRp(totalEarnings) }}
        </strong>
      </div>
      <div class="bk-card">
        <small class="tw:text-[color:var(--bk-muted)]">Pesanan Aktif</small>
        <strong class="tw:block tw:text-[length:20px] tw:mt-[4px]">
          {{ myOrders.filter((o) => o.status === "Dalam Proses").length }}
          Pesanan
        </strong>
      </div>
      <div class="bk-card">
        <small class="tw:text-[color:var(--bk-muted)]">Pekerjaan Selesai</small>
        <strong class="tw:block tw:text-[length:20px] tw:mt-[4px]">
          {{ myOrders.filter((o) => o.status === "Riwayat").length }} Selesai
        </strong>
      </div>
      <div class="bk-card">
        <small class="tw:text-[color:var(--bk-muted)]">Rating Mitra</small>
        <strong
          class="tw:block tw:text-[length:20px] tw:text-[color:#d97706] tw:mt-[4px]"
        >
          ⭐ {{ currentProviderWorker.rating }}
        </strong>
      </div>
    </div>

    <div class="tw:flex tw:gap-[8px] tw:mb-[18px]">
      <button
        :class="['pill-tab', { active: providerTab === 'pesanan' }]"
        @click="providerTab = 'pesanan'"
      >
        📋 Pesanan Masuk ({{ myOrders.length }})
      </button>
      <button
        :class="['pill-tab', { active: providerTab === 'layanan' }]"
        @click="providerTab = 'layanan'"
      >
        🛠️ Kelola Layanan & Tarif ({{ currentProviderWorker.services.length }})
      </button>
      <button
        :class="['pill-tab', { active: providerTab === 'ulasan' }]"
        @click="providerTab = 'ulasan'"
      >
        ⭐ Ulasan Pelanggan ({{ currentProviderWorker.reviews.length }})
      </button>
    </div>

    <!-- TAB 1: PESANAN MASUK & UPDATE PROGRES -->
    <div v-if="providerTab === 'pesanan'">
      <div
        v-if="myOrders.length === 0"
        class="bk-card tw:text-center tw:[padding:32px] tw:text-[color:var(--bk-muted)]"
      >
        Belum ada pesanan yang masuk untuk layanan Anda.
      </div>

      <div class="workers-web-grid">
        <div v-for="ord in myOrders" :key="ord.id" class="bk-card">
          <div class="tw:flex tw:justify-between tw:mb-[6px]">
            <strong>{{ ord.id }} • {{ ord.customerName }}</strong>
            <span class="bk-chip">{{ ord.workStage }}</span>
          </div>

          <h4 class="tw:text-[length:16px] tw:mb-[4px]">
            {{ ord.serviceName }}
          </h4>
          <p
            class="tw:text-[length:13px] tw:text-[color:var(--bk-green)] tw:font-bold"
          >
            Hak Pendapatan Mitra: {{ formatRp(ord.serviceFee + ord.travelFee) }}
            <small class="tw:text-[color:var(--bk-muted)]"
              >({{ ord.paymentStatus }})</small
            >
          </p>
          <p class="tw:text-[length:12px] tw:text-[color:#334155] tw:mt-[6px]">
            📍 {{ ord.address }}
          </p>
          <p
            class="tw:text-[length:12px] tw:text-[color:var(--bk-muted)] tw:mt-[2px]"
          >
            📝 Catatan: {{ ord.note }}
          </p>

          <div
            v-if="ord.status === 'Dalam Proses'"
            class="tw:flex tw:flex-wrap tw:gap-[8px] tw:mt-[12px]"
          >
            <button
              class="btn-bk-outline"
              @click="
                updateStage(
                  ord,
                  'Menuju Lokasi',
                  `${currentProviderWorker.name} sedang dalam perjalanan menuju lokasi pelanggan...`,
                )
              "
            >
              🛵 Berangkat ke Lokasi
            </button>
            <button
              class="btn-bk-outline"
              @click="
                updateStage(
                  ord,
                  'Sedang Dikerjakan',
                  `${currentProviderWorker.name} sudah tiba dan sedang mengerjakan layanan.`,
                )
              "
            >
              🔧 Mulai Pengerjaan
            </button>
            <button
              class="btn-bk sm"
              @click="
                updateStage(
                  ord,
                  'Selesai',
                  'Pekerjaan telah diselesaikan oleh penyedia jasa.',
                  true,
                )
              "
            >
              ✔ Selesaikan Pekerjaan
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: KELOLA LAYANAN & TARIF MITRA -->
    <div v-else-if="providerTab === 'layanan'" class="two-col-web">
      <div class="bk-card">
        <h3 class="tw:mb-[12px]">＋ Tambah Sub-Layanan Jasa</h3>
        <div class="tw:flex tw:flex-col tw:gap-[10px]">
          <div>
            <label class="field-label">Nama Layanan</label>
            <input
              v-model="newServiceName"
              type="text"
              class="bk-input"
              placeholder="Contoh: Perawatan Taman Hias"
            />
          </div>
          <div class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[10px]">
            <div>
              <label class="field-label">Tarif Jasa (Rp)</label>
              <input v-model="newServicePrice" type="number" class="bk-input" />
            </div>
            <div>
              <label class="field-label">Satuan Hitung</label>
              <select v-model="newServiceUnit" class="bk-input">
                <option value="layanan">per layanan</option>
                <option value="M²">per M² (Luas Area)</option>
                <option value="unit">per unit</option>
                <option value="sesi">per sesi</option>
              </select>
            </div>
          </div>
          <button class="btn-bk full" @click="addService">
            Simpan Layanan
          </button>
        </div>
      </div>

      <div class="tw:flex tw:flex-col tw:gap-[10px]">
        <div
          v-for="srv in currentProviderWorker.services"
          :key="srv.id"
          class="bk-card tw:flex tw:justify-between tw:items-center"
        >
          <div>
            <strong>{{ srv.name }}</strong>
            <small class="tw:block tw:text-[color:var(--bk-green)]"
              >{{ formatRp(srv.price) }} / {{ srv.unit }}</small
            >
          </div>
          <button
            class="btn-bk-danger"
            @click="
              currentProviderWorker.services =
                currentProviderWorker.services.filter((x) => x.id !== srv.id)
            "
          >
            Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- TAB 3: ULASAN PELANGGAN -->
    <div v-else class="workers-web-grid">
      <div
        v-if="currentProviderWorker.reviews.length === 0"
        class="bk-card tw:text-[color:var(--bk-muted)]"
      >
        Belum ada ulasan dari pelanggan.
      </div>
      <div
        v-for="(rev, idx) in currentProviderWorker.reviews"
        :key="idx"
        class="bk-card"
      >
        <div class="tw:flex tw:justify-between">
          <strong>{{ rev.user }}</strong>
          <small class="tw:text-[color:var(--bk-muted)]">{{ rev.date }}</small>
        </div>
        <div class="tw:[margin:4px_0]">{{ "⭐".repeat(rev.stars) }}</div>
        <p class="tw:text-[length:13px] tw:text-[color:#334155]">
          {{ rev.comment }}
        </p>
      </div>
    </div>
  </div>
</template>
