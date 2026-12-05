<script setup>
import { ref, computed } from "vue";
import {
  useBantuKitaStore,
  encryptVigenere,
} from "../composables/useBantuKitaStore";

const { loginUser, registerUser, categories } = useBantuKitaStore();

const authMode = ref("login"); // 'login' | 'register'
const errorMsg = ref("");

// Form Login
const loginEmail = ref("verlitaanpur@gmail.com");
const loginPassword = ref("123456");

// Form Register
const regRole = ref("pengguna"); // 'pengguna' | 'penyedia'
const regName = ref("");
const regEmail = ref("");
const regPassword = ref("");
const regPhone = ref("");
const regGender = ref("Perempuan");
const regAddress = ref("");
const regCategory = ref("Tukang Kebun");
const regServiceName = ref("");
const regServicePrice = ref(50000);
const regBio = ref("");

const liveVigenerePreview = computed(() => {
  const src =
    authMode.value === "login" ? loginPassword.value : regPassword.value;
  return src ? encryptVigenere(src) : "-";
});

function handleLogin() {
  errorMsg.value = "";
  const res = loginUser(loginEmail.value, loginPassword.value);
  if (!res.ok) {
    errorMsg.value = res.message;
  }
}

function handleRegister() {
  errorMsg.value = "";
  if (
    !regName.value.trim() ||
    !regEmail.value.trim() ||
    !regPassword.value.trim()
  ) {
    errorMsg.value = "Nama lengkap, email, dan kata sandi wajib diisi!";
    return;
  }
  const res = registerUser({
    role: regRole.value,
    name: regName.value,
    email: regEmail.value,
    password: regPassword.value,
    phone: regPhone.value,
    gender: regGender.value,
    address: regAddress.value,
    category: regCategory.value,
    serviceName: regServiceName.value,
    servicePrice: regServicePrice.value,
    bio: regBio.value,
  });
  if (!res.ok) {
    errorMsg.value = res.message;
  }
}

function quickLogin(email, pass) {
  loginEmail.value = email;
  loginPassword.value = pass;
  handleLogin();
}
</script>

