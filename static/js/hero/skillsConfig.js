/**
 * Multi-Arm Sorcerer-Developer Skills Configuration
 *
 * Each entry drives one arm sprite. The SVG art itself already encodes a
 * distinct pose/direction (see /static/assets/hero/arms/<id>.svg) — position,
 * rotation and scale here just place that pose in the composition and are
 * intentionally modest (the artwork does most of the work, not extreme
 * rotation of a single generic asset).
 *
 * To add/remove/edit a skill: add or edit an object below. heroAnimation.js
 * reads this array and needs no changes.
 */
window.HERO_SKILLS_CONFIG = [
  // --- LEFT SIDE ---
  {
    id: "python",
    name: "PYTHON",
    side: "left",
    layer: "front",
    startX: -35, startY: -55,
    targetX: -225, targetY: -170,
    rotation: -6,
    scale: 1,
    armImg: "/static/assets/hero/arms/python.svg",
    iconSvg: "/static/assets/hero/icons/python.svg",
    armClass: "arm-python-upper-left"
  },
  {
    id: "html",
    name: "HTML5",
    side: "left",
    layer: "front",
    startX: -45, startY: -10,
    targetX: -270, targetY: -10,
    rotation: -4,
    scale: 1,
    armImg: "/static/assets/hero/arms/html.svg",
    iconSvg: "/static/assets/hero/icons/html.svg",
    armClass: "arm-html-mid-left"
  },
  {
    id: "javascript",
    name: "JAVASCRIPT",
    side: "left",
    layer: "front",
    startX: -35, startY: 25,
    targetX: -235, targetY: 145,
    rotation: 5,
    scale: 1,
    armImg: "/static/assets/hero/arms/javascript.svg",
    iconSvg: "/static/assets/hero/icons/javascript.svg",
    armClass: "arm-js-lower-left"
  },
  {
    id: "mysql",
    name: "MYSQL",
    side: "left",
    layer: "rear",
    startX: -20, startY: -60,
    targetX: -150, targetY: -235,
    rotation: -4,
    scale: 0.8,
    armImg: "/static/assets/hero/arms/mysql.svg",
    iconSvg: "/static/assets/hero/icons/mysql.svg",
    armClass: "arm-mysql-rear-left"
  },

  // --- RIGHT SIDE (mirrored poses, distinct skill + color per arm) ---
  {
    id: "cpp",
    name: "C++",
    side: "right",
    layer: "front",
    startX: 35, startY: -55,
    targetX: 225, targetY: -170,
    rotation: 6,
    scale: 1,
    armImg: "/static/assets/hero/arms/cpp.svg",
    iconSvg: "/static/assets/hero/icons/cpp.svg",
    armClass: "arm-cpp-upper-right"
  },
  {
    id: "css",
    name: "CSS3",
    side: "right",
    layer: "front",
    startX: 45, startY: -10,
    targetX: 270, targetY: -10,
    rotation: 4,
    scale: 1,
    armImg: "/static/assets/hero/arms/css.svg",
    iconSvg: "/static/assets/hero/icons/css.svg",
    armClass: "arm-css-mid-right"
  },
  {
    id: "sql",
    name: "SQL",
    side: "right",
    layer: "front",
    startX: 35, startY: 25,
    targetX: 235, targetY: 145,
    rotation: -5,
    scale: 1,
    armImg: "/static/assets/hero/arms/sql.svg",
    iconSvg: "/static/assets/hero/icons/sql.svg",
    armClass: "arm-sql-lower-right"
  },
  {
    id: "flask",
    name: "FLASK",
    side: "right",
    layer: "rear",
    startX: 20, startY: -60,
    targetX: 150, targetY: -235,
    rotation: 4,
    scale: 0.8,
    armImg: "/static/assets/hero/arms/flask.svg",
    iconSvg: "/static/assets/hero/icons/flask.svg",
    armClass: "arm-flask-rear-right"
  }
];
