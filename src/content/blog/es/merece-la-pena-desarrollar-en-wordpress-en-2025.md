---
title: ¿Sigue mereciendo la pena desarrollar en WordPress en 2025?
pubDate: 2025-01-11
description: ¿Sigue siendo WordPress una buena opción en 2025? Repaso su arquitectura, el conflicto con WP Engine y alternativas como Laravel, Jamstack y Drupal CMS.
author: Pier Gorelli
cover: ../images/wordpress.jpg
alt: WordPress
tags:
- wordpress
- desarrollo
translationKey: is-it-still-worth-developing-on-wordpress-in-2025
---
El comienzo del año es un buen momento para hacerse grandes preguntas y marcarse objetivos. Apuntarse al gimnasio, retomar ese proyecto personal que lleva meses cogiendo polvo en un cajón o, por qué no, plantearse si WordPress sigue siendo la herramienta adecuada para tus proyectos.

Antes de nada, no escribo esto para provocar una polémica. Estamos en 2025 y ahora mismo trabajo en un proyecto de WordPress. Pero la pregunta importa tanto a los desarrolladores que revisamos continuamente nuestras herramientas como a cualquiera que use WordPress, sobre todo después del **caso WP Engine**.

---

## El choque entre Automattic y WP Engine

La situación se agravó a mediados de septiembre, cuando Matt Mullenweg, fundador de WordPress y director ejecutivo de Automattic, publicó una [entrada polémica](https://wordpress.org/news/2024/09/wp-engine/) en WordPress.org. En ella calificaba a WP Engine de «cáncer para WordPress». Le acusaba de aprovechar la marca WordPress para obtener beneficios y de inducir deliberadamente a los clientes a pensar que formaba parte del ecosistema oficial.

WP Engine rechazó enseguida las acusaciones y defendió que sus prácticas se ajustaban a las normas de la comunidad. El conflicto llegó a su punto álgido el 12 de octubre. **WordPress.org tomó el control de Advanced Custom Fields (ACF)**, un popular plugin propiedad de WP Engine, y lo rebautizó como **Secure Custom Fields (SCF)** alegando motivos de seguridad. WP Engine quedó además excluida del repositorio oficial de plugins.

---

## La reacción de la comunidad

La comunidad se dividió. Muchos apoyaron a Mullenweg porque consideraban necesarias medidas drásticas para proteger la integridad de la marca. Otros cuestionaron el poder de decisión de una sola persona sobre una plataforma que sostiene **más del 40 % de la web** y supera el **60 % del mercado de los CMS**.

Automattic también acusó el golpe. **159 profesionales del desarrollo y la ingeniería** dejaron la empresa. El 80 % participaba directamente en el desarrollo de WordPress. Muchos señalaron discrepancias técnicas y éticas con la visión y las decisiones de Mullenweg.

---

## La confianza y el gobierno del proyecto, a examen

La polémica puso de manifiesto problemas estructurales en el gobierno de WordPress. Automattic ha sido decisiva para su éxito, pero la concentración de poder en manos de Mullenweg plantea dudas sobre la independencia real del proyecto de código abierto.

**Joost de Valk**, fundador de Yoast, propuso una [solución](https://techcrunch.com/2024/12/23/yoasts-former-ceo-calls-for-a-federated-approach-to-wordpress-repository/). Una fundación independiente, dirigida por un consejo de miembros de la comunidad y representantes de diferentes sectores, se ocuparía de **WordPress.org** y sus activos. El objetivo sería dar cabida a más voces y representar mejor el ideal de democratización del proyecto.

---

## ¿Sigue siendo viable técnicamente?

Más allá del debate sobre quién toma las decisiones, hay otra pregunta importante. **¿Sigue siendo WordPress una buena elección técnica?**

WordPress nació hace veinte años como plataforma de blogs en un mercado dominado por herramientas complejas como Joomla y Mambo. ¿Su gran baza? **La sencillez.** Una interfaz fácil de usar, una instalación rápida, un ecosistema creciente de plugins y temas y un sistema de **hooks** que facilitaba ampliar sus funciones. Bastaban unas líneas en `functions.php` para personalizar tu web. Seguro que recuerdas el famoso «copia y pega esto en tu functions.php».

Con los años llegaron la **API REST** para arquitecturas headless y **Gutenberg**, que facilitó crear contenido sin programar. La arquitectura de fondo ha cambiado poco y sigue dando prioridad a la compatibilidad con versiones anteriores. Ese enfoque ha contribuido a consolidar su posición, con más del 40 % de la web y del 60 % del mercado de los CMS.

Una cosa es preguntarse **«¿puedo usar WordPress?»** y otra **«¿es la mejor opción para este proyecto?»**. Una plataforma capaz de hacer casi cualquier cosa puede resultar poco eficiente para un trabajo concreto.

- **Laravel** y **Drupal** ofrecen arquitecturas modernas, capacidad de crecimiento y la flexibilidad que exigen las aplicaciones complejas.
- **Jamstack** (Astro, Next.js) destaca en webs estáticas. Separar el contenido del front-end permite conseguir un gran rendimiento y una excelente **experiencia de desarrollo**.

También *podrías* hacer una mudanza con un carrito del LIDL porque tiene ruedas. ¿Sería una decisión inteligente? **Te adelanto que no.** Y sí, lo aprendí por las malas. 😅

---

## WordPress y las prácticas modernas de desarrollo con Roots

Hay un punto intermedio prometedor que combina las virtudes de WordPress con **prácticas de desarrollo modernas**. La **[comunidad de Roots](https://roots.io/)** ha replanteado cómo trabajar con WordPress gracias a **Sage**, **Trellis**, **Acorn** y **Bud**. La mejora se nota en el día a día.

- **Laravel y Blade** para las plantillas.
- **Editor de bloques con sustitución de módulos en caliente (HMR)**.
- **Despliegues automatizados y seguros** con configuraciones separadas.
- **Caché avanzada** con Laravel.
- **Configuración más estricta** para reforzar la seguridad en producción.
- **Estructura moderna de archivos**, sin acumular todo en `functions.php`.

En proyectos medianos, este conjunto de herramientas hace de WordPress una plataforma flexible y competitiva donde resulta más fácil **reutilizar, mantener y probar el código**.

---

## Drupal CMS para profesionales del marketing y del diseño

En los próximos días Drupal presentará **[Drupal CMS](https://new.drupal.org/drupal-cms)**, una versión dirigida a perfiles sin formación técnica, como los equipos de marketing y creación de contenidos. Con una interfaz intuitiva y herramientas visuales avanzadas, aspira a desmontar el mito de que «Drupal es difícil» y llegar a más personas sin perder la solidez que buscan desarrolladores y empresas.

Para quienes se plantean migrar desde WordPress es una alternativa interesante. Conserva la potencia del núcleo de Drupal y añade varias novedades.

- Una instalación sencilla.
- Soluciones preconfiguradas y herramientas avanzadas para crear webs.
- Funciones de SEO avanzadas.
- IA para gestionar flujos de trabajo complejos.

---

## Conclusión

WordPress sigue siendo una opción válida. Antes de elegirlo para un proyecto, conviene estudiar sus requisitos concretos. **2025 será un año decisivo para WordPress**. Para mantener su relevancia necesitará tanto innovación tecnológica como reformas en su forma de gobierno. Mi decisión dependerá de la experiencia del equipo, las necesidades del proyecto y las posibilidades de crecimiento de la plataforma.
