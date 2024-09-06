<template>
  <div class="h-full">
    <HeaderNavBar class="h-[54px]"/>
    <main class="main">
      <slot />
    </main>
  </div>
</template>
<style lang = "scss" scoped>
  .main{
    height : calc(100% - 54px);
    margin-top : 54px;
  }
</style>
