<script setup>
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { useBantuKitaStore } from "../composables/useBantuKitaStore";

const {
  workers,
  categories,
  wallets,
  topUpWallet,
  bankAccounts,
  currentUser,
  searchQuery,
  selectedCategory,
  selectedWorkerId,
  formatRp,
  getBookingQuote,
  createBooking,
  showToast,
} = useBantuKitaStore();

const sortBy = ref("default");
const genderFilter = ref("Semua");
const showReviewsModal = ref(false);

// State Checkout & Real Payment Gateway Simulator
const checkoutService = ref(null);
const areaSize = ref(8);
const noteText = ref("");
const paymentChannel = ref("VA"); // 'VA' | 'EWALLET' | 'QRIS' | 'MANUAL'
const selectedWallet = ref("OVO");
const selectedBankId = ref("BCA");

// Simulasi Real Payment Gateway State
const pgModalOpen = ref(false);
const pgProcessing = ref(false);
const pgSecondsLeft = ref(900); // 15 menit countdown
const pgVaNumber = ref("");
const pgInvoiceCode = ref("");
const pgPinInput = ref("");
const pgSimTransferAmount = ref(0);
const manualSenderName = ref("");
const manualRefCode = ref("");
const manualReceiptPreview = ref("");
let timerInterval = null;
let paymentTimeout = null;
let paymentDeadline = 0;
let receiptReader = null;

const activeWorker = computed(
  () => workers.value.find((w) => w.id === selectedWorkerId.value) || null,
);

const filteredWorkers = computed(() => {
  let list = workers.value.filter((w) => {
    const matchCat =
      selectedCategory.value === "Semua" ||
      w.category === selectedCategory.value;
    const matchGender =
      genderFilter.value === "Semua" || w.gender === genderFilter.value;
    const q = searchQuery.value.toLowerCase().trim();
    const matchQuery =
      !q ||
      w.name.toLowerCase().includes(q) ||
      w.category.toLowerCase().includes(q) ||
      w.bio.toLowerCase().includes(q) ||
      w.services.some((s) => s.name.toLowerCase().includes(q));
    return matchCat && matchGender && matchQuery;
  });

  if (sortBy.value === "nearest") {
    list = [...list].sort((a, b) => a.distanceKm - b.distanceKm);
  } else if (sortBy.value === "rating") {
    list = [...list].sort((a, b) => b.rating - a.rating);
  }
  return list;
});

const bookingQuote = computed(() =>
  getBookingQuote(
    activeWorker.value?.id,
    checkoutService.value?.id,
    areaSize.value,
  ),
);
const calculatedServiceFee = computed(() => bookingQuote.value.serviceFee ?? 0);
const calculatedTotal = computed(() => bookingQuote.value.totalCost ?? 0);
const paymentTotal = ref(0);

const formattedCountdown = computed(() => {
  const m = String(Math.floor(pgSecondsLeft.value / 60)).padStart(2, "0");
  const s = String(pgSecondsLeft.value % 60).padStart(2, "0");
  return `${m}:${s}`;
});

const selectedBankObj = computed(() => {
  return (
    bankAccounts.find((b) => b.id === selectedBankId.value) || bankAccounts[0]
  );
});

function openCheckout(service) {
  const quote = getBookingQuote(
    activeWorker.value?.id,
    service.id,
    service.isAreaBased ? 8 : 1,
  );
  if (quote.error) {
    showToast(quote.error);
    return;
  }
  closePaymentGateway();
  checkoutService.value = service;
  areaSize.value = service.isAreaBased ? 8 : 1;
  noteText.value = "";
  paymentChannel.value = "VA";
  manualSenderName.value = currentUser.value?.name || "";
  manualRefCode.value = "";
  manualReceiptPreview.value = "";
}

