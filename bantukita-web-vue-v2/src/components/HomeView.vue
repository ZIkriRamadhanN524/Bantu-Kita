<script setup>
import { useBantuKitaStore } from "../composables/useBantuKitaStore";

const {
  categories,
  workers,
  orders,
  searchQuery,
  activeTab,
  navigateCategory,
  openWorkerProfile,
} = useBantuKitaStore();

function submitSearch() {
  activeTab.value = "workers";
}
</script>

<template>
  <div class="bk-container">
    <!-- Hero Banner Web Berbasis Mint Green -->
    <section class="bk-hero-banner">
      <div>
        <span class="bk-chip tw:mb-[10px]"
          >Platform Jasa Profesional Pekanbaru</span
        >
        <h1>Selamat datang di BantuKita</h1>
        <p>
          Temukan dan panggil penyedia jasa terpercaya mulai dari Tukang Kebun,
          Mekanik, Kesehatan, hingga Elektronik langsung ke rumah Anda.
        </p>

        <div class="bk-search-bar">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari bantuan (potong rumput, tambal ban, cek tensi, kulkas...)"
            @keyup.enter="submitSearch"
          />
          <button class="bk-search-submit" @click="submitSearch">
            🔍 Cari Bantuan
          </button>
        </div>
      </div>

      <div class="bk-hero-stats">
        <div class="hero-stat-box">
          <strong>{{ workers.length }} Mitra</strong>
          <span>Terverifikasi & Aktif</span>
        </div>
        <div class="hero-stat-box">
          <strong>9 Kategori</strong>
          <span>Layanan Harian & Darurat</span>
        </div>
        <div class="hero-stat-box">
          <strong
            >{{
              orders.filter((o) => o.status === "Dalam Proses").length
            }}
            Aktif</strong
          >
          <span>Pesanan Dalam Proses</span>
        </div>
        <div class="hero-stat-box">
          <strong>4.8 ⭐</strong>
          <span>Rata-rata Kepuasan</span>
        </div>
      </div>
    </section>

    <!-- Grid 9 Kategori -->
    <section>
      <div class="section-header">
        <h2>Kategori Layanan</h2>
        <button class="btn-bk-outline" @click="navigateCategory('Semua')">
          Semua Kategori
        </button>
      </div>

      <div class="cat-grid-web">
        <button
          v-for="cat in categories"
          :key="cat.name"
          class="cat-card-item"
          @click="navigateCategory(cat.name)"
        >
          <div class="cat-icon-box">{{ cat.icon }}</div>
          <span>{{ cat.name }}</span>
        </button>
      </div>
    </section>

    <!-- Pekerja Terpopuler -->
    <section>
      <div class="section-header">
        <h2>Pekerja Terpopuler</h2>
        <button class="btn-bk-outline" @click="navigateCategory('Semua')">
          Lihat Semua Pekerja →
        </button>
      </div>

      <div class="popular-web-grid">
        <div
          v-for="w in workers.slice(0, 4)"
          :key="w.id"
          class="popular-worker-card"
          @click="openWorkerProfile(w.id)"
        >
          <div>
            <div class="tw:flex tw:justify-between tw:[align-items:flex-start]">
              <div class="worker-avatar-lg">{{ w.avatar }}</div>
              <span class="bk-chip">⭐ {{ w.rating }}</span>
            </div>
            <h4 class="tw:text-[length:15px] tw:mb-[2px]">
              {{ w.name }} <span v-if="w.verified">✅</span>
            </h4>
            <small class="tw:text-[color:var(--bk-green)] tw:font-bold"
              >{{ w.category }} • {{ w.distanceKm }} km</small
            >
            <p
              class="tw:text-[length:12px] tw:text-[color:var(--bk-muted)] tw:mt-[8px] tw:[line-height:1.45]"
            >
              {{ w.bio }}
            </p>
          </div>

          <button class="btn-bk sm full tw:mt-[14px]">
            Lihat Layanan & Pesan
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
