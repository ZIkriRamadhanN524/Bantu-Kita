<script setup>
import { ref, computed } from "vue";
import { useBantuKitaStore } from "../composables/useBantuKitaStore";

const { orders, formatRp, submitRating, openWorkerProfile, showToast } =
  useBantuKitaStore();

const statusFilter = ref("Dalam Proses");
const detailOrderId = ref("");
const starInput = ref(5);
const commentInput = ref("");

const filteredOrders = computed(() =>
  orders.value.filter((o) => o.status === statusFilter.value),
);
const activeDetail = computed(
  () => orders.value.find((o) => o.id === detailOrderId.value) || null,
);

function viewDetail(ord) {
  detailOrderId.value = ord.id;
  starInput.value = ord.userRating || 5;
  commentInput.value = ord.userReview || "";
}

function cancelOrder(ord) {
  ord.status = "Dibatalkan";
  ord.workStage = "Dibatalkan";
  ord.estimateText = "Pesanan dibatalkan oleh pengguna.";
  showToast(`Pesanan ${ord.id} telah dibatalkan.`);
}

function handleRateSubmit() {
  if (!activeDetail.value) return;
  submitRating(activeDetail.value, starInput.value, commentInput.value);
}
</script>

<template>
  <div class="bk-container">
    <!-- ==================== DETAIL PESANAN ==================== -->
    <div v-if="activeDetail">
      <div class="section-header">
        <button class="btn-bk-outline" @click="detailOrderId = ''">
          ← Kembali ke Aktivitas
        </button>
        <span class="bk-chip"
          >{{ activeDetail.status }} • {{ activeDetail.id }}</span
        >
      </div>

      <div class="two-col-web">
        <div class="bk-card">
          <div
            class="tw:[background:var(--bk-mint)] tw:text-[color:var(--bk-green)] tw:font-extrabold tw:[padding:10px_14px] tw:rounded-[12px] tw:mb-[14px]"
          >
            {{
              activeDetail.status === "Riwayat"
                ? "Pesanan Selesai"
                : activeDetail.workStage
            }}
          </div>

          <small class="tw:text-[color:var(--bk-muted)]"
            >Info Perjalanan & Mitra</small
          >
          <h3 class="tw:[margin:2px_0]">
            {{ activeDetail.workerName }} ({{ activeDetail.category }})
          </h3>
          <p class="tw:text-[length:13px] tw:text-[color:#334155]">
            {{ activeDetail.originInfo }}
          </p>
          <p
            class="tw:text-[length:13px] tw:text-[color:var(--bk-green)] tw:font-bold tw:[margin:6px_0]"
          >
            {{ activeDetail.estimateText }}
          </p>
          <small class="tw:text-[color:var(--bk-muted)]"
            >Waktu Pesan: {{ activeDetail.date }}</small
          >

          <hr
            class="tw:[border-top:1px_dashed_var(--bk-border)] tw:[margin:14px_0] tw:[border-right:none] tw:[border-bottom:none] tw:[border-left:none]"
          />

          <small class="tw:text-[color:var(--bk-muted)]">Alamat Pemesan</small>
          <p class="tw:text-[length:13px] tw:mt-[4px]">
            📍 {{ activeDetail.address }}
          </p>
        </div>

        <div class="bk-card">
          <h3 class="tw:mb-[10px]">Detail Jasa & Struk Pembayaran</h3>
          <div class="receipt-line">
            <strong>{{ activeDetail.serviceName }}</strong>
            <strong>{{ formatRp(activeDetail.totalCost) }}</strong>
          </div>
          <div class="receipt-line">
            <span>Metode Pembayaran</span>
            <span
              >{{ activeDetail.paymentMethod }} ({{
                activeDetail.bankDetail
              }})</span
            >
          </div>
          <div class="receipt-line">
            <span>Nomor Referensi</span>
            <code>{{ activeDetail.transactionRef }}</code>
          </div>
          <div class="receipt-line">
            <span>Status Pembayaran</span>
            <span class="bk-chip">{{ activeDetail.paymentStatus }}</span>
          </div>

          <div v-if="activeDetail.status === 'Riwayat'" class="tw:mt-[16px]">
            <h4>Beri Rating & Ulasan</h4>
            <div class="tw:flex tw:gap-[6px] tw:[margin:8px_0]">
              <button
                v-for="s in 5"
                :key="s"
                class="tw:text-[length:28px] tw:[background:none] tw:[border:none] tw:cursor-pointer"
                :class="
                  s <= starInput ? 'tw:text-[#f59e0b]' : 'tw:text-[#cbd5e1]'
                "
                @click="starInput = s"
              >
                ★
              </button>
            </div>
            <input
              v-model="commentInput"
              type="text"
              class="bk-input"
              placeholder="Tulis ulasan pengalaman Anda..."
            />
            <div class="tw:flex tw:gap-[10px] tw:mt-[12px]">
              <button class="btn-bk" @click="handleRateSubmit">
                Simpan Ulasan
              </button>
              <button
                class="btn-bk-outline"
                @click="openWorkerProfile(activeDetail.workerId)"
              >
                Pesan Lagi
              </button>
            </div>
          </div>

          <div
            v-else-if="activeDetail.status === 'Dalam Proses'"
            class="tw:mt-[16px] tw:flex tw:gap-[10px]"
          >
            <button class="btn-bk-danger" @click="cancelOrder(activeDetail)">
              Batalkan Pesanan
            </button>
            <button
              class="btn-bk-outline"
              @click="openWorkerProfile(activeDetail.workerId)"
            >
              Pesan Lagi
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== DAFTAR AKTIVITAS ==================== -->
    <div v-else>
      <div class="section-header">
        <h2>Aktivitas Pesanan</h2>
        <div class="tw:flex tw:gap-[8px]">
          <button
            v-for="tab in ['Dalam Proses', 'Riwayat', 'Dibatalkan']"
            :key="tab"
            :class="['pill-tab', { active: statusFilter === tab }]"
            @click="statusFilter = tab"
          >
            {{ tab }}
          </button>
        </div>
      </div>

      <div
        v-if="filteredOrders.length === 0"
        class="bk-card tw:text-center tw:[padding:36px] tw:text-[color:var(--bk-muted)]"
      >
        Belum ada pesanan pada status <strong>{{ statusFilter }}</strong
        >.
      </div>

      <div class="workers-web-grid">
        <div v-for="ord in filteredOrders" :key="ord.id" class="bk-card">
          <div class="tw:flex tw:justify-between tw:mb-[8px]">
            <small class="tw:text-[color:var(--bk-muted)]"
              >{{ ord.date }} • {{ ord.id }}</small
            >
            <strong class="tw:text-[color:var(--bk-green)]">{{
              formatRp(ord.totalCost)
            }}</strong>
          </div>

          <div class="tw:flex tw:gap-[6px] tw:items-center">
            <span class="bk-chip">{{ ord.category }}</span>
            <span class="bk-chip warn">{{ ord.workStage }}</span>
          </div>
          <h4 class="tw:text-[length:16px] tw:[margin:6px_0]">
            {{ ord.serviceName }}
          </h4>
          <p class="tw:text-[length:13px] tw:text-[color:#334155]">
            ✅ {{ ord.workerName }} • Bayar: {{ ord.paymentStatus }}
          </p>
          <small class="tw:block tw:text-[color:var(--bk-muted)] tw:mt-[4px]">{{
            ord.estimateText
          }}</small>

          <div class="tw:mt-[12px] tw:flex tw:justify-end">
            <button class="btn-bk sm" @click="viewDetail(ord)">Detail</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
