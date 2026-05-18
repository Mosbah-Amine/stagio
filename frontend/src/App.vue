<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
// No need for imports or state management - router handles everything
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body,
html {
  font-family: 'DM Sans', sans-serif;
  background: linear-gradient(135deg, #e0f7f0 0%, #ffffff 100%);
  background-attachment: fixed;
  color: #0f172a;
  line-height: 1.6;
  min-height: 100vh;
}

#app {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

button {
  font-family: 'DM Sans', sans-serif;
}

a {
  text-decoration: none;
  color: inherit;
}
</style>
