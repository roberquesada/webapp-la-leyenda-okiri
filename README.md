# La Leyenda de Okiri - Librojuego Digital

Bienvenido a **La Leyenda de Okiri**, una aplicación web interactiva diseñada para gestionar la ficha de personaje, inventario y combates de tu aventura de rol en solitario o dirigida.

Este proyecto digitaliza la experiencia clásica de un librojuego, permitiéndote centrarte en la narrativa mientras la aplicación se encarga de las matemáticas y la gestión de recursos.

## 🌟 Características Principales

### 🧙‍♂️ Creación de Personaje
- **Razas**: Elige entre Enano, Elfo, Mediano o Humano, cada uno con sus propios bonificadores de atributos y estadísticas base.
- **Atributos**: Sistema completo con Fuerza (FUE), Agilidad (AGI), Destreza (DES), Inteligencia (INT), Voluntad (VOL) y Constitución (CON).
- **Cálculo Automático**: La Salud (PV) y el Poder (PP) se calculan automáticamente según tu raza y atributos.

### 🎒 Inventario Avanzado
- **Mochila**: Gestión visual de objetos con capacidad limitada.
- **Baúl**: Almacenamiento ilimitado para objetos que no necesitas llevar encima.
- **Equipamiento Inteligente**: Huecos específicos para Cabeza, Torso, Piernas, Manos y Armas. El sistema solo te permite equipar objetos compatibles.
- **Armas y Escudos**: Soporte para armas a una mano, dos manos y escudos, con cálculo automático de Daño y Clase de Armadura (TC).
- **Consumibles**: Objetos como comida o pociones que se pueden apilar y consumir para restaurar Salud.

### ⚔️ Combate y Dados
- **Tiradas Integradas**: Simulador de dados (d10) integrado con cálculo automático de resultados (Tirada + Atributo).
- **Estadísticas de Combate**: Visualización clara de tu Daño total y tu Clase de Armadura (TC) basada en tu equipo y atributos.

### 🛠️ Herramientas de Gestión
- **Gestor de Objetos (GM)**: Panel de administración para añadir cualquier objeto del juego a tu inventario.
- **Creador de Objetos Personalizados**: Herramienta para diseñar tus propias armas, armaduras o consumibles con estadísticas a medida.
- **Economía**: Sistema de gestión de monedas con validación de transacciones (Ingresar/Gastar).

### 💾 Persistencia
- **Guardado Automático**: Tu progreso se guarda automáticamente en el navegador.
- **Importar/Exportar**: Puedes descargar tu ficha de personaje (archivo JSON) para hacer copias de seguridad o transferirla a otro dispositivo.

## 🚀 Cómo Usar

1. **Iniciar**: Abre el archivo `index.html` en cualquier navegador web moderno.
2. **Nueva Partida**: Sigue el asistente para elegir tu raza y asignar tus puntos de atributo.
3. **Pestañas**: Navega por las diferentes secciones usando la barra inferior:
    - **Héroe**: Resumen de estadsticas y atributos.
    - **Equipo**: Gestión de inventario y equipamiento.
    - **Magia**: (En desarrollo) Grimorio de hechizos.
    - **Diario**: Notas de aventura y mapa.
    - **Ajustes**: Opciones de guardado y herramientas de GM.

## 💻 Tecnologías

Este proyecto está construido utilizando tecnologías web estándar, sin dependencias externas pesadas, asegurando un rendimiento rápido y compatibilidad total:
- **HTML5**: Estructura semántica.
- **CSS3**: Diseño moderno, responsivo y con tema oscuro (Dark Mode).
- **JavaScript (ES6+)**: Lógica de la aplicación modular y reactiva.
- **FontAwesome**: Iconografía para una interfaz intuitiva.

---
*Desarrollado para aventureros.*
