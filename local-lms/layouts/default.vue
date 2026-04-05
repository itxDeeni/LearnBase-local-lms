<template>
  <div class="app-shell">
    <AppSidebar />
    <main class="main-content">
      <slot />
    </main>
  </div>
</template>

<style>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  margin-left: var(--sidebar-width);
  padding: var(--space-8) var(--space-8) var(--space-12);
  max-width: 1400px;
  width: 100%;
  min-height: 100vh;
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding: var(--space-5) var(--space-4) var(--space-12);
  }
}
</style>
