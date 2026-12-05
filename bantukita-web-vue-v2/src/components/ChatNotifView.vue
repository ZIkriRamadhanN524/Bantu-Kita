<script setup>
import { ref, computed, watch } from "vue";
import { useBantuKitaStore } from "../composables/useBantuKitaStore";

const {
  chats,
  notifs,
  currentUser,
  unreadField,
  markChatRead,
  sendChat,
  showToast,
} = useBantuKitaStore();

const sectionMode = ref("chat");
const selectedChatId = ref("");
const messageInput = ref("");

const isProvider = computed(() => currentUser.value?.role === "penyedia");
const currentChat = computed(
  () =>
    chats.value.find((chat) => chat.id === selectedChatId.value) ??
    chats.value[0] ??
    null,
);

watch(
  () => currentUser.value?.id,
  () => {
    selectedChatId.value = "";
    messageInput.value = "";
  },
);

function selectRoom(chat) {
  selectedChatId.value = chat.id;
  messageInput.value = "";
  markChatRead(chat.id);
}

function handleSendMessage() {
  if (currentChat.value && sendChat(currentChat.value.id, messageInput.value)) {
    messageInput.value = "";
  }
}

function markAllRead() {
  notifs.value.forEach((n) => (n.read = true));
  showToast("Semua notifikasi ditandai telah dibaca.");
}
</script>

<template>
  <div class="bk-container">
    <div class="section-header">
      <h2>Obrolan & Notifikasi</h2>
      <div class="tw:flex tw:gap-[8px]">
        <button
          :class="['pill-tab', { active: sectionMode === 'chat' }]"
          @click="sectionMode = 'chat'"
        >
          💬 {{ isProvider ? "Chat Pelanggan" : "Obrolan Pekerja" }}
        </button>
        <button
          :class="['pill-tab', { active: sectionMode === 'notif' }]"
          @click="sectionMode = 'notif'"
        >
          🔔 Notifikasi ({{ notifs.filter((n) => !n.read).length }})
        </button>
      </div>
    </div>

    <!-- ==================== OBROLAN (CHAT) ==================== -->
    <div v-if="sectionMode === 'chat'" class="chat-web-layout">
      <div>
        <button
          v-for="c in chats"
          :key="c.id"
          :class="['chat-item-btn', { active: currentChat?.id === c.id }]"
          @click="selectRoom(c)"
        >
          <div
            class="worker-avatar-lg tw:w-[46px] tw:h-[46px] tw:text-[length:24px] tw:mb-[0]"
          >
            {{ isProvider ? "👩" : c.avatar }}
          </div>
          <div class="tw:[flex:1] tw:min-w-[0]">
            <div class="tw:flex tw:justify-between">
              <strong class="tw:text-[length:13px]">
                {{
                  isProvider
                    ? c.customerName || "Pelanggan BantuKita"
                    : `✅ ${c.workerName}`
                }}
              </strong>
              <small
                class="tw:text-[length:11px] tw:text-[color:var(--bk-muted)]"
                >{{ c.lastDay }}</small
              >
            </div>
            <small class="tw:text-[color:var(--bk-green)] tw:font-bold">{{
              c.category
            }}</small>
            <p
              class="tw:text-[length:12px] tw:text-[color:var(--bk-muted)] tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis"
            >
              {{ c.messages[c.messages.length - 1]?.text }}
            </p>
          </div>
          <span v-if="c[unreadField] > 0" class="badge-count">{{
            c[unreadField]
          }}</span>
        </button>
      </div>

      <div v-if="currentChat" class="bk-card chat-box-panel">
        <div
          class="tw:flex tw:justify-between tw:items-center tw:pb-[12px] tw:[border-bottom:1px_solid_var(--bk-border)]"
        >
          <div>
            <strong>{{
              isProvider
                ? currentChat.customerName || "Pelanggan"
                : `✅ ${currentChat.workerName}`
            }}</strong>
            <small class="tw:block tw:text-[color:var(--bk-green)]"
              >{{ currentChat.category }} • Online</small
            >
          </div>
          <button
            class="btn-bk-outline"
            @click="showToast('Menghubungi via Panggilan Suara...')"
          >
            📞 Telepon
          </button>
        </div>

        <div class="chat-scroll-area">
          <div
            v-for="(m, idx) in currentChat.messages"
            :key="idx"
            :class="[
              'chat-bubble',
              (isProvider && m.sender === 'worker') ||
              (!isProvider && m.sender === 'user')
                ? 'user'
                : 'worker',
            ]"
          >
            <p>{{ m.text }}</p>
            <small
              class="tw:block tw:text-[length:10px] tw:text-[color:var(--bk-muted)] tw:mt-[4px]"
              >{{ m.time }}</small
            >
          </div>
        </div>

        <form
          @submit.prevent="handleSendMessage"
          class="tw:flex tw:gap-[10px] tw:pt-[10px] tw:[border-top:1px_solid_var(--bk-border)]"
        >
          <input
            v-model="messageInput"
            type="text"
            class="bk-input"
            placeholder="Ketik pesan..."
          />
          <button type="submit" class="btn-bk">Kirim</button>
        </form>
      </div>
    </div>

    <!-- ==================== NOTIFIKASI ==================== -->
    <div v-else>
      <div class="tw:flex tw:justify-end tw:mb-[12px]">
        <button class="btn-bk-outline" @click="markAllRead">
          ✓ Tandai Semua Telah Dibaca
        </button>
      </div>

      <div class="workers-web-grid">
        <div
          v-for="n in notifs"
          :key="n.id"
          class="bk-card"
          :class="
            !n.read
              ? 'tw:[border-color:var(--bk-green)]'
              : 'tw:[border-color:var(--bk-border)]'
          "
          @click="n.read = true"
        >
          <div class="tw:flex tw:justify-between tw:mb-[6px]">
            <strong>{{ n.title }}</strong>
            <small class="tw:text-[color:var(--bk-muted)]">{{ n.time }}</small>
          </div>
          <p class="tw:text-[length:13px] tw:text-[color:#334155]">
            {{ n.body }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