function launchPaymentGateway() {
  if (!currentUser.value || !activeWorker.value || !checkoutService.value)
    return;
  closePaymentGateway();
  if (bookingQuote.value.error) {
    showToast(bookingQuote.value.error);
    return;
  }
  paymentTotal.value = calculatedTotal.value;
  const bank = selectedBankObj.value;
  const phoneSuffix = (currentUser.value?.phone || "085236848499")
    .replace(/\D/g, "")
    .slice(-10);
  pgVaNumber.value = `${bank.vaPrefix} ${phoneSuffix.slice(0, 4)} ${phoneSuffix.slice(4, 8)} 91`;
  pgInvoiceCode.value =
    "INV-BK-" + Math.floor(1000000 + Math.random() * 9000000);
  pgSimTransferAmount.value = calculatedTotal.value;
  pgPinInput.value = "";
  pgSecondsLeft.value = 900;
  paymentDeadline = Date.now() + pgSecondsLeft.value * 1000;
  pgModalOpen.value = true;

  timerInterval = setInterval(() => {
    if (!paymentIsActive()) return;
    pgSecondsLeft.value = Math.max(
      0,
      Math.ceil((paymentDeadline - Date.now()) / 1000),
    );
  }, 1000);
}

function closePaymentGateway() {
  clearInterval(timerInterval);
  clearTimeout(paymentTimeout);
  timerInterval = null;
  paymentTimeout = null;
  paymentDeadline = 0;
  pgModalOpen.value = false;
  pgProcessing.value = false;
}

function paymentIsActive() {
  if (!pgModalOpen.value) return false;
  if (Date.now() < paymentDeadline) return true;
  closePaymentGateway();
  showToast("Waktu pembayaran habis. Silakan mulai ulang pembayaran.");
  return false;
}

function leaveCheckout() {
  closePaymentGateway();
  checkoutService.value = null;
}

function copyVaNumber() {
  navigator.clipboard?.writeText(pgVaNumber.value.replace(/\s/g, ""));
  showToast(`Nomor Virtual Account ${pgVaNumber.value} disalin!`);
}

function topUpInstant(walletName) {
  if (!topUpWallet(walletName, 150000)) {
    showToast("Top-up simulasi tidak dapat diproses.");
    return;
  }
  showToast(`Top-Up instan +Rp150.000 ke ${walletName} berhasil!`);
}

function handleReceiptUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    manualReceiptPreview.value = String(reader.result || "");
    showToast("Foto bukti transfer berhasil dilampirkan!");
  };
  reader.readAsDataURL(file);
}

