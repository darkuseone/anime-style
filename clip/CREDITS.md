# Из чего собрано

- **Скелеты и сетки персонажей**: VRoid AvatarSample_A/B/C (pixiv). Условия: https://vroid.pixiv.help/hc/en-us/articles/4402394424089. Файлы в репозиторий не кладём, скачать в `clip/models/` из https://github.com/madjin/vrm-samples (папка `vroid/stable`). Текстуры, лица, причёска, свет перерисованы кодом (`cast.js`).
- **Движения**: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), BVH-версия B. Hahne (cgspeed). Пересобраны в `motion.bin` скриптом `tools/mocap.py`.
- **Библиотеки**: three.js, @pixiv/three-vrm (MIT), шрифты Fontsource (OFL).
