<script setup lang="ts">
import { zh } from '../site'
import ipadZh from '../screens/ipad-zh.webp'
import ipadEn from '../screens/ipad-en.webp'
import iphoneZh from '../screens/iphone-zh.webp'
import iphoneEn from '../screens/iphone-en.webp'
</script>

<template>
  <figure class="devices">
    <div class="tablet frame">
      <img
        :src="zh ? ipadZh : ipadEn"
        :alt="
          zh
            ? 'iPad mini 8 上的 GLaDiOS 主页实机截图，显示《影之刃零》和继续游玩列表'
            : 'Illustration of the GLaDiOS library on iPad'
        "
        :width="zh ? 1351 : 1280"
        :height="zh ? 882 : 880"
        fetchpriority="high"
        draggable="false"
      />
    </div>
    <div class="phone frame">
      <img
        :src="zh ? iphoneZh : iphoneEn"
        :alt="
          zh
            ? 'iPhone 17 横屏实机截图，显示 GLaDiOS 游戏库、游戏封面和安装状态'
            : 'Illustration of a racing game and touch controls on iPhone in landscape'
        "
        :width="zh ? 1311 : 1200"
        :height="zh ? 603 : 552"
        draggable="false"
      />
    </div>
  </figure>
</template>

<style scoped>
.devices {
  container-type: inline-size;
  position: relative;
  margin: 0;
  aspect-ratio: 100 / 81.5;
  width: 100%;
  user-select: none;
  -webkit-user-select: none;
}
.frame {
  position: absolute;
  background: #070809;
  border: 1px solid #07090c;
  box-shadow:
    inset 0 0 0 1px #7e8286,
    inset 0 0 0 3px #141518,
    0 0.6cqw 1cqw -0.4cqw #08132133,
    0 3.8cqw 6cqw -2.2cqw #11172755;
}
.frame img {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
}
.tablet {
  width: 88%;
  left: 0;
  top: 0;
  padding: 2.2%;
  border-radius: 5.1cqw;
}
.tablet img {
  border-radius: 2.95cqw;
}
.tablet::before {
  content: '';
  position: absolute;
  top: 1.4%;
  left: 50%;
  width: 0.64cqw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #17192b;
}
.phone {
  width: 55%;
  right: 0;
  bottom: 0;
  padding: 1.08%;
  border-color: #272932;
  border-radius: 5.55cqw;
  box-shadow:
    inset 0 0 0 0.17cqw #b7b6bc,
    inset 0 0 0 0.32cqw #34363b,
    0 0.4cqw 0.7cqw #05081844,
    0 1.9cqw 3cqw -1.1cqw #06142969,
    0 0.2cqw 2.3cqw #070b1438;
}
.phone img {
  border-radius: 4.44cqw;
}
.phone::before {
  content: '';
  position: absolute;
  left: 1.83cqw;
  top: 50%;
  transform: translateY(-50%);
  width: 1.53cqw;
  height: 6.6cqw;
  border-radius: 2cqw;
  background: radial-gradient(circle at 50% 87%, #141631 0.16cqw, transparent 0.36cqw), #020204;
}
.phone::after {
  content: '';
  position: absolute;
  width: 15cqw;
  height: 0.24cqw;
  bottom: 1.53cqw;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 1cqw;
  background: #ffffffba;
}
</style>
