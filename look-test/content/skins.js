export const RAINBOW = ["#e4553f", "#f2a93b", "#f2d04b", "#5aa95a", "#3d95c4", "#7d68b8"];
export const SKIN = {
  cerco: {
    madera: { n: "Madera", c: ["#7a5436", "#9a6c44"], d: "El de siempre." },
    blanco: { n: "Blanco", c: ["#e9e4d8", "#fbf8f0"], p: 20, d: "Cerco de estancia, pintado." },
    verde: { n: "Verde", c: ["#3f7a45", "#5f9f5a"], p: 20, d: "Se pierde entre las plantas." },
    celeste: { n: "Celeste", c: ["#4a96bf", "#8fcbe4"], p: 20, d: "Pintado color cielo." },
    colorado: { n: "Colorado", c: ["#a1332b", "#cf5145"], p: 20, d: "Como un granero." },
    rosa: { n: "Rosa", c: ["#d56b93", "#f5b1c8"], p: 20, d: "Rosa por donde lo mires." },
    bambu: { n: "Bambú", c: ["#a3973a", "#cfc35f"], p: 25, d: "Cañas atadas." },
    piedra: { n: "Piedra", c: ["#86827a", "#a8a397"], p: 30, d: "Pilares y barandas de piedra." },
    hierro: { n: "Hierro", c: ["#2d3237", "#4b5259"], p: 35, d: "Rejas oscuras, de zoo antiguo." },
    arcoiris: { n: "Arcoíris", c: ["#e4553f", "#fbf8f0"], posts: RAINBOW, p: 45, d: "Cada poste de un color." },
    baston: { n: "Bastón de caramelo", c: ["#d0302a", "#fbf8f0"], posts: ["#d0302a", "#fbf8f0"], pack: "navidad", d: "Rojo y blanco, del paquete Navidad." },
  },
  toldo: {
    clasico: { n: "Clásicos", c: ["#e2603f", "#3f86c9"], d: "Rojo la comida, azul las bebidas." },
    azul: { n: "Azules", c: ["#3f86c9", "#3f86c9"], p: 15, d: "Todos los puestos en azul." },
    verde: { n: "Verdes", c: ["#4f9a3c", "#4f9a3c"], p: 15, d: "Todos los puestos en verde." },
    rosa: { n: "Rosas", c: ["#e9789f", "#e9789f"], p: 15, d: "Todos los puestos en rosa." },
    amarillo: { n: "Amarillos", c: ["#eeb02c", "#eeb02c"], p: 15, d: "Todos los puestos en amarillo." },
    violeta: { n: "Violetas", c: ["#8761bd", "#8761bd"], p: 15, d: "Todos los puestos en violeta." },
    turquesa: { n: "Turquesas", c: ["#2ba39b", "#2ba39b"], p: 15, d: "Todos los puestos en turquesa." },
    fruta: { n: "Frutales", c: ["#ee7d3b", "#5aa548"], p: 20, d: "Naranja la comida, verde las bebidas." },
    caramelo: { n: "Caramelo", c: ["#ea7ba5", "#8c6cc6"], p: 20, d: "Rosa la comida, violeta las bebidas." },
    navidad: { n: "Navideños", c: ["#c8302c", "#2f6e3a"], pack: "navidad", d: "Rojo y verde, del paquete Navidad." },
  },
  entrada: {
    madera: { n: "Madera", c: ["#875537", "#5e3b27", "#aa5731", "#e65532", "#ffc54e"], d: "La de siempre." },
    blanca: { n: "Blanca", c: ["#f4eee0", "#d9cfba", "#4b95bb", "#4b95bb", "#8fcbe4"], p: 25, d: "Pintada de blanco, con techo celeste." },
    roja: { n: "Roja", c: ["#b03a30", "#7f2a24", "#f6eedc", "#ffc54e", "#fff3d8"], p: 25, d: "Como una carpa de circo." },
    piedra: { n: "Piedra", c: ["#a39e93", "#7d786f", "#5f6b73", "#3f7a45", "#e9e2d0"], p: 30, d: "Pilares de piedra y techo de pizarra." },
    florida: { n: "Florida", c: ["#7d6a44", "#57482f", "#4f8f45", "#ea7ba5", "#ffd45c"], p: 40, bloom: true, d: "Con flores que trepan por los postes." },
    arcoiris: { n: "Arcoíris", c: ["#fbf6ea", "#e6dcc6", "#e4553f", "#5aa95a", "#3d95c4"], p: 45, rainbow: true, d: "El techo con todos los colores." },
  },
};
export const FREE_SKINS = new Set(["cerco:madera", "toldo:clasico", "entrada:madera"]);