<template>
  <div
    class="tw:min-h-screen tw:[background:linear-gradient(135deg,#c6f6d5_0%,#ecfdf5_55%,#e0f2fe_100%)] tw:flex tw:items-center tw:justify-center tw:p-6"
  >
    <div
      class="tw:w-full tw:max-w-245 tw:[background:var(--bk-white)] tw:[border:1.5px_solid_var(--bk-mint-dark)] tw:rounded-[28px] tw:overflow-hidden tw:grid tw:grid-cols-[1fr_1.1fr] tw:[box-shadow:0_24px_60px_rgba(20,83,45,0.14)] tw:tablet:grid-cols-[1fr]"
    >
      <!-- Sisi Kiri: Identitas BantuKita & Akun Demo 3 Role -->
      <div
        class="tw:[background:linear-gradient(160deg,#c6f6d5_0%,#9ae6b4_100%)] tw:p-9 tw:flex tw:flex-col tw:justify-between"
      >
        <div>
          <div class="tw:flex tw:items-center tw:gap-3 tw:mb-4.5">
            <svg width="44" height="44" viewBox="0 0 36 36" fill="none">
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
            <div>
              <h2 class="tw:text-[24px] tw:font-extrabold tw:text-(--bk-green)">
                bantukita
              </h2>
              <small class="tw:text-(--bk-teal) tw:font-bold"
                >Platform Jasa Profesional</small
              >
            </div>
          </div>

          <p class="tw:text-[13px] tw:text-[#14532d] tw:leading-[1.55] tw:mb-4">
            Menghubungkan <strong>Pengguna (Pencari Jasa)</strong> dengan
            <strong>Penyedia Jasa Lokal</strong> secara cepat, aman, dan
            terverifikasi oleh <strong>Admin</strong>.
          </p>

          <strong class="tw:text-[12px] tw:text-[#064e3b]"
            >⚡ Masuk Cepat Akun Demo (3 Peran):</strong
          >
          <div class="tw:grid tw:grid-cols-[1fr] tw:gap-2 tw:mt-3.5">
            <button
              class="demo-login-pill"
              @click="quickLogin('verlitaanpur@gmail.com', '123456')"
            >
              <div>
                <strong class="tw:block tw:text-[12px]"
                  >👤 Pengguna (Pencari Jasa)</strong
                >
                <small class="tw:text-[11px] tw:text-(--bk-muted)"
                  >Verlita Ananta • verlitaanpur@gmail.com</small
                >
              </div>
              <span class="bk-chip">Login</span>
            </button>

            <button
              class="demo-login-pill"
              @click="quickLogin('paijo@bantukita.id', '123456')"
            >
              <div>
                <strong class="tw:block tw:text-[12px]"
                  >👷 Penyedia Jasa (Mitra)</strong
                >
                <small class="tw:text-[11px] tw:text-(--bk-muted)"
                  >Paijo Silalahi (Kebun) • paijo@bantukita.id</small
                >
              </div>
              <span class="bk-chip">Login</span>
            </button>

            <button
              class="demo-login-pill"
              @click="quickLogin('rahim@bantukita.id', '123456')"
            >
              <div>
                <strong class="tw:block tw:text-[12px]"
                  >👨‍💻 Penyedia Jasa (Elektronik)</strong
                >
                <small class="tw:text-[11px] tw:text-(--bk-muted)"
                  >Rahim Firmansyah • rahim@bantukita.id</small
                >
              </div>
              <span class="bk-chip">Login</span>
            </button>

            <button
              class="demo-login-pill"
              @click="quickLogin('admin@bantukita.id', 'admin123')"
            >
              <div>
                <strong class="tw:block tw:text-[12px]"
                  >🛡️ Administrator Sistem</strong
                >
                <small class="tw:text-[11px] tw:text-(--bk-muted)"
                  >Admin BantuKita • admin@bantukita.id</small
                >
              </div>
              <span class="bk-chip">Login</span>
            </button>
          </div>
        </div>

        <div
          class="tw:mt-4.5 tw:[background:rgba(255,255,255,0.72)] tw:p-[10px_12px] tw:rounded-xl tw:text-[11px] tw:text-[#14532d]"
        >
          🔐 Enkripsi Kata Sandi Vigenère Cipher (Kunci E=4, F=5, G=6, H=7):
          <code class="tw:block tw:mt-0.75 tw:font-extrabold">{{
            liveVigenerePreview
          }}</code>
        </div>
      </div>

      <!-- Sisi Kanan: Form Login & Mendaftar -->
      <div class="tw:p-9 tw:[background:var(--bk-white)]">
        <div class="tw:flex tw:gap-2 tw:mb-5">
          <button
            :class="['pill-tab', { active: authMode === 'login' }]"
            class="tw:flex-1"
            @click="
              authMode = 'login';
              errorMsg = '';
            "
          >
            Masuk (Login)
          </button>
          <button
            :class="['pill-tab', { active: authMode === 'register' }]"
            class="tw:flex-1"
            @click="
              authMode = 'register';
              errorMsg = '';
            "
          >
            Mendaftar Akun Baru
          </button>
        </div>

        <div
          v-if="errorMsg"
          class="tw:[background:#fee2e2] tw:text-[#b91c1c] tw:p-[10px_14px] tw:rounded-xl tw:text-[12px] tw:font-bold tw:mb-3.5"
        >
          ⚠️ {{ errorMsg }}
        </div>

        <!-- FORM LOGIN -->
        <form
          v-if="authMode === 'login'"
          @submit.prevent="handleLogin"
          class="tw:flex tw:flex-col tw:gap-3"
        >
          <div>
            <h2 class="tw:text-[22px] tw:mb-1">Login Akun</h2>
            <small class="tw:text-(--bk-muted)"
              >Masuk sebagai Pengguna, Penyedia Jasa, atau Admin</small
            >
          </div>

          <div>
            <label class="field-label">Alamat Email</label>
            <input
              v-model="loginEmail"
              type="email"
              class="bk-input"
              placeholder="contoh: verlitaanpur@gmail.com"
              required
            />
          </div>

          <div>
            <label class="field-label">Kata Sandi</label>
            <input
              v-model="loginPassword"
              type="password"
              class="bk-input"
              placeholder="Masukkan kata sandi..."
              required
            />
          </div>

          <button type="submit" class="btn-bk full tw:mt-1.5">
            Masuk Sekarang →
          </button>

          <p class="tw:text-center tw:text-[12px] tw:text-(--bk-muted) tw:mt-2">
            Belum mempunyai akun?
            <button
              type="button"
              class="tw:[background:none] tw:[border:none] tw:text-(--bk-green) tw:font-extrabold tw:cursor-pointer"
              @click="authMode = 'register'"
            >
              Mendaftar di sini
            </button>
          </p>
        </form>

        <!-- FORM REGISTER -->
        <form
          v-else
          @submit.prevent="handleRegister"
          class="tw:flex tw:flex-col tw:gap-2.5"
        >
          <div>
            <h2 class="tw:text-[20px] tw:mb-0.5">Mendaftar Akun Baru</h2>
            <small class="tw:text-(--bk-muted)"
              >Pilih peran pendaftaran Anda di BantuKita</small
            >
          </div>

          <div class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-2 tw:mb-4">
            <button
              type="button"
              :class="['role-choice-btn', { active: regRole === 'pengguna' }]"
              @click="regRole = 'pengguna'"
            >
              <strong class="tw:block tw:text-[12px]">👤 Pengguna</strong>
              <small class="tw:text-[10px] tw:text-(--bk-muted)"
                >Pencari Jasa</small
              >
            </button>
            <button
              type="button"
              :class="['role-choice-btn', { active: regRole === 'penyedia' }]"
              @click="regRole = 'penyedia'"
            >
              <strong class="tw:block tw:text-[12px]">👷 Penyedia Jasa</strong>
              <small class="tw:text-[10px] tw:text-(--bk-muted)"
                >Mitra Pekerja</small
              >
            </button>
          </div>

          <div class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-2">
            <div>
              <label class="field-label">Nama Lengkap</label>
              <input
                v-model="regName"
                type="text"
                class="bk-input"
                placeholder="Nama lengkap"
                required
              />
            </div>
            <div>
              <label class="field-label">No. Handphone</label>
              <input
                v-model="regPhone"
                type="text"
                class="bk-input"
                placeholder="0812..."
              />
            </div>
          </div>

          <div class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-2">
            <div>
              <label class="field-label">Alamat Email</label>
              <input
                v-model="regEmail"
                type="email"
                class="bk-input"
                placeholder="email@domain.com"
                required
              />
            </div>
            <div>
              <label class="field-label">Kata Sandi</label>
              <input
                v-model="regPassword"
                type="password"
                class="bk-input"
                placeholder="Minimal 6 karakter"
                required
              />
            </div>
          </div>

          <!-- Field Tambahan Khusus Penyedia Jasa -->
          <div
            v-if="regRole === 'penyedia'"
            class="tw:[background:var(--bk-mint-soft)] tw:p-2.5 tw:rounded-xl tw:flex tw:flex-col tw:gap-2"
          >
            <strong class="tw:text-[12px] tw:text-(--bk-green)"
              >Detail Keahlian Penyedia Jasa:</strong
            >
            <div class="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-2">
              <select v-model="regCategory" class="bk-input">
                <option v-for="c in categories" :key="c.name" :value="c.name">
                  {{ c.name }}
                </option>
              </select>
              <input
                v-model="regServicePrice"
                type="number"
                class="bk-input"
                placeholder="Tarif Jasa (Rp)"
              />
            </div>
            <input
              v-model="regServiceName"
              type="text"
              class="bk-input"
              placeholder="Nama Layanan (misal: Servis AC / Potong Rumput)"
            />
          </div>

          <div>
            <label class="field-label">Alamat Lengkap</label>
            <input
              v-model="regAddress"
              type="text"
              class="bk-input"
              placeholder="Jl. Kaharuddin Nst, Pekanbaru..."
            />
          </div>

          <button type="submit" class="btn-bk full">Bergabung Sekarang</button>
        </form>
      </div>
    </div>
  </div>
</template>
