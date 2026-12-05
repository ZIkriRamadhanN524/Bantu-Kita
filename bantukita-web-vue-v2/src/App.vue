<script setup>
import { useBantuKitaStore } from "./composables/useBantuKitaStore";
import LoginView from "./components/LoginView.vue";
import HomeView from "./components/HomeView.vue";
import WorkersView from "./components/WorkersView.vue";
import ActivityView from "./components/ActivityView.vue";
import ChatNotifView from "./components/ChatNotifView.vue";
import ProviderDashboardView from "./components/ProviderDashboardView.vue";
import ProfileAdminView from "./components/ProfileAdminView.vue";

const { activeTab, currentUser, toastMessage, unreadBadgeCount, logoutUser } =
  useBantuKitaStore();
</script>

<template>
  <!-- Toast Notifikasi Global -->
  <div v-if="toastMessage" class="bk-toast-banner">✅ {{ toastMessage }}</div>

  <!-- Halaman Login / Mendaftar jika belum ada sesi aktif -->
  <LoginView v-if="!currentUser" />

  <!-- Aplikasi Utama setelah Login sesuai Role (Pengguna / Penyedia Jasa / Admin) -->
  <div v-else class="web-app-shell">
    <header class="bk-topbar">
      <div class="bk-topbar-inner">
        <div
          class="bk-brand"
          @click="
            activeTab = currentUser.role === 'pengguna' ? 'home' : 'dashboard'
          "
        >
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
            <circle
              cx="18"
              cy="18"
              r="16"
              stroke="#15803d"
              stroke-width="2.5"
            />
            <circle cx="18" cy="13" r="3" fill="#15803d" />
            <path
              d="M13 24C13 20.5 15.2 18.5 18 18.5C20.8 18.5 23 20.5 23 24"
              stroke="#15803d"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <circle cx="10" cy="15" r="2.2" fill="#0f766e" />
            <circle cx="26" cy="15" r="2.2" fill="#0f766e" />
          </svg>
          <span class="bk-brand-name">bantukita</span>
          <span class="bk-role-pill">{{ currentUser.role.toUpperCase() }}</span>
        </div>

        <div class="bk-topbar-actions">
          <span
            class="tw:text-[length:13px] tw:font-bold tw:text-[color:#14532d]"
          >
            Halo, {{ currentUser.name.split(" ")[0] }}
          </span>
          <button class="btn-bk-outline" @click="logoutUser">🚪 Keluar</button>
        </div>
      </div>
    </header>

    <!-- Konten Utama per Role -->
    <main :key="currentUser.id" class="tw:[flex:1]">
      <!-- ROLE 1: PENGGUNA (PENCARI JASA) -->
      <template v-if="currentUser.role === 'pengguna'">
        <HomeView v-if="activeTab === 'home'" />
        <ActivityView v-else-if="activeTab === 'activity'" />
        <WorkersView v-else-if="activeTab === 'workers'" />
        <ChatNotifView v-else-if="activeTab === 'notif'" />
        <ProfileAdminView v-else-if="activeTab === 'profile'" />
      </template>

      <!-- ROLE 2: PENYEDIA JASA (MITRA) -->
      <template v-else-if="currentUser.role === 'penyedia'">
        <ProviderDashboardView v-if="activeTab === 'dashboard'" />
        <ChatNotifView v-else-if="activeTab === 'notif'" />
        <ProfileAdminView v-else-if="activeTab === 'profile'" />
      </template>

      <!-- ROLE 3: ADMIN -->
      <template v-else-if="currentUser.role === 'admin'">
        <ProfileAdminView
          v-if="activeTab === 'dashboard' || activeTab === 'profile'"
        />
        <ChatNotifView v-else-if="activeTab === 'notif'" />
      </template>
    </main>

    <!-- Bottom Navigation Dock Dinamis sesuai Role -->
    <nav v-if="currentUser.role === 'pengguna'" class="bk-bottom-dock">
      <button
        :class="['dock-nav-item', { active: activeTab === 'home' }]"
        @click="activeTab = 'home'"
      >
        <span>🏠</span>
        <small>Home</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'activity' }]"
        @click="activeTab = 'activity'"
      >
        <span>🕒</span>
        <small>Aktivitas</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'workers' }]"
        @click="activeTab = 'workers'"
      >
        <span>🛠️</span>
        <small>Pekerja</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'notif' }]"
        @click="activeTab = 'notif'"
      >
        <span>
          🔔<em v-if="unreadBadgeCount > 0" class="badge-count tw:not-italic">{{
            unreadBadgeCount
          }}</em>
        </span>
        <small>Pesan</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'profile' }]"
        @click="activeTab = 'profile'"
      >
        <span>👤</span>
        <small>Akun</small>
      </button>
    </nav>

    <nav
      v-else-if="currentUser.role === 'penyedia'"
      class="bk-bottom-dock tw:grid-cols-[repeat(3,1fr)] tw:max-w-[480px]"
    >
      <button
        :class="['dock-nav-item', { active: activeTab === 'dashboard' }]"
        @click="activeTab = 'dashboard'"
      >
        <span>👷</span>
        <small>Kerja & Layanan</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'notif' }]"
        @click="activeTab = 'notif'"
      >
        <span>💬</span>
        <small>Chat & Notif</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'profile' }]"
        @click="activeTab = 'profile'"
      >
        <span>👤</span>
        <small>Profil Mitra</small>
      </button>
    </nav>

    <nav
      v-else
      class="bk-bottom-dock tw:grid-cols-[repeat(2,1fr)] tw:max-w-[360px]"
    >
      <button
        :class="['dock-nav-item', { active: activeTab === 'dashboard' }]"
        @click="activeTab = 'dashboard'"
      >
        <span>🛡️</span>
        <small>Panel Admin</small>
      </button>
      <button
        :class="['dock-nav-item', { active: activeTab === 'notif' }]"
        @click="activeTab = 'notif'"
      >
        <span>🔔</span>
        <small>Notifikasi</small>
      </button>
    </nav>
  </div>
</template>