function executeSimulatedPayment() {
  if (pgProcessing.value || !paymentIsActive()) return;

  if (
    bookingQuote.value.error ||
    calculatedTotal.value !== paymentTotal.value
  ) {
    closePaymentGateway();
    showToast(
      bookingQuote.value.error ||
        "Total tagihan berubah. Mulai ulang pembayaran.",
    );
    return;
  }

  if (paymentChannel.value === "VA") {
    if (Number(pgSimTransferAmount.value) !== calculatedTotal.value) {
      showToast(
        `Nominal transfer VA harus sesuai tagihan: ${formatRp(calculatedTotal.value)}!`,
      );
      return;
    }
  } else if (paymentChannel.value === "EWALLET") {
    if (pgPinInput.value.length < 6) {
      showToast("Masukkan 6 digit PIN E-Wallet untuk otorisasi pembayaran!");
      return;
    }
    if ((wallets.value[selectedWallet.value] || 0) < calculatedTotal.value) {
      showToast(
        `Saldo ${selectedWallet.value} tidak mencukupi! Silakan klik Top-Up Instan.`,
      );
      return;
    }
  } else if (paymentChannel.value === "MANUAL") {
    if (!manualSenderName.value.trim() || !manualRefCode.value.trim()) {
      showToast("Isi nama pengirim dan nomor referensi transfer manual!");
      return;
    }
  }

  pgProcessing.value = true;
  paymentTimeout = setTimeout(() => {
    paymentTimeout = null;
    if (!paymentIsActive()) return;
    pgProcessing.value = false;

    let methodLabel = "Virtual Account";
    let bankLabel = `${selectedBankObj.value.name} VA (${pgVaNumber.value})`;
    let proofLabel = `Terverifikasi Otomatis • ${pgInvoiceCode.value}`;

    if (paymentChannel.value === "EWALLET") {
      methodLabel = selectedWallet.value;
      bankLabel = `Dompet Digital ${selectedWallet.value}`;
      proofLabel = `PIN Terotorisasi • ${pgInvoiceCode.value}`;
    } else if (paymentChannel.value === "QRIS") {
      methodLabel = "QRIS Instan";
      bankLabel = "QRIS Nasional (GPN / Bank / E-Wallet)";
      proofLabel = `Scan QRIS Berhasil • ${pgInvoiceCode.value}`;
    } else if (paymentChannel.value === "MANUAL") {
      methodLabel = "Transfer Manual";
      bankLabel = `${selectedBankObj.value.name} (${selectedBankObj.value.norek})`;
      proofLabel = `${manualRefCode.value} a.n ${manualSenderName.value}`;
    }

    const ok = createBooking({
      workerId: activeWorker.value.id,
      serviceId: checkoutService.value.id,
      areaSize: areaSize.value,
      totalCost: paymentTotal.value,
      note: noteText.value,
      paymentMethod: methodLabel,
      bankDetail: bankLabel,
      transactionRef: pgInvoiceCode.value,
      transferProof: proofLabel,
      receiptImage: manualReceiptPreview.value,
    });

    if (ok) leaveCheckout();
  }, 1100);
}

watch([currentUser, activeWorker], leaveCheckout, { flush: "sync" });
onBeforeUnmount(closePaymentGateway);
</script>

