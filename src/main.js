import './assets/main.css';
import { menus } from './data/menus.js';
import { initPanel } from './assets/panel.js';
import { initScene } from './scene/createScene.js';

let activeIndex = 0;
let scene, panel;

function setActive(i) {
  activeIndex = (i + menus.length) % menus.length; // wrap-around
  scene.goTo(activeIndex);
  panel.render(activeIndex);
}

panel = initPanel(document.querySelector('#panel'), menus, {
  onPrev: () => setActive(activeIndex - 1),
  onNext: () => setActive(activeIndex + 1),
  onSelect: setActive,
});

scene = initScene(document.querySelector('#kanvas'), menus, {
  onSelect: setActive,
});

setActive(0);