<template>
  <div class="bk-container">
    <!-- ==================== STEP 3: CHECKOUT & PILIH METODE PEMBAYARAN ==================== -->
    <div v-if="activeWorker && checkoutService">
      <div class="section-header">
        <button class="btn-bk-outline" @click="leaveCheckout">
          ← Kembali ke Layanan
        </button>
        <span class="bk-chip">Checkout & Simulasi Payment Gateway</span>
      </div>

      <div class="checkout-web-grid">
        <!-- Kolom Kiri: Rincian Biaya & Luas Meter -->
        <div class="bk-card">
          <div class="tw:flex tw:items-center tw:gap-[14px] tw:mb-[16px]">
            <div class="worker-avatar-lg tw:mb-[0]">
              {{ activeWorker.avatar }}
            </div>
            <div>
              <h3>{{ activeWorker.name }} ✅</h3>
              <span class="bk-chip">{{ activeWorker.category }}</span>
              <small
                class="tw:block tw:text-[color:var(--bk-muted)] tw:mt-[4px]"
              >
                Estimasi sampai: {{ activeWorker.estimate }} ({{
                  activeWorker.distanceKm
                }}
                km)
              </small>
            </div>
          </div>

          <h4
            class="tw:[background:var(--bk-mint-soft)] tw:[padding:10px_14px] tw:rounded-[12px] tw:mb-[10px]"
          >
            Layanan: {{ checkoutService.name }}
          </h4>

          <div class="receipt-line">
            <span>Biaya Perjalanan</span>
            <strong>{{ formatRp(activeWorker.travelFee) }}</strong>
          </div>

          <div v-if="checkoutService.isAreaBased" class="receipt-line">
            <div>
              <strong>Luas Meter (M²)</strong>
              <small class="tw:block tw:text-[color:var(--bk-muted)]"
                >{{ formatRp(checkoutService.price) }} / M²</small
              >
            </div>
            <div class="stepper-box">
              <button @click="areaSize = Math.max(1, areaSize - 1)">−</button>
              <strong>{{ areaSize }} M²</strong>
              <button @click="areaSize++">＋</button>
            </div>
          </div>

          <div class="receipt-line">
            <span>Biaya Jasa</span>
            <strong>{{ formatRp(calculatedServiceFee) }}</strong>
          </div>

          <div class="receipt-line">
            <span>Biaya Layanan Aplikasi</span>
            <strong>Rp2.000</strong>
          </div>

          <div class="tw:mt-[14px]">
            <label class="field-label"
              >Pesan untuk {{ activeWorker.category }}</label
            >
            <input
              v-model="noteText"
              type="text"
              class="bk-input"
              placeholder="Tinggalkan pesan / detail lokasi Anda..."
            />
          </div>

          <div
            class="tw:mt-[16px] tw:[padding:14px] tw:[background:var(--bk-mint)] tw:rounded-[14px] tw:flex tw:justify-between tw:items-center"
          >
            <strong>Total Pembayaran</strong>
            <strong
              class="tw:text-[length:18px] tw:text-[color:var(--bk-green)]"
              >{{ formatRp(calculatedTotal) }}</strong
            >
          </div>
        </div>

        <!-- Kolom Kanan: Pilih Kanal Pembayaran -->
        <div class="bk-card">
          <h3 class="tw:mb-[12px]">💳 Pilih Kanal Pembayaran</h3>

          <div
            class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[10px] tw:mb-[14px]"
          >
            <button
              :class="['pay-card-btn', { active: paymentChannel === 'VA' }]"
              @click="paymentChannel = 'VA'"
            >
              <strong class="tw:block tw:text-[length:13px]"
                >🏦 Virtual Account</strong
              >
              <small
                class="tw:text-[length:11px] tw:text-[color:var(--bk-muted)]"
                >Nomor VA 16-digit + Cek Otomatis</small
              >
            </button>

            <button
              :class="[
                'pay-card-btn',
                { active: paymentChannel === 'EWALLET' },
              ]"
              @click="paymentChannel = 'EWALLET'"
            >
              <strong class="tw:block tw:text-[length:13px]"
                >📱 E-Wallet (PIN)</strong
              >
              <small
                class="tw:text-[length:11px] tw:text-[color:var(--bk-muted)]"
                >DANA, GoPay, OVO + Verifikasi PIN</small
              >
            </button>

            <button
              :class="['pay-card-btn', { active: paymentChannel === 'QRIS' }]"
              @click="paymentChannel = 'QRIS'"
            >
              <strong class="tw:block tw:text-[length:13px]"
                >📷 QRIS Instan</strong
              >
              <small
                class="tw:text-[length:11px] tw:text-[color:var(--bk-muted)]"
                >Simulasi Scan QR Code Dinamis</small
              >
            </button>

            <button
              :class="['pay-card-btn', { active: paymentChannel === 'MANUAL' }]"
              @click="paymentChannel = 'MANUAL'"
            >
              <strong class="tw:block tw:text-[length:13px]"
                >🧾 Transfer Manual</strong
              >
              <small
                class="tw:text-[length:11px] tw:text-[color:var(--bk-muted)]"
                >Upload Bukti & Verifikasi Admin</small
              >
            </button>
          </div>

          <!-- Opsi Bank untuk VA / Manual -->
          <div
            v-if="paymentChannel === 'VA' || paymentChannel === 'MANUAL'"
            class="tw:[background:var(--bk-mint-soft)] tw:[padding:12px] tw:rounded-[12px] tw:mb-[14px]"
          >
            <label class="field-label">Pilih Bank Tujuan</label>
            <select v-model="selectedBankId" class="bk-input">
              <option v-for="b in bankAccounts" :key="b.id" :value="b.id">
                {{ b.name }} — {{ b.norek }} (a.n {{ b.holder }})
              </option>
            </select>
          </div>

          <!-- Opsi Dompet Digital -->
          <div
            v-if="paymentChannel === 'EWALLET'"
            class="tw:[background:var(--bk-mint-soft)] tw:[padding:12px] tw:rounded-[12px] tw:mb-[14px]"
          >
            <label class="field-label">Pilih Dompet Digital</label>
            <div class="pay-option-grid tw:mb-[8px]">
              <button
                v-for="ew in ['DANA', 'GoPay', 'OVO']"
                :key="ew"
                :class="['pay-card-btn', { active: selectedWallet === ew }]"
                @click="selectedWallet = ew"
              >
                <strong class="tw:block tw:text-[length:12px]">{{ ew }}</strong>
                <small
                  class="tw:text-[length:11px] tw:text-[color:var(--bk-green)]"
                  >{{ formatRp(wallets[ew]) }}</small
                >
              </button>
            </div>
            <button
              type="button"
              class="btn-bk-outline"
              @click="topUpInstant(selectedWallet)"
            >
              + Top-Up Instan {{ selectedWallet }} (+Rp150.000)
            </button>
          </div>

          <button class="btn-bk full" @click="launchPaymentGateway">
            Lanjut ke Simulasi Pembayaran • {{ formatRp(calculatedTotal) }}
          </button>
        </div>
      </div>

      <!-- ==================== MODAL REAL PAYMENT GATEWAY SIMULATOR ==================== -->
      <div
        v-if="pgModalOpen"
        class="bk-modal-backdrop"
        @click.self="closePaymentGateway"
      >
        <div class="bk-modal-card tw:[padding:0] tw:overflow-hidden">
          <div class="pg-header">
            <div>
              <strong class="tw:block tw:text-[length:15px]"
                >BantuKita Payment Gateway</strong
              >
              <small class="tw:text-[length:11px] tw:[opacity:0.85]">{{
                pgInvoiceCode
              }}</small>
            </div>
            <div class="pg-timer-badge">⏱️ {{ formattedCountdown }}</div>
          </div>

          <div class="tw:[padding:20px]">
            <div
              class="tw:flex tw:justify-between tw:items-center tw:pb-[12px] tw:[border-bottom:1px_solid_var(--bk-border)] tw:mb-[14px]"
            >
              <span
                class="tw:text-[length:13px] tw:text-[color:var(--bk-muted)]"
                >Total Tagihan</span
              >
              <strong
                class="tw:text-[length:20px] tw:text-[color:var(--bk-green)]"
                >{{ formatRp(paymentTotal) }}</strong
              >
            </div>

            <!-- SIMULASI 1: VIRTUAL ACCOUNT -->
            <div v-if="paymentChannel === 'VA'">
              <span class="bk-chip"
                >{{ selectedBankObj.name }} Virtual Account</span
              >
              <div class="va-number-display">
                <div>
                  <small
                    class="tw:block tw:text-[length:11px] tw:text-[color:var(--bk-muted)]"
                    >Nomor Virtual Account</small
                  >
                  <strong
                    class="tw:text-[length:17px] tw:[letter-spacing:0.5px]"
                    >{{ pgVaNumber }}</strong
                  >
                </div>
                <button
                  type="button"
                  class="btn-bk-outline"
                  @click="copyVaNumber"
                >
                  📋 Salin
                </button>
              </div>

              <div
                class="tw:[background:var(--bk-mint-soft)] tw:[padding:12px] tw:rounded-[12px] tw:mt-[12px]"
              >
                <strong
                  class="tw:text-[length:12px] tw:text-[color:var(--bk-green)] tw:block tw:mb-[6px]"
                >
                  🏧 Simulator M-Banking / ATM Transfer VA
                </strong>
                <label class="field-label"
                  >Masukkan Nominal Transfer (Rp)</label
                >
                <input
                  v-model.number="pgSimTransferAmount"
                  type="number"
                  class="bk-input"
                />
              </div>
            </div>

            <!-- SIMULASI 2: E-WALLET + PIN -->
            <div v-else-if="paymentChannel === 'EWALLET'">
              <div class="tw:flex tw:justify-between tw:mb-[10px]">
                <span class="bk-chip">{{ selectedWallet }}</span>
                <small class="tw:font-bold tw:text-[color:var(--bk-green)]">
                  Saldo Tersedia: {{ formatRp(wallets[selectedWallet]) }}
                </small>
              </div>
              <label class="field-label"
                >Masukkan 6-Digit PIN {{ selectedWallet }} (Contoh:
                123456)</label
              >
              <input
                v-model="pgPinInput"
                type="password"
                maxlength="6"
                class="bk-input tw:text-center tw:text-[length:18px] tw:[letter-spacing:6px]"
                placeholder="••••••"
              />
            </div>

            <!-- SIMULASI 3: QRIS DINAMIS -->
            <div v-else-if="paymentChannel === 'QRIS'" class="tw:text-center">
              <span class="bk-chip">QRIS Dinamis — PT BantuKita Indonesia</span>
              <div class="qris-mock-box">
                <svg
                  width="136"
                  height="136"
                  viewBox="0 0 100 100"
                  fill="#0f172a"
                >
                  <rect
                    x="5"
                    y="5"
                    width="28"
                    height="28"
                    fill="none"
                    stroke="#0f172a"
                    stroke-width="6"
                  />
                  <rect x="13" y="13" width="12" height="12" />
                  <rect
                    x="67"
                    y="5"
                    width="28"
                    height="28"
                    fill="none"
                    stroke="#0f172a"
                    stroke-width="6"
                  />
                  <rect x="75" y="13" width="12" height="12" />
                  <rect
                    x="5"
                    y="67"
                    width="28"
                    height="28"
                    fill="none"
                    stroke="#0f172a"
                    stroke-width="6"
                  />
                  <rect x="13" y="75" width="12" height="12" />
                  <rect x="42" y="10" width="8" height="8" />
                  <rect x="52" y="22" width="8" height="16" />
                  <rect x="40" y="42" width="20" height="20" fill="#15803d" />
                  <rect x="12" y="45" width="16" height="8" />
                  <rect x="68" y="46" width="22" height="8" />
                  <rect x="45" y="70" width="10" height="22" />
                  <rect x="65" y="68" width="14" height="12" />
                  <rect x="82" y="82" width="12" height="12" />
                </svg>
              </div>
              <small class="tw:text-[color:var(--bk-muted)]">
                Klik tombol di bawah untuk mensimulasikan pemindaian QRIS
                berhasil.
              </small>
            </div>

            <!-- SIMULASI 4: TRANSFER MANUAL + UPLOAD BUKTI -->
            <div
              v-else-if="paymentChannel === 'MANUAL'"
              class="tw:flex tw:flex-col tw:gap-[10px]"
            >
              <div
                class="tw:[background:var(--bk-mint-soft)] tw:[padding:10px_12px] tw:rounded-[12px] tw:text-[length:12px]"
              >
                Transfer ke <strong>{{ selectedBankObj.name }}</strong
                >: <strong>{{ selectedBankObj.norek }}</strong
                ><br />
                Atas Nama: <strong>{{ selectedBankObj.holder }}</strong>
              </div>
              <div>
                <label class="field-label"
                  >Nama Pemilik Rekening Pengirim</label
                >
                <input
                  v-model="manualSenderName"
                  type="text"
                  class="bk-input"
                  placeholder="Nama pengirim..."
                />
              </div>
              <div>
                <label class="field-label"
                  >Nomor Referensi / Catatan Transfer</label
                >
                <input
                  v-model="manualRefCode"
                  type="text"
                  class="bk-input"
                  placeholder="Contoh: TRF-20261203-01"
                />
              </div>
              <div>
                <label class="field-label"
                  >Upload Struk / Bukti Transfer (Opsional)</label
                >
                <input
                  type="file"
                  accept="image/*"
                  class="bk-input"
                  @change="handleReceiptUpload"
                />
                <img
                  v-if="manualReceiptPreview"
                  :src="manualReceiptPreview"
                  alt="Preview Bukti"
                  class="tw:max-h-[110px] tw:mt-[8px] tw:[border:1px_solid_var(--bk-border)]"
                />
              </div>
            </div>

            <div class="tw:flex tw:gap-[10px] tw:mt-[18px]">
              <button
                type="button"
                class="btn-bk-outline"
                @click="closePaymentGateway"
              >
                Batal
              </button>
              <button
                type="button"
                class="btn-bk full"
                :disabled="pgProcessing"
                @click="executeSimulatedPayment"
              >
                {{
                  pgProcessing
                    ? "⏳ Memverifikasi Transaksi..."
                    : paymentChannel === "QRIS"
                      ? "📷 Simulasi Scan & Bayar QRIS"
                      : paymentChannel === "MANUAL"
                        ? "📤 Kirim Bukti ke Admin"
                        : "✅ Konfirmasi Bayar Sekarang"
                }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== STEP 2: DETAIL PEKERJA & DAFTAR SUB-LAYANAN ==================== -->
    <div v-else-if="activeWorker">
      <div class="section-header">
        <button class="btn-bk-outline" @click="selectedWorkerId = ''">
          ← Kembali ke Daftar Pekerja
        </button>
        <button class="btn-bk-outline" @click="showReviewsModal = true">
          ⭐ {{ activeWorker.rating }} • Lihat Review ({{
            activeWorker.reviews.length
          }})
        </button>
      </div>

      <div class="bk-card tw:mb-[20px] tw:flex tw:gap-[18px] tw:items-center">
        <div
          class="worker-avatar-lg tw:mb-[0] tw:w-[80px] tw:h-[80px] tw:text-[length:42px]"
        >
          {{ activeWorker.avatar }}
        </div>
        <div class="tw:[flex:1]">
          <div class="tw:flex tw:items-center tw:gap-[8px] tw:mb-[4px]">
            <h2>
              {{ activeWorker.name }}
              <span v-if="activeWorker.verified">✅</span>
            </h2>
            <span class="bk-chip">{{ activeWorker.category }}</span>
          </div>
          <p
            class="tw:text-[length:13px] tw:text-[color:var(--bk-muted)] tw:mb-[6px]"
          >
            {{ activeWorker.bio }}
          </p>
          <small class="tw:font-bold tw:text-[color:var(--bk-green)]">
            📍 Jarak {{ activeWorker.distanceKm }} km • Estimasi tiba
            {{ activeWorker.estimate }} • Biaya perjalanan
            {{ formatRp(activeWorker.travelFee) }}
          </small>
        </div>
      </div>

      <h3 class="tw:mb-[12px]">Pilih Sub-Layanan Jasa</h3>
      <div class="workers-web-grid">
        <div
          v-for="srv in activeWorker.services"
          :key="srv.id"
          class="bk-card tw:flex tw:justify-between tw:items-center"
        >
          <div>
            <small class="tw:text-[color:#d97706] tw:font-extrabold"
              >⭐ {{ srv.rating }}</small
            >
            <h4 class="tw:text-[length:15px] tw:[margin:2px_0]">
              {{ srv.name }}
            </h4>
            <span class="tw:text-[length:13px] tw:text-[color:var(--bk-muted)]">
              {{ formatRp(srv.price) }} / {{ srv.unit }}
            </span>
          </div>
          <button class="btn-bk sm" @click="openCheckout(srv)">Pesan</button>
        </div>
      </div>

      <div
        v-if="showReviewsModal"
        class="bk-modal-backdrop"
        @click.self="showReviewsModal = false"
      >
        <div class="bk-modal-card">
          <div class="section-header">
            <h3>Review Pelanggan — {{ activeWorker.name }}</h3>
            <button class="btn-bk-outline" @click="showReviewsModal = false">
              Tutup ✕
            </button>
          </div>

          <div
            v-if="activeWorker.reviews.length === 0"
            class="tw:text-[color:var(--bk-muted)] tw:[padding:20px_0]"
          >
            Belum ada ulasan untuk pekerja ini.
          </div>

          <div
            v-for="(rev, i) in activeWorker.reviews"
            :key="i"
            class="tw:[padding:12px_0] tw:[border-bottom:1px_solid_var(--bk-border)]"
          >
            <div class="tw:flex tw:justify-between">
              <strong>{{ rev.user }}</strong>
              <small class="tw:text-[color:var(--bk-muted)]">{{
                rev.date
              }}</small>
            </div>
            <div class="tw:[margin:4px_0]">{{ "⭐".repeat(rev.stars) }}</div>
            <p class="tw:text-[length:13px] tw:text-[color:#334155]">
              {{ rev.comment }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== STEP 1: PENCARIAN & DAFTAR PEKERJA ==================== -->
    <div v-else>
      <div class="section-header">
        <h2>Daftar & Pencarian Pekerja</h2>
        <span class="bk-chip"
          >{{ filteredWorkers.length }} Pekerja Ditemukan</span
        >
      </div>

      <div class="bk-card tw:mb-[18px]">
        <div class="bk-search-bar tw:mb-[12px]">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama pekerja atau keahlian (contoh: Potong Rumput, Tambal Ban, Dokter...)"
          />
        </div>

        <div class="filter-bar-row">
          <button
            :class="['pill-tab', { active: selectedCategory === 'Semua' }]"
            @click="selectedCategory = 'Semua'"
          >
            Semua
          </button>
          <button
            v-for="cat in categories"
            :key="cat.name"
            :class="['pill-tab', { active: selectedCategory === cat.name }]"
            @click="selectedCategory = cat.name"
          >
            {{ cat.icon }} {{ cat.name }}
          </button>
        </div>

        <div class="tw:flex tw:flex-wrap tw:gap-[8px] tw:items-center">
          <small class="tw:font-bold tw:text-[color:var(--bk-muted)]"
            >Urutkan / Filter:</small
          >
          <button
            :class="['pill-tab', { active: sortBy === 'nearest' }]"
            @click="sortBy = sortBy === 'nearest' ? 'default' : 'nearest'"
          >
            📍 Terdekat
          </button>
          <button
            :class="['pill-tab', { active: sortBy === 'rating' }]"
            @click="sortBy = sortBy === 'rating' ? 'default' : 'rating'"
          >
            ⭐ Rating Teratas
          </button>
          <select
            v-model="genderFilter"
            class="bk-input tw:w-auto tw:[padding:6px_12px] tw:rounded-[99px]"
          >
            <option value="Semua">Jenis Kelamin: Semua</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>
      </div>

      <div class="workers-web-grid">
        <div
          v-for="w in filteredWorkers"
          :key="w.id"
          class="bk-card tw:flex tw:justify-between tw:gap-[14px]"
        >
          <div>
            <div class="tw:flex tw:items-center tw:gap-[8px]">
              <h4 class="tw:text-[length:16px]">
                {{ w.name }} <span v-if="w.verified">✅</span>
              </h4>
              <span class="bk-chip">{{ w.category }}</span>
            </div>
            <small class="tw:text-[color:var(--bk-green)] tw:font-bold">
              ⭐ {{ w.rating }} • 📍 {{ w.distanceKm }} km • {{ w.gender }}
            </small>
            <p
              class="tw:text-[length:13px] tw:text-[color:var(--bk-muted)] tw:mt-[6px] tw:[line-height:1.45]"
            >
              {{ w.bio }}
            </p>
          </div>

          <div class="tw:flex tw:flex-col tw:items-center tw:justify-between">
            <div class="worker-avatar-lg tw:mb-[8px]">{{ w.avatar }}</div>
            <button class="btn-bk sm" @click="selectedWorkerId = w.id">
              Pesan
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
